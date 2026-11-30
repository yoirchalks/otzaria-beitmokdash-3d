# Otzaria Beit HaMikdash 3D

An interactive 3D illustration of the Temple courtyard, built with Three.js and packaged as an Otzaria plugin. The interface and plugin metadata are in Hebrew.

## Requirements

- Node.js and npm
- For plugin packaging and installation: macOS with Otzaria installed at `/Applications/אוצריא.app`

## Getting started

```sh
npm ci
npm run dev
```

Use `npm run build` to create a production build in `dist/`.

On the supported macOS setup, `./deploy.sh` builds the app, copies the plugin manifest, packages it with Otzaria, and opens the generated `.otzplugin` installer.

## Project layout

- `src/buildings/` — 3D courtyard structures
- `src/scene/` — Three.js scene, camera, rendering, and environment setup
- `src/materials.js` — shared scene materials
- `index.html`, `styles.css` — Hebrew, right-to-left interface
- `manifest.json` — Otzaria plugin metadata
- `deploy.sh` — local build, packaging, and installation helper

Generated `dist/`, `node_modules/`, and `.otzplugin` files are intentionally excluded from version control.
