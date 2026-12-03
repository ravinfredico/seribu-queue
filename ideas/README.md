# Ideas

One JSON file per idea: {"id","title","score","sources":[...],"language","notes","status":"new|approved|skipped"}.
In This Town ideas add "rule", "engine", "twist", "clues", "finalLine", "shareReason" and the look: "style" (e.g. "blocky 3D", "3D clay"), "styleNotes" and "cast": [{"name","role","look"}]. "styleBy": "you" means Ravin chose the style and agents keep it. Also "world" (everyday | new world), "setting" (global | fantastical | indonesian), "rakaRole", "opening" (rule | image), "voice", and during a test week "test": {"postDate","variable","arm": "control|test","slot"} (see config/experiment.json).
The idea agent writes them, the app approves or skips them.
