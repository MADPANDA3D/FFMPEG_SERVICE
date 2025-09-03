# Railway Deployment Guide - FFmpeg Video Processing Service

## Quick Start (5 Minutes to Deploy)

### Step 1: Download and Extract
1. Download the `ffmpeg-video-service.zip` file
2. Extract it to your local machine
3. Open terminal/command prompt in the extracted folder

### Step 2: Create GitHub Repository
```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit files
git commit -m "Initial commit: FFmpeg video processing service"

# Create main branch
git branch -M main

# Add your GitHub repository (replace with your repo URL)
git remote add origin https://github.com/yourusername/your-repo-name.git

# Push to GitHub
git push -u origin main
```

### Step 3: Deploy to Railway
1. **Go to Railway**: Visit [railway.app](https://railway.app)
2. **Sign up/Login**: Create account or login
3. **New Project**: Click "New Project"
4. **Deploy from GitHub**: Select "Deploy from GitHub repo"
5. **Choose Repository**: Select your newly created repository
6. **Auto Deploy**: Railway will automatically detect the Dockerfile and deploy

### Step 4: Get Your Service URL
- After deployment completes, Railway will provide a URL like:
  `https://your-service-name.railway.app`
- Copy this URL for use in n8n

### Step 5: Test Your Deployment
Test the health endpoint:
```bash
curl https://your-service-name.railway.app/health
```

Expected response:
```json
{
  "success": true,
  "message": "FFmpeg Video Processing Service is running",
  "timestamp": "2025-09-03T20:06:49.437Z",
  "version": "1.0.0"
}
```

## Testing with Sample Video

Use this test video URL:
```
https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4
```

### Test Audio Extraction
```bash
curl -X POST https://your-service-name.railway.app/extract-audio \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4",
    "fileName": "test_video",
    "processingId": "test_123"
  }'
```

### Test Frame Extraction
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

## n8n Integration Setup

### HTTP Request Node Configuration

**For Audio Extraction:**
- Method: POST
- URL: `https://your-service-name.railway.app/extract-audio`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "videoUrl": "{{ $json.videoUrl }}",
  "fileName": "{{ $json.fileName }}",
  "processingId": "{{ $json.processingId }}"
}
```

**For Frame Extraction:**
- Method: POST
- URL: `https://your-service-name.railway.app/extract-frames`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "videoUrl": "{{ $json.videoUrl }}",
  "fileName": "{{ $json.fileName }}",
  "processingId": "{{ $json.processingId }}",
  "frameRate": 1,
  "maxFrames": 30
}
```

## Troubleshooting

### Common Issues

1. **"Service not found" error**
   - Check that your GitHub repository is public
   - Verify Railway has access to your GitHub account

2. **Build fails**
   - Check Railway logs in the dashboard
   - Ensure all files are committed to GitHub

3. **Service starts but endpoints don't work**
   - Check Railway logs for runtime errors
   - Verify the service is listening on the correct port

4. **FFmpeg errors**
   - Ensure video URLs are publicly accessible
   - Check video format compatibility

### Viewing Logs
1. Go to Railway dashboard
2. Click on your project
3. Click on the service
4. View "Logs" tab for debugging

## Success Criteria

Your deployment is successful when:
- ✅ Health endpoint returns 200 OK
- ✅ Audio extraction works with test video
- ✅ Frame extraction works with test video
- ✅ Service is accessible from n8n

## Support

If you encounter issues:
1. Check the Railway deployment logs
2. Test with the provided sample video URL
3. Verify your n8n HTTP request configuration
4. Ensure video URLs are publicly accessible

## Next Steps

Once deployed:
1. Update your n8n workflows with the new service URL
2. Test your complete automation workflow
3. Monitor Railway logs for any issues
4. Scale up Railway plan if needed for higher usage

Your FFmpeg video processing service is now ready for production use with n8n!

