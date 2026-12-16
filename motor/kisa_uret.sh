#!/bin/bash
# Kısa sürüm (~33,5 sn) bölümleri üretir: render + kodlama + seslendirme/SFX karışımı -> videolar/mekanizma_NN_kisa_{tr,en}.mp4
# Kullanım: motor/kisa_uret.sh "32 33"   (önce seslendirme/scripts6.py + gen.py ile ep NNk sesleri üretilmiş olmalı)
cd "$(dirname "$0")"; OUT=${OUT:-/home/user/mekanizma_serisi}; mkdir -p $OUT logs
for e in $1; do K=${e}k
  node render.js 3d tr full/$K/3d 30 all $K > logs/3d_$K.txt 2>&1 &
  for L in tr en; do node render.js overlay $L full/$K/ov_$L 30 all $K > logs/ov_${K}_$L.txt 2>&1 & done
done; wait
for e in $1; do K=${e}k; T=$(mktemp -d)
  node sfx_olaylar.mjs $K 2>/dev/null > $T/olay.json
  if grep -q '"events"' $T/olay.json; then python3 ../seslendirme/sfx.py $T/olay.json $T/sfx.wav
  elif [ -f ../seslendirme/sfx$e.py ]; then python3 ../seslendirme/sfx$e.py $T/sfx46.wav && python3 ../seslendirme/sfx_sikistir.py $T/sfx46.wav $T/sfx.wav
  else echo "HATA: $e için ses efekti yok"; continue; fi
  for L in tr en; do
    ffmpeg -v error -y -framerate 30 -i full/$K/3d/%05d.jpg -framerate 30 -i full/$K/ov_$L/%05d.png -filter_complex "[0][1]overlay=format=auto,format=yuv420p" -c:v libx264 -preset slow -crf 18 -movflags +faststart $T/v_$L.mp4
    (cd ../seslendirme && python3 mix.py ep${K}_$L $T/v_$L.mp4 $T/n_$L.mp4 33.5)
    ffmpeg -v error -y -i $T/v_$L.mp4 -i ../seslendirme/ep${K}_$L/narr.wav -i $T/sfx.wav -filter_complex "[2]volume=0.3[s];[1][s]amix=inputs=2:normalize=0[a]" \
      -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t 33.5 -movflags +faststart ../videolar/mekanizma_${e}_kisa_$L.mp4
  done; rm -rf $T; echo "tamam $K"
done
