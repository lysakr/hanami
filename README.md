# HANAMI — 3D Japanese Living QR World

Interactive First-Person 3D Japanese sakura shrine & living QR code generator built with **Three.js** and **Vite**.

## Features
- **Pure-JS ISO/IEC 18004 QR Encoder** (`src/qr/qrCore.js`) — Byte mode, ECC M, Ver 1–10 with live URL updates.
- **4 Pure-Nature Living QR Altars:** Sakura Tree, Momiji Maple, Koi & Lotus Pond, and Swaying Bamboo Zen.
- **3 Beveled 3D Module Styles:** Batu (`stone`), Bulat (`dot`), and 5-Petal Sakura (`petal`), plus 1024×1024 Washi-paper PNG export with red *hanko* seal.
- **Dynamic Atmosphere:** Siang / Senja / Malam lighting, Spring / Summer / Autumn foliage, fireflies, falling sakura petals, and Web Audio synth SFX.
- **Mobile Ready:** Auto performance scaling, dual-thumb multi-touch smooth analog virtual joystick, and safe-area portrait HUD.

## Local Development
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push this repository to GitHub on the `main` branch.
2. Go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Every push to `main` automatically builds and deploys via `.github/workflows/deploy.yml`.

## Custom Background Music
Drop your audio file (e.g. `bgm.mp3`) into `public/audio/` and load it via `new Audio('./audio/bgm.mp3')` inside `src/audio/soundFX.js`.
