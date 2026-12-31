#!/bin/bash
# LINE用のPNGとA4印刷用のPDFを作る（ネット接続が必要：フォントを読みこむため）
cd "$(dirname "$0")" && D=$(pwd -W 2>/dev/null || pwd)
C="/c/Program Files/Google/Chrome/Application/chrome.exe"
"$C" --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=8000 --window-size=1080,1527 --hide-scrollbars --screenshot="$D/2027-01-calendar.png" "file:///$D/index.html" 2>/dev/null
"$C" --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=8000 --no-pdf-header-footer --print-to-pdf="$D/2027-01-calendar-A4.pdf" "file:///$D/index.html" 2>/dev/null
