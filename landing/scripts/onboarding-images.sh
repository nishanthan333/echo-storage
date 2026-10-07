#!/usr/bin/env bash
# Portrait (640x1000) and thumbnail (360px wide) WebP crops of the landing photos, for the mobile onboarding.
# Needs macOS sips and cwebp (brew install webp). Run from landing/: bash scripts/onboarding-images.sh
set -euo pipefail
out=images/onboarding
tmp=$(mktemp -d)
mkdir -p "$out"
for pair in apparel:textile-factory tea:tea-plantation bank:colombo-clock-tower hotel:galle-fort arch:architectural-drawing public:palm-leaf-manuscripts; do
  id=${pair%%:*}
  src=images/${pair#*:}.jpg
  sips --resampleHeight 1000 "$src" --out "$tmp/$id.jpg" >/dev/null
  sips --cropToHeightWidth 1000 640 "$tmp/$id.jpg" >/dev/null
  cwebp -quiet -q 72 "$tmp/$id.jpg" -o "$out/$id.webp"
  cwebp -quiet -q 65 -resize 360 0 "$tmp/$id.jpg" -o "$out/$id-thumb.webp"
done
rm -rf "$tmp"
ls -l "$out"
