@echo off
REM Same Money, Smaller: renders 2K on your GPU, adds sound, saves to Videos\Seribu. Works from seribu-short or a subfolder of it.
cd /d "%~dp0"
set HERE=%CD%
set P=
for %%D in ("." ".." "seribu-short" "..\seribu-short" "seribu-short\seribu-short") do if not defined P if exist "%%~D\package.json" if exist "%%~D\src\index.ts" set P=%%~fD
if not defined P (
  echo Could not find the Remotion project near %HERE%
  echo Send Claude a screenshot of the seribu-short folder.
  pause
  exit /b
)
if /i not "%P%"=="%HERE%" (
  echo Copying the new files into %P% ...
  if exist src\videos\krismon xcopy /e /y /i src "%P%\src" >nul
  if exist audio\krismon_mix.wav xcopy /e /y /i audio "%P%\audio" >nul
  if exist post xcopy /e /y /i post "%P%\post" >nul
  cd /d "%P%"
)
for %%K in ("%HERE%\krismon-update" "%P%\krismon-update") do if exist "%%~K\src\videos\krismon" (
  echo Copying the new files from %%~K ...
  xcopy /e /y /i "%%~K\src" "%P%\src" >nul
  xcopy /e /y /i "%%~K\audio" "%P%\audio" >nul
  xcopy /e /y /i "%%~K\post" "%P%\post" >nul
)
if not exist src\videos\krismon (
  echo The new video files are missing. Put this file next to the src, audio and post folders from the zip.
  pause
  exit /b
)
echo Project folder: %CD%
if not exist node_modules\.bin\remotion.cmd call npm install
set R=node_modules\.bin\remotion.cmd
echo Rendering with 2 tabs at a time (low RAM mode)...
call %R% render src/index.ts KrismonShort out/krismon_video.mp4 --codec=h264 --crf=16 --scale=1.3333333333333333 --gl=angle --concurrency=2 --timeout=120000
if errorlevel 1 (
  echo Retrying with 1 tab at a time...
  call %R% render src/index.ts KrismonShort out/krismon_video.mp4 --codec=h264 --crf=16 --scale=1.3333333333333333 --gl=angle --concurrency=1 --timeout=120000
)
if errorlevel 1 goto fail
set OUT=%USERPROFILE%\Videos\Seribu\2026-12-09_same-money-smaller
if not exist "%OUT%" mkdir "%OUT%"
call %R% ffmpeg -y -i out/krismon_video.mp4 -i audio/krismon_mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "%OUT%\final.mp4"
copy /y post\caption.txt "%OUT%\" >nul
copy /y post\script.md "%OUT%\" >nul
copy /y post\sources.md "%OUT%\" >nul
echo.
echo Done: %OUT%\final.mp4
explorer "%OUT%"
pause
exit /b
:fail
echo Render failed. Send Claude a screenshot of this window.
pause
