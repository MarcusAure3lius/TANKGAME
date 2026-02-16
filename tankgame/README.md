# Tank Grid Prototype

This is the first slice of a top-down tank game inspired by diep.io.

## What is implemented

- Larger world map (`10000 x 10000`)
- White background with a grid overlay
- Randomly generated house-style sections (more open layout)
- Indestructible walls (tank collision blocking)
- Controllable tank (WASD/Arrow keys)
- Mouse-aimed turret
- Camera follow and world bounds
- Bottom-right minimap with player position and camera viewport

## Code structure

- `js/main.js`: game bootstrap and loop
- `js/world.js`: section/wall generation
- `js/render.js`: world + minimap rendering
- `js/collision.js`: wall collision logic
- `js/input.js`: keyboard/mouse input
- `js/config.js`: tuning constants
- `js/utils.js`: shared math helpers

## Run locally

Use any static server from the repo root:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

Quick open (double-click):

- Run `run-game.bat` from the repo root.
- It starts a local server at `http://localhost:8000` and opens the game in your browser.

## Put it online (GitHub Pages)

A workflow is included at `.github/workflows/deploy-pages.yml`.

1. Push this project to a GitHub repo.
2. In GitHub: `Settings -> Pages`, ensure source is `GitHub Actions`.
3. Push to `main` or `master`.
4. GitHub deploys automatically and gives you a public URL:
   `https://<your-username>.github.io/<your-repo-name>/`

Anyone with that URL can access your game online.
