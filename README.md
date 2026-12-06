# HyperAxes

A 16-axis political ideology engine and atlas. Vite + React + TypeScript, static export, no backend.

```
npm i
npm run ideologies               # seed base ideologies, then merge scripts/data/ideologies_added.txt
node scripts/seed_entities.mjs   # figures, nations, parties (incl. scripts/data/eu.txt) -> data/entities.json
npm run gen                      # axes.json + questions.json from statements.json; validates all vectors
npm run media                    # needs internet: flags, portraits, party logos -> public/media, public/credits.json
npm run dev                      # or: npm run build
```

## Screens (hash routes)
| Route | What it does |
|---|---|
| `#/` | Landing: start Rapid (48) or Deep (128), resume saved answers |
| `#/test` | Test runner. Keys `1`-`5` answer, arrow keys navigate, swipe on touch, bottom answer dock on mobile, live axis preview with per-axis confidence. Answers persist in `localStorage` |
| `#/results`, `#r=<code>` | Dossier: primary ideology, antipode, closest five, closest figures/nations/houses/bodies/parties (Historical/Contemporary filter), radar and per-axis delta vs any selection, PNG download / copy image / share link. `#r=` encodes the 16 scores, so a link shows exactly that result |
| `#/map` | 2D ideology web: PCA projection of the 16-D vectors, 10 group colours, proximity edges (top-3 neighbours above 82%), your pin, pan/zoom, group filters, click-to-inspect panel |
| `#/cube` | Interactive 3D cube (custom canvas, no WebGL dependency): X planned/laissez-faire, Y libertarian/authoritarian, Z traditionalist/progressive. Group centroid spheres, drop-lines from your point to the three walls, orbit/zoom, axis slice filter, hover tooltips |
| `#/compare/a,b,c` | Compare Lab for 2-3 targets (`you`, any id, or `r:<code>` for a friend's result): 16-spoke radar overlay, biggest agreement/disagreement per axis |
| `#/browse/<tab>` | Encyclopedia: ideologies, figures, nations & regimes, parties (country filter, incl. `EU`), houses & bodies |

Light ("archival paper") and dark ("obsidian ink") themes via the header toggle; the default follows the OS.

## Data
- `data/axes.json`: 16 axes in 4 domains.
- `data/questions.json`: 128 questions, 8 per axis (3 core). Keys are balanced, so answering "agree" to everything gives exactly 50.
- `data/ideologies.json`: 451 ideologies in 10 groups (`id, name, group, era, vector[16], summary, keyTenets`). Summaries and tenets are generated from each vector by `scripts/add_text.mjs` (so they always match the data); put hand-written text in `scripts/data/ideology_text.json` as `{id:{summary,keyTenets}}` to override.
- `data/entities.json`: figures, nations/regimes, parties (incl. EU-level parties and EP groups, `cc: "EU"`), houses, bodies (`id, name, type, era, base, vector[16]`, plus `wiki`/`iso`, and verification fields for some national parties).

**All vectors are editorial estimates, not measurements.** Review before release. Ideology vectors = group base + overrides; additions from `ideologies_added.txt` use name-keyword adjustments plus a small deterministic offset (`scripts/add_ideologies.mjs`). Entity vectors = a base ideology or party family + overrides.

## Matching
Similarity = 100 minus weighted RMS distance across the 16 axes (optional per-item axis weights). Tests: `node scripts/test_engine.mjs`, `test_entities.mjs`, `test_results.mjs`.

## Getting the images
Run on a machine with internet (Node 18+):
```
export MEDIA_CONTACT="https://github.com/<you>/HyperAxes"   # Wikimedia asks for a contact in the User-Agent
npm run media                       # all entities (~600, a few minutes; resumable, cached in scripts/.cache)
npm run media -- --type=party       # or --type=figure|nation, --only=id1,id2, --force
git add public/media public/credits.json && git commit -m "Add media"
```
- Nations: flagcdn SVG for modern states; Wikidata flag (P41) via Commons for historical polities, houses and bodies.
- Figures: Wikipedia page image, resized to 200x200 WebP. Parties: Wikidata logo (P154, then P41 / page image), 256px WebP.
- Only files that exist on Wikimedia Commons are used and their licence is checked, so non-free "fair use" images are skipped. Anything without a free image keeps the monogram / crest fallback; ids are listed in `scripts/.cache/missing.json`.
- `public/credits.json` records file, source page, licence and author for every image; no credit may point at a missing file. `node scripts/test_media_mock.mjs` tests the pipeline offline with a fake network.
- Commit `public/media` so the static deploy ships the images.

## Publishing
`npm test && npm run build` produces a static `dist/` (hash routes, relative base: works on any static host). `.github/workflows/pages.yml` deploys it to GitHub Pages on every push to `main` (enable Pages > Source: GitHub Actions). Create the repo with `gh repo create HyperAxes --public --source=. --remote=origin --push`.

## Licensing
Code is MIT (`LICENSE`); fetched assets keep their own licences (`DATA_LICENSE.md`, `public/credits.json`). `.env*`, `scripts/.cache/` and `scripts/raw/` are git-ignored.

## Not done yet
- Generated summaries describe where an ideology sits on the 16 axes, not its history; hand-write the important ones via `ideology_text.json`.
- Media has not been fetched in this snapshot (`npm run media` needs network).
- No automated UI tests; routes were smoke-tested in headless Chromium.
