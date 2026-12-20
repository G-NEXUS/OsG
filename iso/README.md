# G-Nexus bootable ISO

This directory turns G-Nexus into a Debian-based live/installable desktop image.

## What it provides

- Boots from a USB flash drive on 64-bit x86 computers.
- Starts a lightweight X11/Openbox session automatically.
- Launches G-Nexus full-screen in Chromium as the desktop shell.
- Keeps the existing offline localStorage filesystem, notes, themes, wallpapers, and window manager.
- Includes Calamares when available in the selected Debian repositories so the live desktop can be installed to disk.

This is a Linux distribution that uses G-Nexus as its graphical shell. G-Nexus itself remains a browser desktop; it is not a kernel or hardware driver layer.

## Build on Debian or Ubuntu

Install the host tools:

```bash
sudo apt update
sudo apt install live-build rsync xorriso squashfs-tools
```

Build the image from the repository root:

```bash
sudo ./iso/build-iso.sh
```

The output is:

The output is architecture-specific, for example:

```text
iso/work/gnexus-live-amd64.iso
iso/work/gnexus-live-arm64.iso
```

The builder defaults to the host architecture. To select explicitly:

```bash
sudo TARGET_ARCH=amd64 ./iso/build-iso.sh
```

Build `amd64` on an x86_64 builder for ordinary Intel/AMD PCs, or build `arm64` on an ARM64 builder for ARM hardware. Cross-architecture builds require additional emulation tooling.

The first build downloads Debian packages and can take a while. Rebuilding requires root because `live-build` creates and mounts image build directories.

The bundled builder disables live-build's legacy security-suite injection and pins the kernel package because some Ubuntu-packaged live-build versions still generate the retired `bookworm/updates` path and try to fetch a removed top-level `Contents-ARCH.gz` index. For a public release, build with a current live-build version and re-enable Debian security updates before distributing the image.

## Test without writing a USB

If QEMU is installed:

```bash
qemu-system-x86_64 \
  -enable-kvm \
  -m 2048 \
  -cdrom iso/work/gnexus-live-amd64.iso
```

For a real USB, write the image carefully because this erases the target device:

```bash
sudo dd if=iso/work/gnexus-live-amd64.iso of=/dev/sdX bs=16M status=progress conv=fsync
```

Replace `/dev/sdX` with the USB device, not a partition such as `/dev/sdX1`.

## Current limitations

- The ISO target is amd64/x86_64 only.
- Ashley’s Gemini server is not started inside the live image. The desktop and its offline features work without it; AI requires a separately configured server and API key.
- Browser localStorage is still browser-profile storage. Use G-Nexus Storage & Backup to export data before changing machines.
- Hardware support comes from Debian/Linux, not from the G-Nexus JavaScript layer.
- Secure Boot signing, Wi-Fi firmware policy, branding, and an offline installer configuration should be finalized before a public release.

## Next release steps

1. Pin Debian snapshot/package versions for reproducible builds.
2. Add a signed repository or prebuilt package for Ashley’s optional AI service.
3. Add automated QEMU smoke tests for boot, Chromium launch, keyboard input, and installer availability.
4. Add a custom Plymouth boot theme and first-run setup screen.
5. Test graphics, Wi-Fi, suspend, audio, and installation on real hardware.
