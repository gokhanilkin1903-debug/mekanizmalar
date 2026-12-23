#!/bin/bash
# kullanım: asmr/kontrol.sh <klip>...  — biten videoyu denetler: süre, kare sayısı, ses, döngü eklemi; kontrol karesi üretir
cd "$(dirname "$0")"; for C in "$@"; do F=../../videolar/asmr/asmr_$C.mp4; [ -f $F ] || { echo "$C YOK"; continue; }
S=cikti/$C/sfx_$C.json; B=$(python3 -c "import json;d=json.load(open('$S'));print(round(d['dur']*d.get('tekrar',1)*30))"); N=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $F)
A=$(ffmpeg -hide_banner -i $F -af ebur128=peak=true -vn -f null - 2>&1 | grep -E '^ +(I:|Peak:)' | tail -2 | tr -s ' \n' ' '); T=$(python3 -c "print(round($N/30/6,3))")
ffmpeg -v error -y -i $F -vf "fps=1/$T,scale=270:-1,tile=6x1" -frames:v 1 cikti/$C/kontrol.jpg
E=""; grep -q "wrap: true" klipler/$C.js && E="eklem PSNR $(ffmpeg -hide_banner -i cikti/$C/3d_tr/00000.jpg -i $(ls cikti/$C/3d_tr/*.jpg | tail -1) -lavfi psnr -f null - 2>&1 | grep -o 'average:[0-9.]*') / komşu $(ffmpeg -hide_banner -i cikti/$C/3d_tr/00000.jpg -i cikti/$C/3d_tr/00001.jpg -lavfi psnr -f null - 2>&1 | grep -o 'average:[0-9.]*')"
echo "$C kare $N/$B $([ "$N" = "$B" ] && echo TAMAM || echo HATA) |$A | $E"; done
