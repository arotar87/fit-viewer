#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_NAME="FIT Viewer"
APP_PATH="$HOME/Applications/$APP_NAME.app"
CONTENTS="$APP_PATH/Contents"
MACOS="$CONTENTS/MacOS"
RESOURCES="$CONTENTS/Resources"

echo "Installing $APP_NAME to ~/Applications..."

# Create bundle structure
mkdir -p "$MACOS" "$RESOURCES"

# Write launcher script
cat > "$MACOS/$APP_NAME" << 'EOF'
#!/bin/bash
PROJECT="$HOME/Phyton_scripts/fit-viewer"
PORT=5173

# Check if already running
if lsof -ti:$PORT > /dev/null 2>&1; then
    open "http://localhost:$PORT"
    exit 0
fi

# Resolve node/npm path
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

cd "$PROJECT"

# Start dev server in background, redirect output to log
nohup npm run dev > /tmp/fit-viewer.log 2>&1 &
SERVER_PID=$!

# Wait for server to be ready (max 15 seconds)
for i in $(seq 1 15); do
    sleep 1
    if lsof -ti:$PORT > /dev/null 2>&1; then
        break
    fi
done

open "http://localhost:$PORT"
EOF

chmod +x "$MACOS/$APP_NAME"

# Write Info.plist
cat > "$CONTENTS/Info.plist" << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleExecutable</key>
    <string>FIT Viewer</string>
    <key>CFBundleIconFile</key>
    <string>AppIcon</string>
    <key>CFBundleIdentifier</key>
    <string>com.alexrotar.fit-viewer</string>
    <key>CFBundleName</key>
    <string>FIT Viewer</string>
    <key>CFBundleDisplayName</key>
    <string>FIT Viewer</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSMinimumSystemVersion</key>
    <string>11.0</string>
    <key>NSHighResolutionCapable</key>
    <true/>
    <key>LSUIElement</key>
    <false/>
</dict>
</plist>
EOF

# Copy icon if it exists
if [ -f "$SCRIPT_DIR/AppIcon.icns" ]; then
    cp "$SCRIPT_DIR/AppIcon.icns" "$RESOURCES/AppIcon.icns"
    echo "Icon installed."
fi

# Touch to register with Launchpad
touch "$APP_PATH"

# Force Launchpad to rescan
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP_PATH"

echo "✓ FIT Viewer installed at $APP_PATH"
echo "✓ It should appear in Launchpad shortly. You can also open it with: open \"$APP_PATH\""
