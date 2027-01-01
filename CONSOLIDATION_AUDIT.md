# Consolidation Audit Log

Append-only project operations record. Add new dated entries; do not replace prior entries or treat this as a release/version log.

## 2027-01-01 — Public repository baseline and portability/security consolidation

### Baseline and recovery
- Repository: `NullaLabs/RYODAN-ART-CONTEST`
- Default branch: `main`
- Pre-change commit: `424f133be3624d94196fa53f166f40a2df048ea6`
- Verified recovery branch: `backup/pre-consolidation-2027-01-01/main`
- Recovery branch points to the exact pre-change commit.
- Recursive baseline tree: 208 entries; tree was not truncated.
- The baseline had 37 groups of duplicate Git blobs. Many represent deliberate source-layer/runtime copies, not redundant trash.
- Several media files are large; the largest observed file was a 98,721,387-byte GIF.

### Findings
- No repository-level `LICENSE` was present.
- `audio/ffmpeg_path.json` exposed a machine-specific Windows path including a local profile name.
- `capture_studio.cjs`, `test_fix.cjs`, `render_webgl_gpu_4k.cjs` and `web/server.py` contained absolute Windows paths.
- `web/server.py` bound to `0.0.0.0` and enabled wildcard CORS although the static studio is served same-origin.
- Capture/render tooling depended on a Puppeteer installation in an external local scratch directory.
- The project contains creative source layers, runtime copies, preview outputs, exports and audio; hash-identical files can be required by runtime or download URLs.

### Applied changes
- Replaced machine-specific FFmpeg configuration with a portable PATH default and `FFMPEG_PATH` override.
- Refactored capture/render scripts to use `puppeteer-core`, `CHROME_PATH`, repository-relative paths and environment-variable overrides.
- Added root `package.json` with explicit `puppeteer-core@26.3.0` dependency and command entry points.
- Made the local server resolve its web root relative to the repository, bind to loopback by default, and stop enabling wildcard CORS.
- Added `ASSET_CATALOG.md`, `LOCAL_TOOLING.md`, and `RIGHTS_AND_ATTRIBUTION.md` to classify assets, document setup, and gate licensing.
- No art layers, runtime assets, audio, exported works or historical source files were removed or renamed.

### Validation and limits
- The scripts and config were reviewed and refactored at source level; no rendering, browser automation or local server was executed in this operation.
- No binary export, Git LFS migration, Pages deployment or workflow dispatch was performed.
- `puppeteer-core@26.3.0` is pinned; its package metadata requires Node.js 22.12 or newer.
- A clean checkout must run `npm install`, start the local server, exercise both capture helpers, and validate FFmpeg/NVENC on supported hardware before the tooling can be called empirically verified.
- The project is not yet Open Source: license/rights review remains a release blocker.

### Follow-ups
- Verify vendored Three.js license notices and any other third-party assets.
- Review ownership and contest terms for all artwork/audio.
- Establish reproducible render environment and output hash manifests.
- Consider external release hosting or Git LFS for future large artifacts after confirming GitHub Pages compatibility.


## 2027-01-01 — Local server smoke verification

- Re-read the committed `web/server.py` and parsed its Python syntax successfully.
- Executed the equivalent `DualStackServer` binding path on a temporary loopback port (`127.0.0.1`) and closed it successfully.
- The test did not serve project assets, invoke Puppeteer, render media, or access external interfaces.
- Browser capture and GPU rendering remain unverified until run on a clean environment with Chrome/Chromium, FFmpeg and supported NVENC hardware.


## 2027-01-01 — Documentation and backup packaging alignment

- Replaced the old machine-specific root path in the README architecture diagram with repository-relative project paths.
- Added a clear licensing-status notice: no repository-level license is granted; public visibility is not an Open Source grant.
- Added the cross-repository append-only audit, recovery manifest and local full-backup exporter documentation/script to this repository.
- Full ZIPs have not yet been created. The exporter is committed for local use and must verify recovery branch SHAs before creating any archive.


## 2027-01-01 — PowerShell backup export correction

- The user ran the committed full-backup exporter on Windows. KAPTURA mirror cloning and exact `main` tree export completed, but `Compress-Archive` rejected the temporary destination because its filename ended in `.partial` rather than `.zip`.
- The run stopped at the first repository (KAPTURA); the other three exports were not started. No ZIP or SHA-256 sidecar was produced by this attempt.
- Corrected the shared exporter to use `.partial.zip` for the temporary archive while retaining collision refusal, post-compression file-existence checking, final rename, and cleanup limited to the temporary artifact.
- The correction is source-committed but still requires a fresh execution on the user's Windows workstation. No ZIP is claimed as generated or verified.

## 2027-01-01 — Full ZIP backup generated

- The user executed the corrected exporter on Windows. The console reported `Verified ZIP` and a SHA-256 sidecar for this repository.
- Filename: `RYODAN-ART-CONTEST_PUBLIC_FULL_BACKUP_20270101T133132Z.zip`.
- Captured `main` commit: `3c061e1f52ad4539ae00e03c85acacbac34611a0`.
- Recovery branch `backup/pre-consolidation-2027-01-01/main` passed the exporter's expected-SHA check at `424f133be3624d94196fa53f166f40a2df048ea6`.
- Reported SHA-256: `912400af7119625a7e876a0ec58450bd8653940ce9c6642ec0452282f3d6cf0d`.
- Local creation is recorded from the user's PowerShell transcript. Independent archive opening, sidecar comparison and mirror/tree inspection remain pending.

## 2027-01-01 — Independent ZIP verification utility added

- A read-only verifier for the four full ZIP packages was added to `NullaLabs/NullaLabs` as `BACKUP_VERIFY.ps1`.
- It checks expected SHA-256 values against sidecars and recomputed hashes, validates package manifests and archive entries, checks captured `main` and recovery refs, runs `git fsck --full`, and compares extracted source snapshot files with the Git blob SHAs from the captured main tree.
- Verifier source is pinned to commit `6ecd0faec2a4cbddb0130bbe55c3b00744a4a873`; usage instructions are recorded in `NullaLabs/NullaLabs/BACKUP_EXPORT.md`.
- The verifier is specific to the `20270101T133132Z` package set and has not yet been executed. Independent ZIP validation remains pending.

## 2027-01-01 — Verification script compatibility correction

- A source review found that an intermediate edit to `BACKUP_VERIFY.ps1` had left duplicated/incomplete text. That intermediate verifier was not executed.
- Replaced the verifier in full with a clean Windows PowerShell 5.1-compatible implementation, pinned to immutable source commit `e3606a3882039a705700d58d69cbda14ce8bb120` in `NullaLabs/NullaLabs`.
- The final verifier checks archive SHA-256, package structure and manifest, mirror refs, `git fsck`, and each source file's Git blob SHA against the captured `main` tree.
- The final verifier has not yet been executed; independent validation of the four ZIPs remains pending.

## 2027-01-01 — Verifier replaced after Windows PowerShell parse failure

- The user reported that the preceding verifier failed Windows PowerShell parsing before any ZIP verification began. No ZIP or sidecar was modified by that failed invocation.
- Replaced the verifier with a fully ASCII Windows PowerShell 5.1 implementation in `NullaLabs/NullaLabs`.
- Final verifier commit: `7851661e54f2fd307333d0db7fd61d57b23ef131`; file blob: `5dbf021faa5c1c3a78693884f107ac43eddcb329`.
- Updated central `BACKUP_EXPORT.md` with the immutable URL and a parser preflight command.
- The replacement verifier has not yet been executed. Independent ZIP validation remains pending.