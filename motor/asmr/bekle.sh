#!/bin/bash
# $1 klip daha bitene (ya da kuyruk durana) kadar bekler
cd "$(dirname "$0")"; n0=$(grep -c '^OK' cikti/kuyruk.log); while [ $(grep -c '^OK' cikti/kuyruk.log) -lt $((n0+$1)) ] && pgrep -f kuyruk3.sh >/dev/null; do sleep 10; done; tail -$((2*$1)) cikti/kuyruk.log; date
