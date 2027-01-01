# Local Tooling

## Requirements
- Python 3.10+ for the local static server.
- Node.js 22.12+ and npm for Puppeteer-based capture/render helpers.
- Chrome or Chromium installed locally.
- FFmpeg available on `PATH` or configured with `FFMPEG_PATH`.
- An NVIDIA GPU with NVENC is required for the current 4K H.264 render preset. The script does not silently substitute another encoder.

## Setup
```bash
npm install
```

Set the browser executable explicitly (required by `puppeteer-core`):
```powershell
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Optional environment variables:
- `RYODAN_HOST` (default `127.0.0.1`; use another bind address only when network exposure is intentional)
- `RYODAN_PORT` (default `8080`)
- `RYODAN_WEB_ROOT` (default `web/`)
- `RYODAN_STUDIO_URL` (default `http://127.0.0.1:8080/index.html`)
- `RYODAN_EXPORT_DIR` (default `exports/`)
- `RYODAN_TELEMETRY` (default `audio/telemetry_30fps.json`)
- `RYODAN_AUDIO_FILE` (default `audio/space_maeve.wav`)
- `RYODAN_FFMPEG_CONFIG` (default `audio/ffmpeg_path.json`)
- `FFMPEG_PATH` (FFmpeg executable override; default `ffmpeg`)
- `RYODAN_CAPTURE_PATH` (screenshot destination override)

## Run
Terminal 1:
```bash
npm run serve
```
Terminal 2:
```bash
npm run capture
npm run capture:test
npm run render:4k
```

The server binds to loopback by default and serves the repository's `web/` directory. Scripts use repository-relative input/output paths; generated output is written to `exports/` by default.

The renderer is hardware- and codec-dependent. Validate it on a clean machine with the required Chrome/Chromium, FFmpeg build, NVIDIA driver and NVENC hardware before claiming cross-machine reproducibility.
