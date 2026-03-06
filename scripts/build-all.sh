#!/bin/bash
# NidhiBook Build Automation Script

echo "--- [1/4] Cleaning previous builds ---"
rm -rf dist dist-electron release

echo "--- [2/4] Building Electron Main & Renderer ---"
npm run build

echo "--- [3/4] Preparing Prisma for Production ---"
# We ensure the schema is copied and client is generated
npx prisma generate
# Create a fresh DB template for production
echo "Creating seed.db template..."
mv .env backup-env.txt 2>/dev/null || true
rm -f prisma/seed.db
export DATABASE_URL="file:./seed.db"
npx prisma db push --accept-data-loss
mv backup-env.txt .env 2>/dev/null || true

mkdir -p dist-electron
cp -r generated dist-electron/

echo "--- [4/4] Generating Installers ---"
# Detect OS and build accordingly, or build all if specified
if [[ "$OSTYPE" == "darwin"* ]]; then
  echo "Building macOS DMG..."
  npm run package:mac
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
  echo "Building Windows EXE..."
  npm run package:win
else
  echo "OS not specifically matched, attempting generic build..."
  npm run package:linux
fi

echo "--- [5/4] Syncing Installers to Web Portal ---"
mkdir -p web-portal/public/installers
if [ -f release/NidhiBook-1.0.0.dmg ]; then
  cp release/NidhiBook-1.0.0.dmg web-portal/public/installers/
fi
if [ -f release/NidhiBook-1.0.0.exe ]; then
  cp release/NidhiBook-1.0.0.exe web-portal/public/installers/
fi

echo "--- BUILD COMPLETE ---"
echo "Installers are ready in 'release/' and synced to 'web-portal/public/installers/'."
