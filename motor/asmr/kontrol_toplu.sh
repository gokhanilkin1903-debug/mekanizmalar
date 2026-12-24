#!/bin/bash
# son N klibi paralel denetler, kareleri tek görselde birleştirir: kontrol_toplu.sh N -> cikti/k2.jpg
cd "$(dirname "$0")"; L=$(grep ^OK cikti/kuyruk.log | tail -$1 | awk '{print $2}')
echo $L | xargs -n1 -P3 sh -c './kontrol.sh $0 2>&1 | grep LUFS'
python3 - $L <<'P'
import sys
from PIL import Image
I=[Image.open(f'cikti/{c}/kontrol.jpg') for c in sys.argv[1:]]
I=[i.resize((1300,int(1300*i.height/i.width))) for i in I];o=Image.new('RGB',(1300,sum(i.height for i in I)));y=0
for i in I: o.paste(i,(0,y));y+=i.height
o.save('cikti/k2.jpg')
P
