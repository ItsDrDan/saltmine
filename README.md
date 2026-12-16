# Salt Mine! (Ionic Formulas & Naming)

Arcade game for CHEM 1A (OpenStax 2.7) and CHEM 3A (Ch 4). Live at https://itsdrdan.github.io/saltmine/

Current version: 1.0

Drag across touching ion tiles to build a neutral salt (one cation kind + one anion kind, charges add to zero, lowest ratio), then name it. Salt School (5 lessons) → Mine Levels (12) → Salt Rush (90 s).

- Deep links: `?course=3A`, `?mode=learn|mine|rush`, `&level=N`.
- Check: `node tools/check.js` (needs the `questionbank` clone next to this repo). It checks every ion against `questionbank/data/ions.json`, 36 hand-checked formulas and names, the Name-it choices for every cation–anion pair, and random Rush pools. In the browser console, `audit()` runs the pool checks.

## Versions
- v1.0 (2026-12-16): first release.
