#!/bin/bash

set -e

cd "$(dirname "$0")"

APP="/Applications/אוצריא.app"

EXE=$(/usr/libexec/PlistBuddy \
  -c "Print CFBundleExecutable" \
  "$APP/Contents/Info.plist")

echo "Building plugin..."

npx vite build
cp manifest.json dist/

echo "Packaging plugin..."

"$APP/Contents/MacOS/$EXE" pack-plugin "$PWD/dist"

VERSION=$(node -p "require('./manifest.json').version")
ID=$(node -p "require('./manifest.json').id")

echo "Installing plugin..."

open "$PWD/$ID-$VERSION.otzplugin"