#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
B=${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
cert=$("$B/apksigner" verify --print-certs MiDieta.apk | awk '/Signer #1 certificate SHA-256 digest:/ {print $NF}')
test "$cert" = 177a81b245c77d10dc5807eea1567a70c56941053789703b062a4921768ee2da
code=$("$B/aapt" dump badging MiDieta.apk | sed -n "s/^package: name='es.franoo.midieta' versionCode='\([0-9]*\)'.*/\1/p")
test "$code" -gt 0
printf '{"code":%s,"sha256":"%s"}\n' "$code" "$(sha256sum MiDieta.apk | cut -d' ' -f1)" > version.json
# Publish both files in one commit on an isolated branch.
branch=midieta-stable
parents=()
remote=$(git ls-remote origin "refs/heads/$branch")
if [ -n "$remote" ]; then
    git fetch --no-tags origin "refs/heads/$branch"
    previous=$(git rev-parse FETCH_HEAD)
    old=$(git show "$previous:version.json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["code"])')
    test "$code" -gt "$old" || exit 0
    parents=(-p "$previous")
fi
apk=$(git hash-object -w MiDieta.apk)
meta=$(git hash-object -w version.json)
tree=$(printf '100644 blob %s\tMiDieta.apk\n100644 blob %s\tversion.json\n' "$apk" "$meta" | git mktree)
revision=$(git -c user.name=MiDieta -c user.email=github-actions[bot]@users.noreply.github.com commit-tree "$tree" "${parents[@]}" -m "Mi Dieta $code · $(git rev-parse HEAD)")
git push origin "$revision:refs/heads/$branch"
