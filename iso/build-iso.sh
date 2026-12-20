#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ISO_DIR="$ROOT_DIR/iso"
BUILD_DIR="$ISO_DIR/work"
INCLUDES_DIR="$ROOT_DIR/config/includes.chroot"
TARGET_ARCH="${TARGET_ARCH:-$(dpkg --print-architecture)}"

case "$TARGET_ARCH" in
  amd64|arm64) ;;
  *)
    echo "Unsupported TARGET_ARCH=$TARGET_ARCH; use amd64 or arm64." >&2
    exit 1
    ;;
esac

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run this script as root: sudo ./iso/build-iso.sh" >&2
  exit 1
fi

for command in lb rsync; do
  command -v "$command" >/dev/null || {
    echo "Missing required command: $command" >&2
    echo "Install live-build and rsync first." >&2
    exit 1
  }
done

rm -rf "$BUILD_DIR" "$ROOT_DIR/config"
mkdir -p "$BUILD_DIR" "$INCLUDES_DIR/opt/gnexus"

# Copy only the application into the image. Build artifacts and Git metadata stay out.
rsync -a --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude 'iso/work' \
  --exclude 'chroot' \
  --exclude 'cache' \
  --exclude 'binary' \
  --exclude 'bootstrap' \
  --exclude 'source' \
  --exclude '.build' \
  --exclude 'config' \
  "$ROOT_DIR/" "$INCLUDES_DIR/opt/gnexus/"

mkdir -p "$ROOT_DIR/config/package-lists" \
  "$ROOT_DIR/config/includes.chroot/etc/lightdm" \
  "$ROOT_DIR/config/includes.chroot/etc/xdg/openbox" \
  "$ROOT_DIR/config/includes.chroot/etc/skel/Desktop" \
  "$ROOT_DIR/config/hooks/live"

cat > "$ROOT_DIR/config/package-lists/gnexus.list.chroot" <<'EOF'
# Bootable G-Nexus desktop runtime
auditd
bash-completion
chromium
calamares
dbus-daemon
dbus-user-session
dbus-x11
grub-efi-arm64-bin
linux-image-arm64
fonts-dejavu
fonts-liberation
live-config
live-boot
lightdm
network-manager
openbox
pcmanfm
policykit-1
sudo
x11-xserver-utils
xorg
EOF

cat > "$ROOT_DIR/config/includes.chroot/etc/lightdm/lightdm.conf" <<'EOF'
[Seat:*]
autologin-user=gnexus
autologin-user-timeout=0
user-session=openbox
EOF

cat > "$ROOT_DIR/config/includes.chroot/etc/xdg/openbox/autostart" <<'EOF'
# G-Nexus starts as the shell for the live session.
xset s off
xset -dpms
xset s noblank

# Give X a moment to finish loading before Chromium claims the screen.
(sleep 2; chromium --kiosk --no-first-run --disable-session-crashed-bubble --disable-infobars --app=file:///opt/gnexus/index.html) &
EOF

cat > "$ROOT_DIR/config/includes.chroot/etc/skel/Desktop/install-gnexus.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=Install G-Nexus
Comment=Install G-Nexus to this computer
Exec=calamares
Icon=system-software-install
Terminal=false
Categories=System;
EOF

cat > "$ROOT_DIR/config/hooks/live/010-gnexus-user.chroot" <<'EOF'
#!/bin/sh
set -eu

if ! id gnexus >/dev/null 2>&1; then
  useradd --create-home --shell /bin/bash --groups audio,video,plugdev,netdev gnexus
fi

install -d -o gnexus -g gnexus /home/gnexus/Desktop
cp /etc/skel/Desktop/install-gnexus.desktop /home/gnexus/Desktop/install-gnexus.desktop
chown gnexus:gnexus /home/gnexus/Desktop/install-gnexus.desktop
chmod +x /home/gnexus/Desktop/install-gnexus.desktop

# Make the graphical session start automatically on a normal installed system too.
systemctl enable lightdm.service || true
EOF
chmod +x "$ROOT_DIR/config/hooks/live/010-gnexus-user.chroot"

cd "$ROOT_DIR"
lb config \
  --distribution bookworm \
  --architectures "$TARGET_ARCH" \
  --binary-images iso-hybrid \
  --bootloader grub \
  --archive-areas "main contrib non-free non-free-firmware" \
  --security false \
  --firmware-chroot false \
  --firmware-binary false \
  --debian-installer false \
  --bootappend-live "boot=live components quiet splash username=gnexus hostname=gnexus" \
  --iso-application "G-Nexus" \
  --iso-publisher "G-Nexus Project" \
  --iso-volume "GNEXUS_LIVE" \
  --linux-flavours "$TARGET_ARCH" \
  --linux-packages "none"

lb build
mkdir -p "$BUILD_DIR"
if [[ -f "$ROOT_DIR/live-image-$TARGET_ARCH.hybrid.iso" ]]; then
  mv "$ROOT_DIR/live-image-$TARGET_ARCH.hybrid.iso" "$BUILD_DIR/gnexus-live-$TARGET_ARCH.iso"
fi

echo "ISO created at: $BUILD_DIR/gnexus-live-$TARGET_ARCH.iso"
