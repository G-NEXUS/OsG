# G-Nexus

G-Nexus is a portable browser-based desktop environment with a Windows-inspired shell, draggable windows, File Explorer, Notepad, Settings, themes, wallpapers, local virtual files, backup/import, and an optional Ashley AI assistant.

It now includes a Debian live-image definition so the project can be booted as a real Linux desktop shell instead of only opening as a local HTML file.

## Run the portable desktop

Open `index.html` directly in a modern browser, or run the development server:

```bash
npm install --legacy-peer-deps
npm run dev
```

The portable desktop works offline. The optional Ashley AI service requires `GEMINI_API_KEY` and a running Node server.

## Build a bootable ISO

See [`iso/README.md`](iso/README.md) for host requirements, build instructions, QEMU testing, and USB-writing guidance.

```bash
sudo ./iso/build-iso.sh
```

The resulting image is a Debian-based live system that starts G-Nexus automatically in Chromium kiosk mode. It is intended as the first installable OS milestone: Linux provides the kernel, drivers, boot process, and installer, while G-Nexus provides the user-facing desktop shell.

## Project layout

- `index.html`, `css/`, `js/`, `apps/`, `assets/`: offline G-Nexus desktop shell
- `server.ts`: optional Ashley AI backend
- `src/`: current Vite/React scaffold retained for future migration
- `iso/`: live ISO build script and documentation

## Important security note

Do not expose the Ashley API endpoint publicly without authentication and rate limiting. It forwards requests to a paid/quotas-based AI service.
