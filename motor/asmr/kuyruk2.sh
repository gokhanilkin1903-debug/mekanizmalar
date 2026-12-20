#!/bin/bash
# tüm ASMR örneklerini sırayla render eder ve birleştirir
cd "$(dirname "$0")/.."
#while pgrep -f "render.js cenevre" >/dev/null; do sleep 30; done
#asmr/birlestir.sh cenevre -
for C in $*; do
  asmr/rend.sh $C 3d tr 2
  if grep -q "buildOverlay" asmr/klipler/$C.js; then asmr/rend.sh $C overlay tr 1; asmr/rend.sh $C overlay en 1; asmr/birlestir.sh $C tr; asmr/birlestir.sh $C en
  else asmr/birlestir.sh $C -; fi
done
echo KUYRUK BITTI
