#!/bin/bash
# Bir bölümü tamamlar: SFX üretir, seslendirme + SFX'i sessiz videoyla birleştirir, videolar/ klasörüne kopyalar.
# Kullanım: ./bitir.sh 34   (önce motor/uret.sh ve seslendir.sh çalışmış olmalı)
set -e; cd "$(dirname "$0")"; E=$1; O=${OUT:-/home/user/mekanizma_serisi}; T=$(mktemp -d)
(cd ../motor && node sfx_olaylar.mjs $E 2>/dev/null > $T/olay.json)
python3 sfx.py $T/olay.json $T/sfx.wav
for L in tr en; do
  python3 mix.py ep${E}_$L $O/mekanizma_${E}_$L.mp4 $T/tmp_$L.mp4 46
  ffmpeg -v error -y -i $O/mekanizma_${E}_$L.mp4 -i ep${E}_$L/narr.wav -i $T/sfx.wav -filter_complex "[2]volume=0.3[s];[1][s]amix=inputs=2:normalize=0[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 46 -movflags +faststart $O/mekanizma_${E}_${L}_seslendirmeli.mp4
  cp $O/mekanizma_${E}_${L}_seslendirmeli.mp4 ../videolar/mekanizma_${E}_$L.mp4
done
rm -rf $T; echo "tamam $E"
