#!/usr/bin/env bash
# Runs the built app in an iPhone simulator and reads the screen: tests/native/ios.sh path/to/App.app
set -euo pipefail
app=$1; id=com.charlescreativecontent.thehunt; out=tests/native/output; mkdir -p $out
phone=$(xcrun simctl list devices available -j | python3 -c "
import json, sys
print(next(d['udid'] for v in reversed(list(json.load(sys.stdin)['devices'].values())) for d in v if d['name'].startswith('iPhone')))")
xcrun simctl boot "$phone" || true
xcrun simctl bootstatus "$phone" -b
xcrun simctl install "$phone" "$app"

swiftc -O tests/native/read-screen.swift -o "$out/read-screen"
echo "reader built after $SECONDS s"

# Opens the app and waits until the screen shows the given text. The quick reader goes first, because the
# accurate one can take minutes on a build machine. Each read has a time limit.
expect() {
  xcrun simctl terminate "$phone" $id 2>/dev/null || true
  xcrun simctl launch "$phone" $id
  for level in fast fast fast accurate fast accurate; do
    sleep 5
    xcrun simctl io "$phone" screenshot "$out/ios-$1.png" >/dev/null 2>&1
    perl -e 'alarm 240; exec @ARGV' "$out/read-screen" "$out/ios-$1.png" $level > "$out/text" 2>/dev/null || true
    echo "$1: $level read after $SECONDS s: $(tr '\n' '|' < "$out/text")"
    if grep -qiE "$2" "$out/text"; then echo "ok   $1 shows: $2"; return; fi
  done
  echo "FAIL $1 never showed: $2"; exit 1
}
expect title "Start the hunt"
# A save placed in native storage must be found, which proves the app reads it.
xcrun simctl terminate "$phone" $id
xcrun simctl spawn "$phone" defaults write $id CapacitorStorage.thehunt.run -string "$(python3 -c "import json; print(json.dumps(json.load(open('tests/fixtures/save-v2.json'))['act1']))")"
expect continue "Continue"
