# ⚔️ Armies

A small browser-based card game, hosted on GitHub Pages. No build step, no
dependencies — just static HTML, CSS, and vanilla JavaScript.

**Play it:** https://monsharen.github.io/Armies/

## How to play

- You and the enemy each command an army of 20 unit cards (strength 1–10,
  drawn from four houses).
- Press **Deploy** to send your next unit into battle against theirs.
- The stronger unit wins, capturing every card on the field.
- A tie triggers a **clash**: both sides secretly commit an extra unit,
  then fight again for the whole pot.
- When either deck runs out, whoever captured the most units wins the field.

## Running locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploying to GitHub Pages

A workflow in `.github/workflows/deploy.yml` publishes the site on every
push to `main`. If the first run fails, enable Pages once under
**Settings → Pages → Source: GitHub Actions**, then re-run the workflow.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | Page structure: scoreboard, battlefield, controls |
| `style.css` | All styling |
| `game.js` | Game state and rules |
