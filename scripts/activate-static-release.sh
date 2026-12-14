#!/usr/bin/env bash

set -Eeuo pipefail

release="${1:?Missing release name}"
expected_sha="${2:?Missing archive checksum}"
releases_root="/srv/exotic/releases/zeechat"
archive="/tmp/zee-chat-${release}.tar.gz"
release_path="${releases_root}/${release}"

case "$release" in
  react-[0-9a-f][0-9a-f]*) ;;
  *) echo "Invalid release name." >&2; exit 1 ;;
esac

case "$expected_sha" in
  [0-9a-f][0-9a-f]*) ;;
  *) echo "Invalid SHA-256 checksum." >&2; exit 1 ;;
esac

test -f "$archive"
actual_sha="$(sha256sum "$archive" | awk '{print $1}')"
test "$actual_sha" = "$expected_sha"

test -d "$releases_root"
test ! -e "$release_path"

install -d -m 0755 "$release_path"
tar -xzf "$archive" -C "$release_path"
find "$release_path" -type f -name '._*' -delete
test -f "$release_path/index.html"
grep -Eq '/assets/index-[^"]+\.js' "$release_path/index.html"

cd "$releases_root"
ln -s "$release" current.next
mv -Tf current.next current
test "$(readlink current)" = "$release"
test "$(readlink -f current)" = "$release_path"

rm -f "$archive"
