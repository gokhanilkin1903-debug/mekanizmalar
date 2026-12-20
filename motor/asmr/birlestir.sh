#!/bin/bash
# kullanım: asmr/birlestir.sh <klip> [lang|-]   ('-' = yazısız klip)
cd "$(dirname "$0")/.."
C=$1; L=${2:--}; D=asmr/cikti/$C; OUT=../videolar/asmr; mkdir -p $OUT
python3 asmr/ses.py $D/sfx_$C.json $D/ses.wav || exit 1
if [ "$L" = "-" ]; then
  ffmpeg -v error -y -framerate 30 -i $D/3d_tr/%05d.jpg -i $D/ses.wav -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart $OUT/asmr_$C.mp4
else
  ffmpeg -v error -y -framerate 30 -i $D/3d_tr/%05d.jpg -framerate 30 -i $D/overlay_$L/%05d.png -i $D/ses.wav -filter_complex "[0][1]overlay=format=auto,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 17 -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart $OUT/asmr_${C}_$L.mp4
fi
echo "OK $C $L"
