<p align="center">
  <img src="./assets/brand/header.jpg" alt="FFmpeg Video Processing Service header" />
</p>

<p align="center">
  <a href="https://railway.com/template/ffmpeg-video-service"><img src="https://railway.com/button.svg" alt="Deploy on Railway" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" /></a>
  <a href="https://ffmpeg.org/"><img src="https://img.shields.io/badge/FFmpeg-enabled-000000?logo=ffmpeg&logoColor=white" alt="FFmpeg" /></a>
</p>

<h1 align="center">FFmpeg Video Processing Service for Railway</h1>

<p align="center">Containerized Node.js service that extracts audio and frames with FFmpeg for n8n workflows.</p>

## Overview

This service accepts video URLs and returns audio tracks and frame captures as base64-encoded data. It is built for Railway deployment and integrates cleanly with n8n automation workflows.

## Status

- Stage: stable
- Maintainer: MADPANDA3D
- Support: GitHub issues

## Deploy

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/template/ffmpeg-video-service)

## Features

- Audio extraction to WAV (pcm_s16le, 44100Hz, stereo)
- Frame extraction to JPEG at configurable frame rates
- Base64-encoded responses for easy automation handling
- Railway-ready Docker deployment
- n8n workflow integration
- Automatic temp file cleanup with solid error handling

## Tech Stack

- Runtime: Node.js 18+
- Media: FFmpeg
- Hosting: Railway (Docker)

## API Endpoints

### Health Check

```
GET /health
```

### Extract Audio

```
POST /extract-audio
```

Request body:

```json
{
  "videoUrl": "https://example.com/video.mp4",
  "fileName": "my_video",
  "processingId": "unique_id_123"
}
```

Response:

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

Request body:

```json
{
  "videoUrl": "https://example.com/video.mp4",
  "fileName": "my_video",
  "processingId": "unique_id_123",
  "frameRate": 1,
  "maxFrames": 30
}
```

Response:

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

## Railway Deployment (Manual)

1. Create a GitHub repository and push the project.
2. In Railway, create a new project and select "Deploy from GitHub repo".
3. Railway will detect the Dockerfile automatically.
4. After deploy, test: `https://your-service-name.railway.app/health`.

## Test with Sample Video

Sample video URL:

```
https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4
```

Test audio extraction:

```bash
curl -X POST https://your-service-name.railway.app/extract-audio \
  -H "Content-Type: application/json" \
  -d '{
    "videoUrl": "https://vxnhltixxjvfhenepeyl.supabase.co/storage/v1/object/public/user-files/9c325b47-650a-466e-8164-916b462eb0c5/1756927478017-dtbbhw1clyl.mp4",
    "fileName": "test_video",
    "processingId": "test_123"
  }'
```

Test frame extraction:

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

HTTP Request node configuration (audio):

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

HTTP Request node configuration (frames):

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

## Local Development

Prerequisites:
- Node.js 18+
- FFmpeg installed locally

Setup:

```bash
npm install
npm start
```

Service runs at `http://localhost:3000`.

Docker:

```bash
docker build -t ffmpeg-video-service .
docker run -p 3000:3000 ffmpeg-video-service
```

## Environment Variables

- `PORT`: Server port (set automatically by Railway)

## Error Handling

The service handles:
- Invalid video URLs
- Download failures
- FFmpeg processing errors
- Missing audio tracks
- File system errors
- Automatic cleanup of temporary files

## Performance Considerations

- Uses `/tmp` for processing
- Cleans temp files after each request
- 60-second download timeout
- Supports videos up to Railway memory limits

## Troubleshooting

- Service not responding: check Railway logs
- FFmpeg errors: verify video URL validity
- Memory issues: large videos may exceed Railway limits
- Timeout errors: long videos may exceed processing time

## License

MIT.

## Support

