#!/usr/bin/env bash
# Unmult: turn a glow-on-black video into a transparent ProRes 4444 (.mov).
# Brightness becomes alpha; colour is divided back out so hues stay true.
#   alpha = max(R,G,B);  colour = RGB / alpha
# Usage: bash unmult.sh <glow_on_black.mp4> <out_alpha.mov> [threshold 0-255, default 4]
# Use on the GLOW pass only - never on solid text/logos (they would turn see-through).
set -euo pipefail
in="$1"; out="$2"; th="${3:-4}"
M='max(max(r(X,Y),g(X,Y)),b(X,Y))'
# below the threshold = fully transparent (kills compression noise in the black)
A="if(lt($M,$th),0,$M)"
C() { echo "if(lt($M,$th),0,min(255,$1(X,Y)*255/$M))"; }
ffmpeg -v error -y -i "$in" \
  -vf "format=gbrap,geq=r='$(C r)':g='$(C g)':b='$(C b)':a='$A',format=yuva444p10le" \
  -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le -an "$out"
ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,width,height -of csv=p=0 "$out"
