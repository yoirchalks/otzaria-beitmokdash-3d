# Otzaria Beit HaMikdash 3D

An interactive 3D illustration of the Mishkan and the First, Second and Third Temples, built with Three.js and packaged as an Otzaria plugin. The interface and plugin metadata are in Hebrew.

## Features

- Tabs for the Mishkan and the three Temples
- The Mishkan: the courtyard with its hangings and gate, the copper altar and Kiyor, the boards, curtains and coverings, and the keilim inside, the Aron among them
- A button that takes the Mishkan's coverings off layer by layer, down to the boards and bars
- The First Temple, as Shlomo built it: Yachin and Boaz, the carved and gilded Heichal with its eleven tables and eleven menorot, the great keruvim over the Aron with its poles pressing into the parochet, the Yam on its twelve oxen and the ten mechonot
- The Third Temple of Yechezkel's vision: both courts with their gates and chambers, the altar, the House with its cells and carved walls, and the water flowing from it
- The Temple Mount with its walls and five gates, the Chuldah passages, porticoes and Royal Stoa
- The soreg, hel, Ezrat Nashim and its chambers, the Nikanor gate and steps
- The Azarah with the Ezrat Yisrael, dukhan and Ezrat Kohanim
- The Ulam and Heichal, the Mizbeach with its ramp, and the Kiyor with its mukheni
- The Heichal interior with the Menorah, Shulchan, golden Mizbeach, the two parochot and the Even HaShetiyah; the Ulam's tables, golden vine and chains
- The slaughter area north of the Mizbeach, the tables by the ramp, and the ash heap and ma'arachah on top
- Each chamber on its own: the Ezrat Nashim's four, the six across the Azarah walls, Beit HaMoked, Beit HaNitzotz, Beit Avtinas, the two by Nikanor and the Levites' instrument chambers
- On the mount: stairs up to the Azarah gates, Levite guard posts, the two lower courts, officials' chambers, cisterns, a conjectural market and the thirteen shekalim chests
- Overview mode (orbit, zoom, pan, keyboard) and first-person walking with stairs and collisions
- Preset viewpoints, including the view west from the Mount of Olives along the Temple's axis
- Click any structure to see what the sources state about it, kept apart from what the model reconstructs
- Day and night cycle with a time slider and a choice of speeds: in the Second Temple the gates open at dawn and are locked toward evening, and the Menorah is lit in the afternoon
- The sound of the Heichal's great gate opening, with a mute button

The Second Temple follows Mishnah Middot and the Rambam's Hilchot Beit HaBechirah, the Mishkan follows Shemot with Rashi, the First Temple follows Melachim and Divrei HaYamim with Rashi, and the Third Temple follows Yechezkel 40-47 with Rashi, as the Tosafot Yom Tov lays it out. Where the sources are silent the model makes a choice, and the code comments and the info panel mark it as reconstruction.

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

- `src/buildings/` — 3D structures, each with its own `dimensions.js` citing sources
- `src/eras/` — the model behind each tab: what it builds, its viewpoints and where walking starts
- `src/layout/` — positions and floor levels of the structures on the mount
- `src/info/catalog.js` — info panel text: sources and reconstruction choices
- `src/ui/` — era tabs, view modes, viewpoints and the info panel
- `src/scene/` — Three.js scene, camera, rendering, and environment setup
- `src/materials.js` — shared scene materials
- `index.html`, `styles.css` — Hebrew, right-to-left interface
- `manifest.json` — Otzaria plugin metadata
- `deploy.sh` — local build, packaging, and installation helper

Generated `dist/`, `node_modules/`, and `.otzplugin` files are intentionally excluded from version control.
