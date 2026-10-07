#!/usr/bin/env bash
# Portrait (640x1000) and thumbnail (360px wide) WebP crops of the landing photos, for the mobile onboarding.
# Needs macOS sips and cwebp (brew install webp). Run from landing/: bash scripts/onboarding-images.sh
set -euo pipefail
out=images/onboarding
tmp=$(mktemp -d)
mkdir -p "$out"

# crop NAME SOURCE: scale SOURCE to cover 640x1000, centre-crop, write NAME.webp and NAME-thumb.webp
crop() {
  local name=$1 src=images/$2.jpg
  local w h
  w=$(sips -g pixelWidth "$src" | awk '/pixelWidth/ {print $2}')
  h=$(sips -g pixelHeight "$src" | awk '/pixelHeight/ {print $2}')
  # Wider than 640:1000 → fit the height; narrower → fit the width
  if [ $((w * 1000)) -gt $((h * 640)) ]; then
    sips --resampleHeight 1000 "$src" --out "$tmp/$name.jpg" >/dev/null
  else
    sips --resampleWidth 640 "$src" --out "$tmp/$name.jpg" >/dev/null
  fi
  sips --cropToHeightWidth 1000 640 "$tmp/$name.jpg" >/dev/null
  cwebp -quiet -q 72 "$tmp/$name.jpg" -o "$out/$name.webp"
  cwebp -quiet -q 65 -resize 360 0 "$tmp/$name.jpg" -o "$out/$name-thumb.webp"
}

# Each domain's main photo (picker tile, scenes 1–2 and the tailored landing page)
for pair in apparel:textile-factory tea:tea-plantation bank:colombo-clock-tower hotel:galle-fort arch:architectural-drawing public:palm-leaf-manuscripts; do
  crop "${pair%%:*}" "${pair#*:}"
done

# Scene backdrops and record-card pictures, named after their source photo
for src in tea-factory ceylon-tea-tin tea-misty-hills fabric-sampler team-prototype industrial colombo-skyline team-contract \
  archive-drawers galle-ramparts galle-lighthouse team-magazines team-blueprint construction-site peradeniya old-books \
  conservator-gloves palm-leaf-atthakatha; do
  crop "$src" "$src"
done

rm -rf "$tmp"
ls -l "$out"
