#!/bin/bash
# cikti/sira.txt'ye eklenen klipleri sırayla işler; 'SON' satırında durur
cd "$(dirname "$0")/.."; Q=asmr/cikti/sira.txt; n=1
while true; do C=$(sed -n "${n}p" $Q); if [ -z "$C" ]; then sleep 5; continue; fi; [ "$C" = SON ] && break
  [ -f ../videolar/asmr/asmr_$C.mp4 ] && { n=$((n+1)); continue; }
  asmr/rend.sh $C 3d tr ${K:-3}; asmr/birlestir.sh $C -; n=$((n+1)); done; echo KUYRUK BITTI
