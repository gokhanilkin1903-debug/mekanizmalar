#!/bin/bash
# Bir bölümün TR/EN seslendirmesini üretir ve taşan satırları raporlar. Kullanım: ./seslendir.sh 33
cd "$(dirname "$0")"; E=$1
python3 scripts5.py $E || exit 1
for L in tr en; do python3 gen.py JBFqnCBsd6RMkjVDRZzb ep${E}_$L ep${E}_$L.json $L > log${E}_$L.txt 2>&1 || { echo "HATA $L"; tail -3 log${E}_$L.txt; exit 1; }; done
python3 - "$E" <<'PY'
import json, sys
from scripts4 import SLOTS
E = sys.argv[1]
for L in ('tr', 'en'):
    for p in json.load(open(f'ep{E}_{L}/plan.json')):
        i = p['i']; nxt = SLOTS[i + 1][0] if i + 1 < len(SLOTS) else 46.0
        if p['start'] + p['final'] > nxt - 0.05: print('TAŞMA', L, 'satır', i + 1, round(p['start'] + p['final'], 2), '>', nxt)
print('kontrol bitti')
PY
