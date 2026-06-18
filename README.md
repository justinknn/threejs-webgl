# 🦕 Dino Valley — 3D Portfolio

Ein interaktives 3D-Portfolio, gebaut mit **Three.js** und **WebGL**. Erkunde einen prähistorischen Wald mit deinem eigenen Dino-Charakter und entdecke Portfolio-Inhalte an besonderen Orten.

![Three.js](https://img.shields.io/badge/Three.js-0.175-000?style=flat&logo=three.js)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat&logo=vite)
![GSAP](https://img.shields.io/badge/GSAP-3.13-88CE02?style=flat)

## ✨ Features

- **Spielbarer Dino-Charakter** — Bewege dich mit WASD durch eine prozedural generierte 3D-Welt
- **Interaktive Portfolio-Orte** — Entdecke Infos an 5 besonderen Locations:
  - 🔥 **Lagerfeuer** — Über mich
  - 🏔️ **Projekt-Höhle** — Meine Projekte
  - 💎 **Kristallbrücke** — Skills & Technologien
  - ✨ **Kristallhain** — Berufserfahrung
  - 🥚 **Dino-Nest** — Kontakt
- **NPC-Dinos mit Dialogen** — Sprich mit Rex, Tri und Spike
- **Lebendige Welt** — Wald, Fluss, Brücke, Höhle, Lagerfeuer, Glühwürmchen, animierte Kristalle
- **Minimap & HUD** — Orientierung in Echtzeit
- **GSAP-Animationen** — Flüssige UI-Übergänge

## 🎮 Steuerung

| Taste | Aktion |
|-------|--------|
| `W A S D` | Bewegen |
| `Shift` | Sprinten |
| `E` | Interagieren |
| `Maus` | Kamera drehen |
| `Esc` | Panel/Dialog schließen |

## 🚀 Schnellstart

```bash
npm install
npm run dev
```

Öffne [http://localhost:5173](http://localhost:5173) im Browser.

## 🏗️ Build

```bash
npm run build
npm run preview
```

## 📁 Projektstruktur

```
src/
├── main.js              # Einstiegspunkt & Game Loop
├── characters/          # Dino-Charaktere (prozedural)
├── world/               # Terrain, Wald, Fluss, Höhle
├── player/              # Spieler-Steuerung & Kamera
├── systems/             # POI & NPC Manager
├── ui/                  # HUD, Panels, Dialoge
├── data/                # Portfolio-Inhalte
└── utils/               # Noise & Terrain-Helfer
```

## 🛠️ Tech Stack

- **Three.js** — 3D-Rendering & WebGL
- **GSAP** — UI-Animationen
- **Vite** — Build-Tool & Dev-Server

## 📄 Lizenz

MIT
