# FFmpeg Video Processing Service for Railway

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/template/ffmpeg-video-service)

A containerized Node.js service that processes videos using FFmpeg to extract audio tracks and video frames, returning base64-encoded data for n8n automation workflows.

## 🚀 Quick Deploy

### Option 1: One-Click Railway Deploy (Fastest)

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/template/ffmpeg-video-service)

Click the button above to deploy instantly to Railway. No setup required!

### Option 2: Manual GitHub + Railway Deploy

Follow the detailed instructions below for manual deployment.

## Features

- **Audio Extraction**: Extract audio from videos as WAV format (pcm_s16le, 44100Hz, stereo)
- **Frame Extraction**: Extract video frames as JPEG images at specified frame rates
- **Base64 Encoding**: Returns all media data as base64-encoded JSON responses
- **Railway Ready**: Optimized for Railway deployment with Docker
- **n8n Integration**: Designed specifically for n8n automation workflows
- **Error Handling**: Robust error handling and temporary file cleanup

## API Endpoints

### Health Check
```
GET /health
```
Returns service status and version information.

### Extract Audio
```
POST /extract-audio
```

**Request Body:**
```json
{
  "videoUrl": "https://example.com/video.mp4",
  "fileName": "my_video",
  "processingId": "unique_id_123"
}
```

**Response:**
```json
{
  "success": true,
  "type": "audio",
  "processingId": "unique_id_123",
  "audioData": {
    "filename": "my_video_audio.wav",
    "mimeType": "audio/wav",
    "size": 1234567,
    "base64": "UklGRiQAAABXQVZFZm10..."
  }
}
```

### Extract Frames
```
POST /extract-frames
```

**Request Body:**
```json
{
  "videoUrl": "https://example.com/video.mp4",
  "fileName": "my_video",
  "processingId": "unique_id_123",
  "frameRate": 1,
  "maxFrames": 30
}
```

**Response:**
```json
{
  "success": true,
  "type": "frames",
  "processingId": "unique_id_123",
  "framesData": {
    "totalFrames": 5,
    "frameRate": 1,
    "maxFrames": 30,
    "frames": [
      {
        "filename": "my_video_0001.jpg",
        "frameNumber": 1,
        "timestamp": 0,
        "base64": "/9j/4AAQSkZJRgABAQEA...",
        "base64_url": "data:image/jpeg;base64,/9j/4AAQ..."
      }
    ]
  }
}
```

## Railway Deployment Instructions

### Step 1: Create GitHub Repository

1. Create a new repository on GitHub
2. Clone this project to your local machine
3. Push all files to your GitHub repository:

```bash
git init
git add .
git commit -m "Initial commit: FFmpeg video processing service"
git branch -M main
git remote add origin https://github.com/yourusername/your-repo-name.git
git push -u origin main
```

### Step 2: Deploy to Railway

1. **Sign up/Login to Railway**: Go to [railway.app](https://railway.app)

2. **Create New Project**: 
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure Deployment**:
   - Railway will automatically detect the Dockerfile
   - No additional configuration needed
   - The service will automatically use the PORT environment variable

4. **Wait for Deployment**:
   - Railway will build and deploy your service
   - You'll get a public URL like: `https://your-service-name.railway.app`

5. **Test the Deployment**:
   - Visit: `https://your-service-name.railway.app/health`
   - You should see a JSON response confirming the service is running

### Step 3: Test with Sample Video

Use this test video URL:
```
https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4
```

**Test Audio Extraction:**
```bash
curl -X POST https://your-service-name.railway.app/extract-audio \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4",
    "fileName": "test_video",
    "processingId": "test_123"
  }'
```

**Test Frame Extraction:**
```bash
curl -X POST https://your-service-name.railway.app/extract-frames \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4",
    "fileName": "test_video",
    "processingId": "test_123",
    "frameRate": 1,
    "maxFrames": 5
  }'
```

## n8n Integration

### HTTP Request Node Configuration

**For Audio Extraction:**
```json
{
  "method": "POST",
  "url": "https://your-service-name.railway.app/extract-audio",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "videoUrl": "{{ $json.videoUrl }}",
    "fileName": "{{ $json.fileName }}",
    "processingId": "{{ $json.processingId }}"
  }
}
```

**For Frame Extraction:**
```json
{
  "method": "POST",
  "url": "https://your-service-name.railway.app/extract-frames",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "videoUrl": "{{ $json.videoUrl }}",
    "fileName": "{{ $json.fileName }}",
    "processingId": "{{ $json.processingId }}",
    "frameRate": 1,
    "maxFrames": 30
  }
}
```

### Sample n8n Workflow

1. **Code Node**: Create processing jobs
2. **Switch Node**: Route to audio or frame extraction
3. **HTTP Request Nodes**: Call the appropriate endpoint
4. **Process Response**: Handle the base64 data

## Local Development

### Prerequisites
- Node.js 18+
- FFmpeg installed locally

### Setup
```bash
npm install
npm start
```

The service will run on `http://localhost:3000`

### Docker Development
```bash
docker build -t ffmpeg-video-service .
docker run -p 3000:3000 ffmpeg-video-service
```

## Environment Variables

- `PORT`: Server port (automatically set by Railway)
- No other environment variables required

## Error Handling

The service includes comprehensive error handling for:
- Invalid video URLs
- Download failures
- FFmpeg processing errors
- Missing audio tracks
- File system errors
- Automatic cleanup of temporary files

## Performance Considerations

- Uses `/tmp` directory for temporary file storage
- Automatic cleanup after processing
- 60-second timeout for video downloads
- Memory-efficient streaming where possible
- Supports videos up to Railway's memory limits

## Troubleshooting

### Common Issues

1. **Service not responding**: Check Railway logs for deployment errors
2. **FFmpeg errors**: Ensure video URL is accessible and valid
3. **Memory issues**: Large videos may exceed Railway's memory limits
4. **Timeout errors**: Very long videos may timeout during processing

### Railway Logs

View logs in Railway dashboard:
- Go to your project
- Click on the service
- View "Logs" tab for debugging information

## Support

For issues with this service:
1. Check Railway deployment logs
2. Test with the provided sample video URL
3. Verify n8n HTTP request configuration
4. Check video URL accessibility

## License

MIT License - feel free to modify and use for your projects.

