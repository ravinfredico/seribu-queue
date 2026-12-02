# Render queue

One folder per video. Shorts Studio (the desktop app) pulls this repo every minute and renders any job
whose status is `queued` on the laptop's RTX, then pushes the status back.

```
jobs/<slug>/
  job.json      what to render (written when the job is created)
  status.json   queued / rendering / done / failed (written by the worker)
  review.json   approval, post date and platforms (written by the app)
  post.json     posting results (written by the app once accounts are connected)
  caption.txt   copied to the output folder
  script.md     copied to the output folder
  sources.md    copied to the output folder
  stills/       storyboard stills at the middle of each shot (fNNNNN.jpg)
```

## job.json
```json
{
  "slug": "same-money-smaller",
  "number": 2,
  "priority": 1,
  "title": "Same Money, Smaller",
  "compositionId": "KrismonShort",
  "outputFolder": "2026-12-09_same-money-smaller",
  "postDate": "2026-12-09",
  "postTime": "19:00",
  "projectDir": "pipeline/krismon-short",
  "mix": "pipeline/krismon-short/audio/mix.wav",
  "events": "pipeline/krismon-short/events.json",
  "words": "pipeline/krismon-short/voice/words.json",
  "frames": 2049, "fps": 30, "durationSec": 68.3,
  "cast": ["raka", "ibu", "sales", "rich", "kakek"],
  "render": { "codec": "h264", "crf": 16, "scale": 1.3333333333333333, "gl": "angle", "concurrency": 2, "retryConcurrency": 1, "timeoutMs": 120000 }
}
```
Higher `priority` renders first (default 0), then lower `number`. The composition must be registered in `pipeline/remotion/src/Root.tsx`. The worker renders it from this repo's
`pipeline/remotion/src` with the Remotion runtime bundled in the app, muxes `mix` onto the silent video and saves
`final.mp4`, `caption.txt`, `script.md` and `sources.md` to `Videos\Seribu\<outputFolder>\`.

## Adding a job or asking for a re-render
- New video: add `jobs/<slug>/` with job.json, caption.txt, script.md, sources.md and
  `status.json` = `{"state": "queued", "requestId": "initial"}`.
- Re-render: write `status.json` = `{"state": "queued", "requestId": "<any new id>", "requestedAt": "<ISO time now>"}`.
  The Render and Re-run buttons in the app do exactly this.

If the app's bundled runtime is missing a package a new video imports, add it to `app/runtime/package.json`;
the next push builds a new app version and installed copies update themselves.
