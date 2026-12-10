#!/usr/bin/env bash
# Build the review-page folder for a rendered reel (see references/review.md).
# Usage: bash review_page.sh <full-mix.mp4> <project> <version e.g. v1> [outdir]
# Writes <outdir>/index.html, review.mp4 (small proxy, under 30 MB), meta.json.
set -euo pipefail
IN="$1"; PROJECT="$2"; VER="$3"; OUT="${4:-out/$PROJECT/review}"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$OUT"
FPS=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$IN" | awk -F/ '{printf "%d", ($2?$1/$2:$1)+0.5}')
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
enc() { ffmpeg -y -v error -i "$IN" -vf "scale=-2:1280" -c:v libx264 -preset medium "$@" -pix_fmt yuv420p -g "$FPS" -c:a aac -b:a 128k -movflags +faststart "$OUT/review.mp4"; }
enc -crf 24
SIZE=$(wc -c < "$OUT/review.mp4")
if [ "$SIZE" -gt 30000000 ]; then
  KBPS=$(awk -v d="$DUR" 'BEGIN{printf "%d", (28*8000/d)-128}')
  enc -b:v "${KBPS}k" -maxrate "${KBPS}k" -bufsize "$((KBPS*2))k"
fi
sed "s|<title>Reel Review</title>|<title>$PROJECT Review</title>|" "$HERE/../assets/review/index.html" > "$OUT/index.html"
printf '{"project":"%s","version":"%s","fps":%s,"video":"review.mp4"}\n' "$PROJECT" "$VER" "$FPS" > "$OUT/meta.json"
echo "review page ready: $OUT ($(wc -c < "$OUT/review.mp4") bytes, ${FPS} fps, ${DUR}s)"
