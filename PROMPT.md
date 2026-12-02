Read CLAUDE.md and the pipeline folder in this repo first. That's all the context from my last session (Seribu Stories, animated shorts with the mromidev claude-animated-shorts skill, Remotion, 2D cast only).

Goal: turn the dashboard demo (https://claude.ai/artifact/9PGGFwxrW39d7Kob2ceA15) into a real Windows desktop app called Shorts Studio that I download and install once, with the render queue and worker built in. I don't want to run any scripts or open a terminal. Build:

1. Render queue: use this repo (ravinfredico/seribu-queue). Add a jobs/ folder and push both existing videos (SeribuShort, KrismonShort) as the first jobs, each with a job.json (composition id, slug, output folder name, post date).

2. Render worker (runs inside the app in the background): pulls the repo every minute and renders new jobs on my RTX. Use the bundled Remotion, --gl=angle, 2K scale 1.3333333333333333, --concurrency=2 with a retry at 1 (2K ran out of RAM at default concurrency). It adds the audio mix, saves to Videos\Seribu\<date>_<slug>\ (final.mp4, caption.txt, script.md, sources.md) and pushes the status back.

3. Dashboard (the app's main window), matching the demo's 5 screens:
   - Pipeline: board from idea to posted, with Approve and Skip on ideas
   - Video studio: script, storyboard stills, approve and schedule
   - Characters and sets: the 2D cast library
   - Schedule and publish: week calendar, reorder videos, output folder
   - Analytics and autopilot: placeholders until the accounts are connected, and the autopilot rules
   It should read real data from the queue and the Videos\Seribu folder, show render status and logs live, and let me trigger or re-run a render with one click. Posting and analytics can be stubbed for now, but structure them so the YouTube, Meta and TikTok (Blotato or drafts) APIs plug in later.

4. Package it all with Electron and electron-builder:
   - one installer .exe with Node and Remotion bundled
   - tray icon, an option to start with Windows, and auto-update from GitHub Releases
   - the headless browser Remotion needs downloads on first launch, with a progress bar
   - build the installer with GitHub Actions on windows-latest and publish it as a release in this repo, so I just download and install it
   - no .bat files, no terminal

Work autonomously. Follow the skill for any video production. Don't make up stats. Test whatever you can before handing it to me (including a real render of KrismonShort on my RTX), and tell me exactly what to click after installing.
