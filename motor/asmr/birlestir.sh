#!/bin/bash
# kullanım: asmr/birlestir.sh <klip> [lang|-]   ('-' = yazısız klip; klipteki 'tekrar' kadar döngü eklenir)
cd "$(dirname "$0")/.."
C=$1; L=${2:--}; D=asmr/cikti/$C; OUT=../videolar/asmr; mkdir -p $OUT
B=$(python3 -c "import json;print(round(json.load(open('$D/sfx_$C.json'))['dur']*30))"); N=$(ls $D/3d_tr | wc -l)
[ "$B" = "$N" ] || { echo "EKSIK KARE $C $N/$B"; exit 1; }  # yarım render birleştirilmesin
python3 asmr/ses.py $D/sfx_$C.json $D/ses.wav || exit 1
R=$(python3 -c "import json;print(json.load(open('$D/sfx_$C.json')).get('tekrar',1)-1)")
ENC="-c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart"
if [ "$L" = "-" ]; then
  if [ "$R" -gt 0 ]; then  # önce tek turu kodla, sonra turları uç uca ekle
    N=$(ls $D/3d_tr | wc -l); : > $D/liste.txt
    for k in $(seq 0 $R); do for i in $(seq -f %05g 0 $((N-1))); do echo "file '3d_tr/$i.jpg'" >> $D/liste.txt; echo "duration 0.0333333333" >> $D/liste.txt; done; done
    ffmpeg -v error -y -f concat -safe 0 -i $D/liste.txt -stream_loop $R -i $D/ses.wav -r 30 -frames:v $((N*(R+1))) $ENC $OUT/asmr_$C.mp4
  else ffmpeg -v error -y -framerate 30 -i $D/3d_tr/%05d.jpg -i $D/ses.wav $ENC $OUT/asmr_$C.mp4; fi
else
  ffmpeg -v error -y -framerate 30 -i $D/3d_tr/%05d.jpg -framerate 30 -i $D/overlay_$L/%05d.png -i $D/ses.wav -filter_complex "[0][1]overlay=format=auto,format=yuv420p[v]" -map "[v]" -map 2:a $ENC $OUT/asmr_${C}_$L.mp4
fi
echo "OK $C $L"
