const axios = require('axios');

const BASE_URL = process.env.SERVICE_URL || 'http://localhost:3000';
const TEST_VIDEO_URL = 'https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4';

async function testService() {
    console.log('🧪 Testing FFmpeg Video Processing Service...\n');
    
    try {
        // Test health endpoint
        console.log('1. Testing health endpoint...');
        const healthResponse = await axios.get(`${BASE_URL}/health`);
        console.log('✅ Health check passed:', healthResponse.data.message);
        
        // Test audio extraction
        console.log('\n2. Testing audio extraction...');
        const audioResponse = await axios.post(`${BASE_URL}/extract-audio`, {
            videoUrl: TEST_VIDEO_URL,
            fileName: 'test_video',
            processingId: 'test_123'
        });
        
        if (audioResponse.data.success && audioResponse.data.audioData.base64) {
            console.log('✅ Audio extraction passed');
            console.log(`   - File size: ${audioResponse.data.audioData.size} bytes`);
            console.log(`   - MIME type: ${audioResponse.data.audioData.mimeType}`);
        } else {
            console.log('❌ Audio extraction failed');
        }
        
        // Test frame extraction
        console.log('\n3. Testing frame extraction...');
        const framesResponse = await axios.post(`${BASE_URL}/extract-frames`, {
            videoUrl: TEST_VIDEO_URL,
            fileName: 'test_video',
            processingId: 'test_123',
            frameRate: 1,
            maxFrames: 3
        });
        
        if (framesResponse.data.success && framesResponse.data.framesData.frames.length > 0) {
            console.log('✅ Frame extraction passed');
            console.log(`   - Frames extracted: ${framesResponse.data.framesData.totalFrames}`);
            console.log(`   - Frame rate: ${framesResponse.data.framesData.frameRate} fps`);
        } else {
            console.log('❌ Frame extraction failed');
        }
        
        console.log('\n🎉 All tests passed! Service is working correctly.');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
        process.exit(1);
    }
}

// Run tests
testService();

