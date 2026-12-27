#!/bin/bash
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
DIR="E:/AI Work/AndroidApp/app-icon"
export_png(){
  local out="$1" size="$2"
  local prof="$DIR/.ep-${size}"
  rm -f "$out"; rm -rf "$prof"
  "$EDGE" --headless=new --disable-gpu --no-first-run --disable-extensions --hide-scrollbars \
    --user-data-dir="$prof" --force-device-scale-factor=1 --virtual-time-budget=3000 \
    --window-size=${size},${size} --screenshot="$out" \
    "file:///$DIR/export.html" >/dev/null 2>&1
  rm -rf "$prof"
}
export_png "$DIR/android-xxxhdpi-192.png" 192
export_png "$DIR/android-xxhdpi-144.png" 144
export_png "$DIR/android-xhdpi-96.png" 96
export_png "$DIR/android-hdpi-72.png" 72
export_png "$DIR/android-mdpi-48.png" 48
export_png "$DIR/favicon-512.png" 512
export_png "$DIR/apple-touch-180.png" 180
echo "done"
