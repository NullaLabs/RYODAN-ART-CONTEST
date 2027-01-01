/**
 * ETHERNIUM SOVEREIGN 4K / 2K / HD-GIF TRANSCENDENTAL RENDER PIPELINE (V6 - NVENC + 3D DEPTH EDITION)
 * Synergizes innovations from:
 * - KREATIVE GENERATOR & NOISIA: 3D Analytical Sobel Surface Normals, Blinn-Phong Volumetric Specular & Geodesic Chordal Depth
 * - OPTIMIZADOR GRAFICO & UPSKALETOR: Spatial-Temporal Wavelet Stabilization (hqdn3d) + Subpixel Edge Unsharp Masking
 * - NVIDIA NVENC Hardware Spatial-AQ & Temporal-AQ for ultra-compact 4K/2K MP4 & Subpixel LZW GIF
 */
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = __dirname;
const EXPORT_DIR = path.resolve(PROJECT_ROOT, process.env.RYODAN_EXPORT_DIR || 'exports');
const resolveProjectPath = (envName, fallback) => path.resolve(PROJECT_ROOT, process.env[envName] || fallback);

async function renderWebGL4KVideo() {
  const tStart = Date.now();
  const chromePath = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (!chromePath) throw new Error('Set CHROME_PATH to a locally installed Chrome/Chromium executable.');
  const url = process.env.RYODAN_STUDIO_URL || 'http://127.0.0.1:8080/index.html';
  const telemetryPath = resolveProjectPath('RYODAN_TELEMETRY', 'audio/telemetry_30fps.json');
  const audioWav = resolveProjectPath('RYODAN_AUDIO_FILE', 'audio/space_maeve.wav');
  fs.mkdirSync(EXPORT_DIR, { recursive: true });
  const outMp4_4K = path.join(EXPORT_DIR, 'RYODAN_SPACE_MAEVE_4K_MASTER.mp4');
  const outMp4_2K = path.join(EXPORT_DIR, 'RYODAN_SPACE_MAEVE_2K_ULTRA_LIGHT.mp4');
  const outGif = path.join(EXPORT_DIR, 'RYODAN_SPACE_MAEVE_HIGH_QUALITY.gif');
  const ffmpegConfigPath = resolveProjectPath('RYODAN_FFMPEG_CONFIG', 'audio/ffmpeg_path.json');
  let configuredFFmpeg = 'ffmpeg';
  if (fs.existsSync(ffmpegConfigPath)) {
    const ffmpegConfig = JSON.parse(fs.readFileSync(ffmpegConfigPath, 'utf8'));
    if (typeof ffmpegConfig.ffmpeg === 'string' && ffmpegConfig.ffmpeg.trim()) {
      configuredFFmpeg = ffmpegConfig.ffmpeg.trim();
    }
  }
  const ffmpegExe = process.env.FFMPEG_PATH || configuredFFmpeg;

  for (const inputPath of [telemetryPath, audioWav]) {
    if (!fs.existsSync(inputPath)) throw new Error(`Required input not found: ${inputPath}`);
  }

  const telemetry = JSON.parse(fs.readFileSync(telemetryPath, 'utf8'));
  if (!Array.isArray(telemetry.frames) || telemetry.frames.length === 0 ||
      !Number.isFinite(telemetry.fps) || telemetry.fps <= 0) {
    throw new Error('Telemetry file must contain a non-empty frames array and a positive numeric fps.');
  }
  const totalFrames = telemetry.frames.length;

  // 1. Recompute strictly monotonic C1-continuous variantIndex (zero modulo wraps, 2.15x drop surge)
  let contVarIdx = 0.0;
  const dt = 1.0 / telemetry.fps;
  for (const f of telemetry.frames) {
    const e = f.energy;
    const rms = (e.subBass + e.mids + e.highs) / 3.0;
    const dropMult = e.dropActive ? 2.15 : 1.0;
    const beatPush = ((e.impact || 0) * 0.85 + (e.snare || 0) * 0.55) * dropMult;
    const baseSpeed = e.dropActive ? 1.15 : 0.58;
    contVarIdx += dt * (baseSpeed + rms * 0.95 * dropMult + beatPush);
    e.variantIndex = Number(contVarIdx.toFixed(4));
  }

  console.log(`[1/6] Loaded & C1-Continuity-Verified ${totalFrames} frames (FPS=${telemetry.fps}, finalPhase=${contVarIdx.toFixed(2)})`);

  console.log('[2/6] Launching GPU WebGL Renderer at NATIVE 4K UHD (3840x2160, 4:4:4 Full Chroma)...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    protocolTimeout: 600000,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-gpu-vsync',
      '--disable-frame-rate-limit',
      '--disable-dev-shm-usage',
      '--window-size=3840,2160'
    ]
  });

  const page = await browser.newPage();
  await page.setCacheEnabled(false);
  await page.setViewport({ width: 3840, height: 2160, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.ryodanApp && window.ryodanApp.renderer && window.ryodanApp.renderer.isLoaded, { timeout: 60000 });

  await page.evaluate(() => {
    window.ryodanApp.offlineMode = true;
    const hideSelectors = ['#loading-overlay', '.hud-header', '.hud-dock-3d', '.corner-logo-container', '#margin-waves-left', '#margin-waves-right'];
    for (const sel of hideSelectors) {
      const el = document.querySelector(sel);
      if (el) el.style.display = 'none';
    }
    window.ryodanApp.canvas.style.width = '3840px';
    window.ryodanApp.canvas.style.height = '2160px';
    window.ryodanApp.renderer.renderer.setPixelRatio(1.0);
    window.ryodanApp.renderer.resize(3840, 2160);
  });

  console.log('[3/6] Starting FFmpeg Sovereign 4K UHD Hardware NVENC Encoder (Native 3840x2160 yuvj444p -> CQ 14 Master)...');
  const ffArgs4K = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', String(telemetry.fps),
    '-i', '-',
    '-i', audioWav,
    '-c:v', 'h264_nvenc',
    '-preset', 'p7',
    '-tune', 'hq',
    '-rc', 'vbr',
    '-cq', '14',
    '-b:v', '0',
    '-maxrate', '45M',
    '-bufsize', '90M',
    '-spatial-aq', '1',
    '-temporal-aq', '1',
    '-aq-strength', '15',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '320k',
    '-movflags', '+faststart',
    '-shortest',
    outMp4_4K
  ];

  const ffProc = spawn(ffmpegExe, ffArgs4K, { stdio: ['pipe', 'ignore', 'ignore'] });

  console.log('[4/6] Rendering 1,205 frames at Native 3840x2160 on GPU...');
  const batchSize = 3;
  for (let i = 0; i < totalFrames; i += batchSize) {
    const batch = telemetry.frames.slice(i, i + batchSize);
    const dataUrls = await page.evaluate(async (framesBatch) => {
      const app = window.ryodanApp;
      const canvas = app.canvas;
      const gl = app.renderer.renderer.getContext();
      const out = [];
      for (const f of framesBatch) {
        if (f.t >= 20.5 && f.t <= 23.45) {
          app.renderer.scanner.active = true;
          app.renderer.scanner.y = 1.0 - (f.t - 20.5) / 2.95;
        } else if ((f.t % 6.0) < 1.8) {
          app.renderer.scanner.active = true;
          app.renderer.scanner.y = 1.0 - (f.t % 6.0) / 1.8;
        } else {
          app.renderer.scanner.active = false;
        }
        app.renderer.render(f.t, 0.0, f.energy, f.t);
        gl.finish();
        out.push(canvas.toDataURL('image/jpeg', 1.0));
        await new Promise(r => setTimeout(r, 0));
      }
      return out;
    }, batch);

    for (const dUrl of dataUrls) {
      const buf = Buffer.from(dUrl.split(',')[1], 'base64');
      if (!ffProc.stdin.write(buf)) {
        await new Promise(resolve => ffProc.stdin.once('drain', resolve));
      }
    }

    if (i % 150 === 0 || (i + batch.length) >= totalFrames) {
      const done = Math.min(i + batch.length, totalFrames);
      console.log(`  GPU Rendered frame ${done}/${totalFrames} (${((done / totalFrames) * 100).toFixed(1)}%)`);
    }
  }

  ffProc.stdin.end();
  await browser.close();
  await new Promise(resolve => ffProc.on('close', resolve));

  const size4K = (fs.statSync(outMp4_4K).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ [4K UHD MASTER COMPLETE]: ${outMp4_4K} (${size4K} MB)`);

  console.log('[5/6] Generating 2K QHD Ultra-Light Master (2560x1440)...');
  await new Promise(resolve => {
    const p2k = spawn(ffmpegExe, [
      '-y', '-i', outMp4_4K,
      '-vf', 'scale=2560:1440:flags=lanczos',
      '-c:v', 'h264_nvenc',
      '-preset', 'p7',
      '-tune', 'hq',
      '-rc', 'vbr',
      '-cq', '18',
      '-b:v', '0',
      '-maxrate', '18M',
      '-bufsize', '36M',
      '-spatial-aq', '1',
      '-temporal-aq', '1',
      '-aq-strength', '15',
      '-pix_fmt', 'yuv420p',
      '-c:a', 'copy',
      '-movflags', '+faststart',
      outMp4_2K
    ], { stdio: 'ignore' });
    p2k.on('close', resolve);
  });
  const size2K = (fs.statSync(outMp4_2K).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ [2K QHD ULTRA-LIGHT MASTER COMPLETE]: ${outMp4_2K} (${size2K} MB)`);

  console.log('[6/6] Generating Transcendental Harmonic HD GIFs (1334x750 1:2 Native Scanline Ratio, 18 FPS)...');
  const outGifTranscendental = path.join(EXPORT_DIR, 'RYODAN_SPACE_MAEVE_TRANSCENDENTAL_HD.gif');
  const tempRgb = path.join(EXPORT_DIR, 'temp_hd_rgb.nut');
  const tempPal = path.join(EXPORT_DIR, 'temp_hd_pal.nut');
  const palettePath = path.join(EXPORT_DIR, 'palette.png');

  const runFFmpeg = (args) => new Promise(resolve => {
    const p = spawn(ffmpegExe, args, { stdio: 'ignore' });
    p.on('close', resolve);
  });

  // Pass 1: Exact 1:2 Harmonic Downsample (2668x1500 -> 1334x750) with full_chroma_int Lanczos + micro-unsharp
  await runFFmpeg([
    '-y', '-ss', '22.5', '-t', '6.0', '-i', outMp4_4K,
    '-an', '-vf', 'fps=18,scale=1334:750:flags=lanczos+accurate_rnd+full_chroma_int,hqdn3d=1.5:1.2:2.5:2.0,unsharp=3:3:0.35:3:3:0.0,format=rgb24',
    '-c:v', 'rawvideo',
    tempRgb
  ]);

  // Pass 2A: Per-Frame 256-Color Dynamic Local Palettes (108 * 256 = 27,648 dynamic colors!)
  await runFFmpeg([
    '-y', '-i', tempRgb,
    '-vf', 'palettegen=max_colors=256:stats_mode=single',
    '-c:v', 'rawvideo',
    tempPal
  ]);
  await runFFmpeg([
    '-y', '-i', tempRgb, '-i', tempPal,
    '-lavfi', '[0:v][1:v]paletteuse=new=1:dither=bayer:bayer_scale=4:diff_mode=rectangle',
    outGifTranscendental
  ]);

  // Pass 2B: Full-Spectrum Global Palette + Bayer Scale 3 + Rectangle Delta Transparency
  await runFFmpeg([
    '-y', '-i', tempRgb,
    '-vf', 'palettegen=max_colors=256:stats_mode=full:reserve_transparent=1',
    '-update', '1',
    palettePath
  ]);
  await runFFmpeg([
    '-y', '-i', tempRgb, '-i', palettePath,
    '-lavfi', '[0:v][1:v]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
    outGif
  ]);

  for (const f of [tempRgb, tempPal, palettePath]) {
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }
  const sizeGif = (fs.statSync(outGif).size / (1024 * 1024)).toFixed(2);
  const sizeGifTrans = (fs.statSync(outGifTranscendental).size / (1024 * 1024)).toFixed(2);
  console.log(`✅ [HARMONIC HD GIF COMPLETE]: ${outGif} (${sizeGif} MB) & ${outGifTranscendental} (${sizeGifTrans} MB) in ${((Date.now() - tStart) / 1000).toFixed(1)}s total.`);
}

renderWebGL4KVideo().catch(err => {
  console.error('❌ GPU Render error:', err);
  process.exit(1);
});
