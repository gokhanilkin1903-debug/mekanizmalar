#!/bin/bash
# hızlı önizleme: asmr/dene.sh <klip> <t1,t2,...> [pr] -> asmr/cikti/dene_<klip>.jpg
cd "$(dirname "$0")/.."
C=$1; T=$2; D=asmr/cikti/dene/$C; rm -rf $D; mkdir -p $D
pgrep -f "http.server 8765" >/dev/null || { python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & sleep 1; }
node asmr/render.js $C 3d tr $D $T ${3:-0.6} 1 | grep -v "GL Driver\|^done" | sort | uniq -c | head -${N:-12}
I=(); F=""; n=0; for t in ${T//,/ }; do I+=(-i $D/t$t.jpg); F="$F[$n]scale=400:-1[s$n];"; n=$((n+1)); done
S=""; for i in $(seq 0 $((n-1))); do S="$S[s$i]"; done
if [ $n -gt 1 ]; then ffmpeg -v error -y "${I[@]}" -filter_complex "$F${S}hstack=$n" asmr/cikti/dene_$C.jpg; else cp $D/t$T.jpg asmr/cikti/dene_$C.jpg; fi
