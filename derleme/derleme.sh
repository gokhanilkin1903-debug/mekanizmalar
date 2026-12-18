#!/bin/bash
# Bölümleri tek bir uzun dikey videoda birleştirir: giriş kartı (seslendirmeli) + her bölüm, köşede "n / 7" rozetiyle.
# Kullanım: derleme/derleme.sh araba tr   -> videolar/derleme_araba_tr.mp4 (+ kapak, bölüm zamanları); derlemeler derleme.json'da
set -e; cd "$(dirname "$0")"; AD=$1; L=$2; T=$(mktemp -d); V=../videolar
NOS=$(python3 -c "import json;print(' '.join(b['no'] for b in json.load(open('derleme.json'))['$AD']['$L']['bolumler']))")
FIRST=${NOS%% *}
ffmpeg -v error -y -ss 6 -i $V/mekanizma_${FIRST}_$L.mp4 -frames:v 1 $T/bg.jpg
node kart.js $AD $L $T/bg.jpg $T/kart
# giriş seslendirmesi (George) — ses bir kez üretilir, sonra önbellekten
python3 -c "import json;d=json.load(open('derleme.json'))['$AD']['$L'];json.dump([[0.3,4.2,d['giris_ses']]],open('giris_${AD}_$L.json','w'),ensure_ascii=False)"
(cd ../seslendirme && python3 gen.py JBFqnCBsd6RMkjVDRZzb ../derleme/giris_${AD}_$L ../derleme/giris_${AD}_$L.json $L > /dev/null)
GD=$(python3 -c "import json;p=json.load(open('giris_${AD}_$L/plan.json'))[0];print(max(4.0,round(p['start']+p['final']+0.6,2)))")
ffmpeg -v error -y -loop 1 -framerate 30 -t $GD -i $T/kart/giris.png -i giris_${AD}_$L/seg0.wav \
  -filter_complex "[0]zoompan=z='1+0.03*on/($GD*30)':d=1:s=1080x1920:fps=30,format=yuv420p,fade=t=out:st=$(python3 -c "print($GD-0.3)"):d=0.3[v];[1]adelay=300|300,apad=whole_dur=$GD,aformat=sample_rates=44100:channel_layouts=stereo[a]" \
  -map "[v]" -map "[a]" -t $GD -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k $T/p0.mp4
i=0; echo "file '$T/p0.mp4'" > $T/liste.txt
for n in $NOS; do
  ffmpeg -v error -y -i $V/mekanizma_${n}_$L.mp4 -i $T/kart/rozet$i.png -filter_complex "[0:v][1]overlay,format=yuv420p[v];[0:a]aformat=sample_rates=44100:channel_layouts=stereo[a]" \
    -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset slow -crf 18 -c:a aac -b:a 192k $T/p$((i+1)).mp4
  echo "file '$T/p$((i+1)).mp4'" >> $T/liste.txt; i=$((i+1))
done
ffmpeg -v error -y -f concat -safe 0 -i $T/liste.txt -c copy $T/birlesik.mp4
# GitHub 100 MB dosya sınırı: sonucu ~2 Mbit/sn'ye sıkıştır
ffmpeg -v error -y -i $T/birlesik.mp4 -c:v libx264 -preset slow -crf 24 -maxrate 2200k -bufsize 4400k -c:a copy -movflags +faststart $V/derleme_${AD}_$L.mp4
# YouTube bölüm zamanları ve 1280x720 kapak (temiz 3D kare: motor/render.js ile tek kare)
python3 bolumler.py $AD $L > /dev/null
read KB KT < <(python3 -c "import json;k=json.load(open('derleme.json'))['$AD']['kapak'];print(k['bolum'],k['t'])")
(cd ../motor && node render.js 3d $L $T/kk 30 $KT $KB > /dev/null 2>&1)
node kapak.js $AD $L $T/kk/t$KT.jpg $V/derleme_${AD}_${L}_kapak.jpg
rm -rf $T; echo "tamam $V/derleme_${AD}_$L.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 $V/derleme_${AD}_$L.mp4)"
