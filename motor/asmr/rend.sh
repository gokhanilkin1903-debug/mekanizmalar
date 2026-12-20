#!/bin/bash
# kullanım: asmr/rend.sh <klip> <3d|overlay> <lang> [paralel=3] [pr] [mb]
cd "$(dirname "$0")/.."
C=$1; MODE=$2; L=$3; K=${4:-3}; OUT=asmr/cikti/$C/${MODE}_$L; mkdir -p $OUT asmr/cikti/log
pgrep -f "http.server 8765" >/dev/null || (python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 &); sleep 1
for j in $(seq 0 $((K-1))); do SHARD=$j/$K node asmr/render.js $C $MODE $L $OUT all $5 $6 > asmr/cikti/log/${C}_${MODE}_${L}_$j.txt 2>&1 & done; wait
echo "BITTI $C $MODE $L $(ls $OUT | wc -l)"
