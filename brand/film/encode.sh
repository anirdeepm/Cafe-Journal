#!/bin/bash
# Run after render.cjs full. Set FFMPEG to the local ffmpeg binary if outside PATH.
set -eu
cd "$(dirname "$0")"
film="$PWD"
out="$PWD/../../landing/cafe-time.mp4"
ffmpeg="${FFMPEG:-$(command -v ffmpeg)}"
cd "$(dirname "$ffmpeg")"
# Land the final chord on the waitlist confirmation at 18.4 seconds.
"$ffmpeg" -loglevel error -y -i "$film"/music/music-20s-f0b1e422a7b4.wav -af atempo=0.87 -ac 2 -ar 48000 /tmp/cafefilm/score.wav
python3 "$film/mix.py"
"$ffmpeg" -hide_banner -loglevel error -y -framerate 60 -i /tmp/cafefilm/site/f%04d.jpg -i /tmp/cafefilm/mix.wav -frames:v 1200 -c:v libx264 -crf 17 -preset fast -pix_fmt yuv420p -c:a aac -ac 2 -ar 48000 -b:a 192k -disposition:a:0 default -metadata:s:a:0 language=eng -movflags +faststart /tmp/cafefilm/site/final.mp4
cp /tmp/cafefilm/site/final.mp4 "$out"
