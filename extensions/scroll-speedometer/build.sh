#!/bin/bash
# Makes public/downloads/ScrollSpeedometer.zip from this folder.
set -euo pipefail
cd "$(dirname "$0")"
out="$(cd ../../public/downloads && pwd)/ScrollSpeedometer.zip"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/Scroll Speedometer/icons"
cp manifest.json hud.js content.js background.js "$tmp/Scroll Speedometer/"
cp icons/*.png "$tmp/Scroll Speedometer/icons/"
rm -f "$out"
(cd "$tmp" && zip -qrX "$out" "Scroll Speedometer")
echo "Made $out"
