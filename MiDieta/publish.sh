#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
B=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
cert=$("$B/apksigner" verify --print-certs MiDieta.apk | awk '/Signer #1 certificate SHA-256 digest:/ {print $NF}')
test "$cert" = 177a81b245c77d10dc5807eea1567a70c56941053789703b062a4921768ee2da
code=$("$B/aapt" dump badging MiDieta.apk | sed -n "s/^package: name='es.franoo.midieta' versionCode='\([0-9]*\)'.*/\1/p")
test "$code" -gt 0
printf '{"code":%s,"sha256":"%s"}\n' "$code" "$(sha256sum MiDieta.apk | cut -d' ' -f1)" > version.json
repo=FranOO1/misApps
tag=midieta-stable
if gh release view "$tag" -R "$repo" >/dev/null 2>&1; then
    old=$(gh release download "$tag" -R "$repo" -p version.json -O - | python3 -c 'import json,sys; print(json.load(sys.stdin)["code"])')
    test "$code" -gt "$old" || exit 0
    gh release upload "$tag" -R "$repo" MiDieta.apk --clobber
    gh release upload "$tag" -R "$repo" version.json --clobber
else
    gh release create "$tag" -R "$repo" --target "$(git rev-parse HEAD)" --title 'Mi Dieta · Android' --notes 'Canal de actualizaciones de Mi Dieta. Instala MiDieta.apk sin desinstalar la versión anterior.' --latest=false MiDieta.apk version.json
fi
