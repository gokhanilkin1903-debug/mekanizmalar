#!/bin/bash
# $1 = ad, $2 = kaynak
o=motor/asmr/cikti/panel/v; [ -s $o/$1.mp4 ] && [ -s $o/$1.jpg ] && exit 0
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $2)
ffmpeg -v error -y -i $2 -vf scale=360:-2 -c:v libx264 -preset veryfast -threads 1 -crf 27 -pix_fmt yuv420p -c:a aac -b:a 80k -ac 2 -movflags +faststart $o/$1.tmp.mp4 && mv $o/$1.tmp.mp4 $o/$1.mp4
ffmpeg -v error -y -ss $(python3 -c "print($d*0.72)") -i $2 -frames:v 1 -vf scale=360:-2 -q:v 5 $o/$1.jpg
