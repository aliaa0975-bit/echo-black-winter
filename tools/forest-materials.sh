#!/bin/bash
# Pack Poly Haven JPG sources, already verified against the files API manifest.
# Usage bash tools/forest-materials.sh /path/to/verified-sources
set -euo pipefail
base="${1:?Path to Poly Haven JPG sources}"
out="dist/dawn/materials"
mkdir -p "$out"/{large,low}
for key in brown_mud_leaves_01 forest_leaves_04 muddy_tracks; do
  src="$base/$key"
  if [[ $key != muddy_tracks ]]; then
    convert "$src-Diffuse-4k.jpg" -strip -quality 84 "$out/large/$key.webp"
    convert "$src-Diffuse-4k.jpg" -resize 2048x2048 -strip -quality 85 "$out/$key.webp"
    convert "$src-Diffuse-4k.jpg" -resize 768x768 -strip -quality 82 "$out/low/$key.webp"
    convert "$src-nor_gl-2k.jpg" -resize 1024x1024 -strip -quality 91 "$out/$key-normal.webp"
    convert "$src-nor_gl-2k.jpg" -resize 512x512 -strip -quality 82 "$out/low/$key-normal.webp"
  fi
  # Non-metal ground. Retain occlusion and roughness in RG, replace B by
  # actual scan height so the whole blend only costs one texture per layer.
  convert \( "$src-arm-1k.jpg" -channel R -separate +channel \) \
          \( "$src-arm-1k.jpg" -channel G -separate +channel \) \
          "$src-Displacement-1k.jpg" -set colorspace sRGB -combine -strip -quality 89 "$out/$key-rgb.webp"
  convert "$out/$key-rgb.webp" -resize 512x512 -strip -quality 84 "$out/low/$key-rgb.webp"
done
