#!/bin/bash
cd /home/claude/seribu-remotion
T=2049; C=300
for ((a=0; a<T; a+=C)); do
  b=$((a+C-1)); [ $b -ge $T ] && b=$((T-1))
  f=out/krismon/chunks/c_$(printf %05d $a).mp4
  [ -s "$f" ] && continue
  npx remotion render src/index.ts KrismonShort out/krismon/chunks/tmp_$a.mp4 --frames=$a-$b --codec=h264 --crf=16 --gl=swiftshader --concurrency=2 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --log=error && mv out/krismon/chunks/tmp_$a.mp4 "$f"
  echo "done $a-$b $(date +%T)"
done
echo ALLDONE
