#!/bin/bash
# birkaç klibi aynı anda önizler, yan yana birleştirir: coklu.sh <çıktı> "klip t1,t2" "klip t1,t2" ...
cd "$(dirname "$0")"; O=$1; shift; I=""; for a in "$@"; do set -- $a; rm -f cikti/dene_$1.jpg; timeout 115 env N=6 ./dene.sh $1 $2 ${3:-0.45} 2>&1 | grep -iE "\[err\]|Error:|TypeError|ReferenceError" | head -3 & I="$I -i cikti/dene_$1.jpg"; K=$((K+1)); done; wait
if [ $K -gt 1 ]; then ffmpeg -v error -y $I -filter_complex hstack=$K cikti/$O.jpg; else cp cikti/dene_$1.jpg cikti/$O.jpg; fi; ls -la cikti/$O.jpg | cut -c24-
