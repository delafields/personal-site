#!/bin/bash
# Builds "Pregnant Cursor.app" in the build folder.
#
#   bash build.sh            Test build for this Mac.
#   bash build.sh release    Signed and notarized zip for the site.
#
# A release needs:
#   SIGN_ID         for example "Developer ID Application: Your Name (TEAMID)"
#   NOTARY_PROFILE  a profile from: xcrun notarytool store-credentials
set -euo pipefail
cd "$(dirname "$0")"

MODE="${1:-test}"
OUT="build"
APP="$OUT/Pregnant Cursor.app"
BIN="$APP/Contents/MacOS/PregnantCursor"

if ! xcrun --find swiftc >/dev/null 2>&1; then
  echo "Install the Apple developer tools first: xcode-select --install"
  exit 1
fi
if [ "$MODE" = "release" ]; then
  : "${SIGN_ID:?Set SIGN_ID first. See the top of this file.}"
  : "${NOTARY_PROFILE:?Set NOTARY_PROFILE first. See the top of this file.}"
fi

rm -rf "$OUT"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" "$OUT/AppIcon.iconset"

for ARCH in arm64 x86_64; do
  xcrun swiftc -O -swift-version 5 -parse-as-library -target "$ARCH-apple-macos13.0" \
    PregnantCursor.swift -o "$OUT/PregnantCursor-$ARCH"
done
lipo -create "$OUT/PregnantCursor-arm64" "$OUT/PregnantCursor-x86_64" -output "$BIN"

for SIZE in 16 32 128 256 512; do
  sips -z $SIZE $SIZE Resources/icon.png --out "$OUT/AppIcon.iconset/icon_${SIZE}x${SIZE}.png" >/dev/null
  sips -z $((SIZE * 2)) $((SIZE * 2)) Resources/icon.png --out "$OUT/AppIcon.iconset/icon_${SIZE}x${SIZE}@2x.png" >/dev/null
done
iconutil -c icns "$OUT/AppIcon.iconset" -o "$APP/Contents/Resources/AppIcon.icns"

cp Info.plist "$APP/Contents/Info.plist"
cp Resources/frames.png "$APP/Contents/Resources/frames.png"

if [ "$MODE" = "release" ]; then
  codesign --force --options runtime --timestamp --sign "$SIGN_ID" "$APP"
  ditto -c -k --keepParent "$APP" "$OUT/PregnantCursor.zip"
  xcrun notarytool submit "$OUT/PregnantCursor.zip" --keychain-profile "$NOTARY_PROFILE" --wait
  xcrun stapler staple "$APP"
  rm "$OUT/PregnantCursor.zip"
  ditto -c -k --keepParent "$APP" "$OUT/PregnantCursor.zip"
  echo "Done: $OUT/PregnantCursor.zip"
else
  codesign --force --sign - "$APP"
  echo "Done: $APP"
fi