[![Donate to the Project](https://img.shields.io/badge/Donate_to_the_Project-Support_Development-ff69b4?style=for-the-badge&logo=heart&logoColor=white)](https://donate.stripe.com/cNidRbdkAbdP8iU7SD4ko0b)

## Affiliate Links

<details>
<summary>Services I use (affiliate)</summary>

Using these links helps support continued development.

### Hostinger VPS
- [KVM 1](https://www.hostinger.com/cart?product=vps%3Avps_kvm_1&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a491-d783-7057-85d2-27de6e01e2c5)
- [KVM 2](https://www.hostinger.com/cart?product=vps%3Avps_kvm_2&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a492-26cf-7333-b6d7-692e17bf8ce1)
- [KVM 4](https://www.hostinger.com/cart?product=vps%3Avps_kvm_4&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a492-531e-70d3-83f5-e28eb919466d)
- [KVM 8](https://www.hostinger.com/cart?product=vps%3Avps_kvm_8&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a492-7ce9-70fb-b96c-2184abc56764)

### Cloud Hosting
- [Cloud Economy](https://www.hostinger.com/cart?product=hosting%3Acloud_economy&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a48f-e7fa-7358-9ff0-f9ba2e8d6e36)
- [Cloud Professional](https://www.hostinger.com/cart?product=hosting%3Acloud_professional&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a490-20fd-70bc-959e-a1f2cd9a69a6)
- [Cloud Enterprise](https://www.hostinger.com/cart?product=hosting%3Acloud_enterprise&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a490-5972-72e4-850f-40d618988dc1)

### Web Hosting
- [Premium](https://www.hostinger.com/cart?product=hosting%3Ahostinger_premium&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a48f-4c21-7199-9918-8f31a3f6a0d9)
- [Business](https://www.hostinger.com/cart?product=hosting%3Ahostinger_business&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a48f-1135-72ba-acbb-13e0e7550db0)

### Website Builder
- [Premium](https://www.hostinger.com/cart?product=hosting%3Ahostinger_premium&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a492-f240-7309-b3fe-9f6909fbc769&product_type=website-builder)
- [Business](https://www.hostinger.com/cart?product=hosting%3Ahostinger_business&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a492-7ce9-70fb-b96c-2184abc56764)

### Agency Hosting
- [Startup](https://www.hostinger.com/cart?product=hosting%3Aagency_startup&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a490-d03c-71de-9acf-08fd4fa911de)
- [Growth](https://www.hostinger.com/cart?product=hosting%3Aagency_growth&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a491-6af4-731f-8947-f1458f07fa5b)
- [Professional](https://www.hostinger.com/cart?product=hosting%3Aagency_professional&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a491-03fb-73f8-9910-044a0a33393a)

### Email
- [Business Pro](https://www.hostinger.com/cart?product=hostinger_mail%3Apro&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a493-5c27-727b-b7f9-8747ffb4e5ee)
- [Business Premium](https://www.hostinger.com/cart?product=hostinger_mail%3Apremium&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a493-a3fc-72b8-a961-94ed6e1c70e6)

### Reach
- [Reach 500](https://www.hostinger.com/cart?product=reach%3A500&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a494-3ebf-7367-b409-9948de50a297)
- [Reach 1000](https://www.hostinger.com/cart?product=reach%3A1000&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a494-8bb9-726e-bb8d-9de9a72a3c21)
- [Reach 2500](https://www.hostinger.com/cart?product=reach%3A2500&period=12&referral_type=cart_link&REFERRALCODE=ZUWMADPANOFE&referral_id=0199a494-c9c1-7191-b600-cafa2e9adafc)

</details>

## Contact

Open an issue in `MADPANDA3D/FFMPEG_SERVICE`.

<p align="center">
  <img src="https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=316,fit=crop,q=95/dJo56xnDoJCnbgxg/official-logo-mxBMZGQ8Owc8p2M2.jpeg" width="160" alt="MADPANDA3D logo" />
  <br />
  <strong>MADPANDA3D</strong>
</p>
