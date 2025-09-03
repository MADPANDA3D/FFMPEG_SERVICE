const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const ffmpeg = require('fluent-ffmpeg');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Ensure tmp directory exists
const tmpDir = '/tmp';
if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
}

// Utility function to download file
async function downloadFile(url, outputPath) {
    try {
        const response = await axios({
            method: 'GET',
            url: url,
            responseType: 'stream',
            timeout: 60000, // 60 second timeout
        });

        const writer = fs.createWriteStream(outputPath);
        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });
    } catch (error) {
        throw new Error(`Failed to download file: ${error.message}`);
    }
}

// Utility function to clean up files
function cleanupFiles(files) {
    files.forEach(file => {
        try {
            if (fs.existsSync(file)) {
                fs.unlinkSync(file);
            }
        } catch (error) {
            console.error(`Failed to cleanup file ${file}:`, error.message);
        }
    });
}

// Utility function to convert file to base64
function fileToBase64(filePath) {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        return fileBuffer.toString('base64');
    } catch (error) {
        throw new Error(`Failed to convert file to base64: ${error.message}`);
    }
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'FFmpeg Video Processing Service is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Extract audio endpoint
app.post('/extract-audio', async (req, res) => {
    const { videoUrl, fileName, processingId } = req.body;
    
    if (!videoUrl) {
        return res.status(400).json({
            success: false,
            error: 'videoUrl is required'
        });
    }

    const tempVideoPath = path.join(tmpDir, `${uuidv4()}_input.mp4`);
    const tempAudioPath = path.join(tmpDir, `${uuidv4()}_audio.wav`);
    
    try {
        console.log(`Starting audio extraction for: ${videoUrl}`);
        
        // Download the video file
        await downloadFile(videoUrl, tempVideoPath);
        console.log('Video downloaded successfully');

        // Extract audio using FFmpeg
        await new Promise((resolve, reject) => {
            ffmpeg(tempVideoPath)
                .audioCodec('pcm_s16le')
                .audioFrequency(44100)
                .audioChannels(2)
                .format('wav')
                .on('start', (commandLine) => {
                    console.log('FFmpeg command:', commandLine);
                })
                .on('progress', (progress) => {
                    console.log('Processing: ' + progress.percent + '% done');
                })
                .on('end', () => {
                    console.log('Audio extraction completed');
                    resolve();
                })
                .on('error', (err) => {
                    console.error('FFmpeg error:', err.message);
                    reject(new Error(`FFmpeg audio extraction failed: ${err.message}`));
                })
                .save(tempAudioPath);
        });

        // Convert audio to base64
        const audioBase64 = fileToBase64(tempAudioPath);
        const audioStats = fs.statSync(tempAudioPath);

        const response = {
            success: true,
            type: 'audio',
            processingId: processingId || uuidv4(),
            audioData: {
                filename: fileName ? `${fileName}_audio.wav` : 'extracted_audio.wav',
                mimeType: 'audio/wav',
                size: audioStats.size,
                base64: audioBase64
            }
        };

        // Cleanup temporary files
        cleanupFiles([tempVideoPath, tempAudioPath]);

        res.json(response);

    } catch (error) {
        console.error('Audio extraction error:', error.message);
        
        // Cleanup temporary files on error
        cleanupFiles([tempVideoPath, tempAudioPath]);
        
        res.status(500).json({
            success: false,
            error: error.message,
            type: 'audio_extraction_error'
        });
    }
});

// Extract frames endpoint
app.post('/extract-frames', async (req, res) => {
    const { videoUrl, fileName, processingId, frameRate = 1, maxFrames = 30 } = req.body;
    
    if (!videoUrl) {
        return res.status(400).json({
            success: false,
            error: 'videoUrl is required'
        });
    }

    const tempVideoPath = path.join(tmpDir, `${uuidv4()}_input.mp4`);
    const tempFramesDir = path.join(tmpDir, `${uuidv4()}_frames`);
    
    try {
        console.log(`Starting frame extraction for: ${videoUrl}`);
        
        // Create frames directory
        fs.mkdirSync(tempFramesDir, { recursive: true });
        
        // Download the video file
        await downloadFile(videoUrl, tempVideoPath);
        console.log('Video downloaded successfully');

        // Extract frames using FFmpeg
        await new Promise((resolve, reject) => {
            ffmpeg(tempVideoPath)
                .fps(frameRate)
                .frames(maxFrames)
                .format('image2')
                .on('start', (commandLine) => {
                    console.log('FFmpeg command:', commandLine);
                })
                .on('progress', (progress) => {
                    console.log('Processing: ' + progress.percent + '% done');
                })
                .on('end', () => {
                    console.log('Frame extraction completed');
                    resolve();
                })
                .on('error', (err) => {
                    console.error('FFmpeg error:', err.message);
                    reject(new Error(`FFmpeg frame extraction failed: ${err.message}`));
                })
                .save(path.join(tempFramesDir, 'frame_%04d.jpg'));
        });

        // Read extracted frames and convert to base64
        const frameFiles = fs.readdirSync(tempFramesDir)
            .filter(file => file.endsWith('.jpg'))
            .sort()
            .slice(0, maxFrames);

        const frames = frameFiles.map((file, index) => {
            const framePath = path.join(tempFramesDir, file);
            const frameBase64 = fileToBase64(framePath);
            
            return {
                filename: `${fileName || 'frame'}_${String(index + 1).padStart(4, '0')}.jpg`,
                frameNumber: index + 1,
                timestamp: index / frameRate,
                base64: frameBase64,
                base64_url: `data:image/jpeg;base64,${frameBase64}`
            };
        });

        const response = {
            success: true,
            type: 'frames',
            processingId: processingId || uuidv4(),
            framesData: {
                totalFrames: frames.length,
                frameRate: frameRate,
                maxFrames: maxFrames,
                frames: frames
            }
        };

        // Cleanup temporary files
        cleanupFiles([tempVideoPath]);
        cleanupFiles(frameFiles.map(file => path.join(tempFramesDir, file)));
        try {
            fs.rmdirSync(tempFramesDir);
        } catch (error) {
            console.error('Failed to remove frames directory:', error.message);
        }

        res.json(response);

    } catch (error) {
        console.error('Frame extraction error:', error.message);
        
        // Cleanup temporary files on error
        cleanupFiles([tempVideoPath]);
        try {
            if (fs.existsSync(tempFramesDir)) {
                const frameFiles = fs.readdirSync(tempFramesDir);
                cleanupFiles(frameFiles.map(file => path.join(tempFramesDir, file)));
                fs.rmdirSync(tempFramesDir);
            }
        } catch (cleanupError) {
            console.error('Cleanup error:', cleanupError.message);
        }
        
        res.status(500).json({
            success: false,
            error: error.message,
            type: 'frame_extraction_error'
        });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: error.message
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        availableEndpoints: [
            'GET /health',
            'POST /extract-audio',
            'POST /extract-frames'
        ]
    });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`FFmpeg Video Processing Service running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log('Available endpoints:');
    console.log('  GET  /health');
    console.log('  POST /extract-audio');
    console.log('  POST /extract-frames');
});

module.exports = app;

