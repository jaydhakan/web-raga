#!/usr/bin/env bash
# Site videos live OUTSIDE git. Raw phone files go in media-src/ (gitignored), web-ready
# files are written to public/media/ (gitignored), then uploaded to the S3 storage (RustFS).
#
#   scripts/media.sh video <raw-file> <name>          gallery clip: <=720p, with sound, + poster
#   scripts/media.sh hero  <raw-file> <name> [start]  background loop: 1080p, muted, + poster
#                                                     (start = seconds to skip, e.g. 1.2)
#   scripts/media.sh hero-mobile <src> <name> [start] phone copy of a hero loop: 720p, muted, no poster
#                                                     (720px tall; src can be the 1080p hero mp4; target <= 900 KB)
#   scripts/media.sh upload                           upload public/media/ to storage.vectanix.com/raga
#   scripts/media.sh photo <jpg>                      responsive WebP copies of a gallery photo, written next to it:
#                                                     <name>-{480,800,1200,1600}.webp (never upscaled). These are
#                                                     small, so they live in git under src/assets/; gallery.ts
#                                                     picks them up automatically.
#
# Outputs public/media/videos/<name>.mp4 and <name>.jpg. Reference them in code with
# mediaUrl('videos/<name>.mp4'). All metadata (incl. iPhone GPS location) is stripped.
set -euo pipefail

cd "$(dirname "$0")/.."
OUT=public/media/videos
mkdir -p "$OUT"

# iPhone HDR (HLG) clips decode fine as-is; we just tag the output as standard SDR bt709.
COMMON=(-map_metadata -1 -map_chapters -1 -c:v libx264 -preset slow -pix_fmt yuv420p
  -profile:v high -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart)

poster() { # first frame for hero (seamless poster->video), mid frame for gallery thumbnails
  local src=$1 name=$2 at=$3 scale=$4
  ffmpeg -v error -y -ss "$at" -i "$src" -map_metadata -1 -vf "$scale" \
    -frames:v 1 -q:v 4 "$OUT/$name.jpg"
}

case "${1:-}" in
  photo)
    src=$2 base="${2%.*}"
    srcw=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$src")
    for w in 480 800 1200 1600; do
      [ "$w" -gt "$srcw" ] && w=$srcw
      ffmpeg -v error -y -i "$src" -map_metadata -1 -vf "scale=$w:-2" -c:v libwebp -quality 78 "$base-$w.webp"
    done
    ls -la "$base"-*.webp
    exit 0
    ;;
  video)
    src=$2 name=$3
    # Short side 720px (1280x720 landscape / 720x1280 portrait), 30fps, AAC stereo.
    scale="scale='if(gt(iw,ih),-2,720)':'if(gt(iw,ih),720,-2)'"
    ffmpeg -v error -y -i "$src" -map 0:v:0 -map '0:a:0?' -vf "$scale,fps=30" \
      -crf 26 "${COMMON[@]}" -c:a aac -b:a 128k -ac 2 "$OUT/$name.mp4"
    dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
    poster "$src" "$name" "$(awk "BEGIN{print $dur/2}")" "$scale"
    ;;
  hero)
    src=$2 name=$3 start=${4:-0}
    ffmpeg -v error -y -ss "$start" -i "$src" -map 0:v:0 -an \
      -vf "scale=1920:-2,fps=30" -crf 28 "${COMMON[@]}" "$OUT/$name.mp4"
    poster "$src" "$name" "$start" "scale=1920:-2"
    ;;
  hero-mobile)
    src=$2 name=$3 start=${4:-0}
    ffmpeg -v error -y -ss "$start" -i "$src" -map 0:v:0 -an \
      -vf "scale=-2:720,fps=30" -crf 31 "${COMMON[@]}" "$OUT/$name.mp4"
    ls -lh "$OUT/$name.mp4"; exit 0
    ;;
  upload)
    # Sends new/changed files to the "raga" bucket on https://storage.vectanix.com (RustFS).
    # Credentials: ~/.config/vps-storage/admin.env (RUSTFS_ACCESS_KEY / RUSTFS_SECRET_KEY),
    # or an access key you create in the storage console, in the same file.
    creds=${S3_CREDENTIALS:-$HOME/.config/vps-storage/admin.env}
    [ -f "$creds" ] || { echo "Missing $creds (see README > Media)" >&2; exit 1; }
    set -a; . "$creds"; set +a
    export AWS_ACCESS_KEY_ID=$RUSTFS_ACCESS_KEY AWS_SECRET_ACCESS_KEY=$RUSTFS_SECRET_KEY AWS_DEFAULT_REGION=us-east-1
    aws=(aws); command -v aws >/dev/null || aws=(uvx -q --from awscli aws) # uvx: no install needed
    # No --delete: never removes files in the bucket that aren't on this laptop.
    "${aws[@]}" --endpoint-url "${S3_ENDPOINT:-https://storage.vectanix.com}" s3 sync public/media/ "s3://${S3_BUCKET:-raga}/" \
      --cache-control "public, max-age=604800"
    ;;
  *)
    sed -n 2,11p "$0"; exit 1
    ;;
esac

[ "${1}" = upload ] || ls -lh "$OUT/$name".*
