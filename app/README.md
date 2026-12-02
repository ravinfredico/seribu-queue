# Shorts Studio

Windows desktop app for Seribu Stories: the dashboard (5 screens) plus a background render worker.

- `main/`: Electron main process. `queue.js` keeps a shallow clone of this repo (isomorphic-git, no Git install)
  and writes JSON through the GitHub Contents API. `worker-host.js` pulls every minute, plans renders, runs one task
  at a time and pushes status. `publishers/` holds the TikTok, YouTube and Instagram stubs (same interface each).
- `worker/render-worker.js`: runs in its own process (the app's exe with ELECTRON_RUN_AS_NODE=1). Downloads Chrome
  Headless Shell on first launch, bundles `pipeline/remotion` from the synced queue, renders 2K h264 crf 16 with
  `--gl=angle` at concurrency 2 (retry at 1, and a fresh process at 1 if the worker dies), muxes the mix with the
  ffmpeg inside Remotion, saves `Videos\Seribu\<outputFolder>\` and checks the result with ffprobe.
- `runtime/`: the Remotion packages shipped inside the installer (keep versions equal to pipeline/remotion).
- `renderer/`: the dashboard (plain HTML, CSS and JS).

Local data lives in `%APPDATA%\Shorts Studio\` (settings, encrypted GitHub token, queue clone, stills, logs,
the downloaded browser in `remotion-home`).

Dev run on Linux: `npm ci`, `npm run runtime`, `npm start`. Tests: `npm test`. The installer is built by
`.github/workflows/build-app.yml`; `STUDIO_TEST_FRAME_RANGE=0-59` limits renders for test runs.
