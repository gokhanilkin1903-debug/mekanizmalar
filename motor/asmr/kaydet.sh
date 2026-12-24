#!/bin/bash
# biten videoları depoya gönderir: kaydet.sh "<ileti>"
cd "$(dirname "$0")/../.."; git add motor/asmr yayin videolar/asmr; git diff --cached --quiet && exit 0
git -c user.name="Gokhan Ilkin" -c user.email="gokhan.ilkin1903@gmail.com" commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01EjiXPp6H3PLB9V6gVCaLMZ" && git push -q -u origin "$(git branch --show-current)" 2>&1 | tail -2; git status -sb | head -2
