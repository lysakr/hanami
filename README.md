<p align="center">
<img src="./assets/hanami-banner.gif" alt="HANAMI — 3D Japanese Shrine & Living QR World" width="100%" />
</p>

<p align="center">
<a href="https://lysakr.github.io/hanami/">
<img src="https://img.shields.io/badge/LIVE_DEMO-Open_HANAMI-d93829?style=for-the-badge" alt="Live Demo" />
</a>
<img src="https://img.shields.io/badge/Three.js-0.170-121017?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
<img src="https://img.shields.io/badge/Vite-6-121017?style=for-the-badge&logo=vite&logoColor=d4af6a" alt="Vite" />
<img src="https://img.shields.io/badge/QR_Core-Pure_JS_ISO_18004-121017?style=for-the-badge" alt="Pure JS QR" />
</p>

<p align="center">
<strong>Explore a procedural 3D Japanese sakura shrine and turn any URL or text into living, scannable nature-themed QR codes — directly in the browser with zero external 3D asset files.</strong>
</p>

## Live Experience

[**https://lysakr.github.io/hanami/**](https://www.google.com/search?q=https%3A%2F%2Flysakr.github.io%2Fhanami%2F)

## Preview

| Living QR 3D ? Scan Morph | Torii Gate & Bamboo Zen |
| :---: | :---: |
| <img src="./assets/preview-torii.gif" alt="HANAMI Living QR 3D Morph" width="100%" /> | <img src="./assets/preview-bamboo.gif" alt="HANAMI Bamboo Zen Courtyard" width="100%" /> |

## Four Living Nature QR Altars

Every altar in HANAMI is built procedurally in Three.js with real-time **3D ↔ QR morphing**, golden finder inlays, and switchable 3D beveled ceramic module shapes (**Batu**, **Bulat**, and **5-Petal Kelopak**):

| Altar | Japanese | Environment & Interactive Details | 
| ----- | ----- | ----- | 
| **Sakura Tree** | `桜の木` | Curved tapered cherry trunk, layered alpha-cutout blossom canopy, drifting petals | 
| **Momiji Maple** | `紅葉の木` | Autumn crimson maple foliage, warm golden-hour contrast, interactive wind gust | 
| **Koi & Lotus** | `錦鯉の池` | Recessed river-pebble pond, animated caustics, bobbing lily pads, blooming lotuses, 10 articulated Koi fish | 
| **Bamboo Zen** | `竹林の庭` | 26 swaying segmented Arashiyama bamboo culms, *tsukubai* stone basin, *shishi-odoshi* water spout | 

## Highlights

* **Pure-JS ISO/IEC 18004 QR Encoder** — Zero external QR APIs. Encodes Byte mode (ECC Level M, Versions 1–10) instantaneously on-device (`src/qr/qrCore.js`).

* **1024×1024 Washi-Paper PNG Export** — Downloads high-resolution scannable QR art on textured Japanese *washi* paper with a vermilion *hanko* (`花`) seal matching your chosen module shape (`stone`, `dot`, or 5-petal `petal`).

* **Dynamic Atmosphere & Seasons** — Switch between **Siang / Senja / Malam** sky-dome shaders (with glowing *hotaru* fireflies and warm *chochin* paper lanterns at dusk/night) and **Spring / Summer / Autumn** foliage palettes.

* **100% Procedural PBR & Audio** — All textures (vermilion lacquer, *shoji* screens, granite *tōrō* lanterns, bamboo culms, pond pebbles, alpha-cutout foliage) and pentatonic Web Audio SFX are synthesized in code.

* **Mobile-First Optimization** — Automatically detects touch devices (`IS_MOBILE`), scales pixel ratio/shadows/foliage density for smooth FPS, enables a **dual-thumb multi-touch analog virtual joystick**, and adapts the HUD with safe-area padding.

## Controls

| Action | Desktop | Mobile / Touch | 
| ----- | ----- | ----- | 
| **Move** | `W` `A` `S` `D` / Arrow Keys | Bottom-left Analog Virtual Joystick | 
| **Look Around** | Click & Drag (or `FPS` Pointer Lock) | Right-thumb Drag Anywhere | 
| **Inspect & Scan QR** | Press `E` near an altar | Tap floating Altar Prompt | 
| **Fast Travel Map** | Press `M` or click Minimap | Tap Top-Right Minimap | 
| **World Interaction** | Click Suzu Bell, Stone Lanterns, Trees, or Pond | Tap directly on interactive props | 

## Project Structure

```
hanami/
├── .github/workflows/
│   └── deploy.yml          # Auto-build & deploy to GitHub Pages on push to main
├── assets/
│   └── hanami-banner.gif   # Animated looping Japanese sakura shrine banner
├── public/
│   ├── favicon.svg         # Vermilion hanko (花) favicon
│   └── audio/              # Drop your custom BGM track here
├── src/
│   ├── audio/
│   │   └── soundFX.js      # Pentatonic Web Audio synth SFX
│   ├── config/
│   │   └── zones.js        # Altars, seasons, lighting presets & module styles
│   ├── graphics/
│   │   └── textures.js     # Procedural PBR & alpha-cutout botanical textures
│   ├── qr/
│   │   ├── qrCore.js       # Pure-JS ISO/IEC 18004 QR encoder
│   │   └── pngExporter.js  # 1024×1024 Washi-paper PNG generator
│   ├── styles/
│   │   └── main.css        # Frosted Washi HUD, modal & mobile portrait styles
│   └── main.js             # Three.js scene, shrine architecture, controls & loop
├── index.html
├── package.json
└── vite.config.js


```

## Local Development

```
git clone https://github.com/lysakr/hanami.git
cd hanami
npm install
npm run dev


```

Build for production:

```
npm run build
npm run preview


```

### Adding Custom Background Music

Drop an `.mp3` / `.ogg` track into `public/audio/` (for example `public/audio/bgm.mp3`) and wire it to `new Audio('./audio/bgm.mp3')` inside `src/audio/soundFX.js` — the top toolbar's `Mute` toggle is already ready for it.

<p align="center">
Crafted with Three.js, Vite, and procedural shaders by <a href="https://github.com/lysakr">@lysakr</a>
</p>