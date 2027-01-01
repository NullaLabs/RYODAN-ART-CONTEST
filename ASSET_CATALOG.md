# RYODAN // SPACE MAVE Asset Catalog

This catalog classifies the existing project tree without deleting, renaming or recompressing source material.

## Runtime application
- `web/index.html`: browser studio entry point.
- `web/src/`: runtime application modules.
- `web/vendor/`: vendored third-party browser runtime; retain upstream license and provenance.
- `web/assets/`: runtime assets consumed by the studio, including derived layer PNGs and downloadable outputs.

## Creative source and production history
- `layers/`: source/compositing layer set (legacy naming retained as provenance).
- `layers_v2/`: later source/compositing layer set.
- `color_variants/`: color experiments and named variants grouped by asset family.
- `audio/`: source audio and frame/timing telemetry. `ffmpeg_path.json` is portable configuration, not a machine-specific path.
- `previews/`: preview renders used during review.
- `exports/`: high-resolution deliverables and render artifacts.

## Tooling
- `web/server.py`: local static server for the browser studio.
- `capture_studio.cjs`, `test_fix.cjs`: browser capture/smoke helpers.
- `render_webgl_gpu_4k.cjs`: GPU-assisted video and GIF export pipeline.
- `package.json`: Node tool dependencies and command entry points.

## Duplicate binary relationships observed at baseline
Exact Git blob matches were detected between source/derived representations and deployed runtime assets. Examples include the WAV in `audio/` and `web/assets/audio/`, color variants represented in `layers_v2/` and `web/assets/layers/`, and some exports mirrored under `web/assets/downloads/`.

These duplicates represent source-to-runtime or export-to-download relationships until proven otherwise. Do not deduplicate or remove them without confirming runtime references, download URLs and reconstruction requirements.

## Large media
The baseline contained several large media files, including a 98,721,387-byte GIF under `web/assets/downloads/`. The current deployment serves these files directly. Future additions should be assessed for Git LFS or external release hosting; changing existing storage requires a separate Pages/LFS compatibility test.

## Open release gate
No repository `LICENSE` file was present at baseline. See `RIGHTS_AND_ATTRIBUTION.md`; do not apply an Open Source license until artwork, audio and third-party code rights are verified.
