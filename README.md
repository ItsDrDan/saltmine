# Salt Mine! (Ionic Formulas & Naming)

Arcade game for CHEM 1A (OpenStax 2.7) and CHEM 3A (Ch 4). Live at https://itsdrdan.github.io/saltmine/

Current version: 1.3

Drag across touching ion tiles to build a neutral salt (one cation kind + one anion kind, charges add to zero, lowest ratio), then build its name from word tiles. Salt School (8 lessons) → Mine Levels (16) → Salt Rush (90 s).

Training wheels come off level by level: tile names go, then charges go (recall them), and ❓ tiles hide a metal's charge (Fe + 3 Cl⁻ → Fe is 3+, iron(III)). 🧾 Order levels go the other way: a name is given, build its formula.

- Deep links: `?course=3A`, `?mode=learn|mine|rush`, `&level=N`.
- Check: `node tools/check.js` (needs the `questionbank` clone next to this repo). It checks every ion against `questionbank/data/ions.json`, 36 hand-checked formulas and names, the Name-it choices for every cation–anion pair, and random Rush pools. In the browser console, `audit()` runs the pool checks.

## Versions
- v1.3 (2026-12-16): hydrates for CHEM 1A: blue-ringed H₂O tiles, 13 real hydrates (≤8 tiles), name = salt + prefix + hydrate with traps; lesson 11 (formula orders, then name) and 2 levels (Crystal Cave, Hydrate Orders); 💧 Crystal Clear badge; water kept out of Salt Rush; check.js section 11.
- v1.2 (2026-12-16): covalent zone (hexagon atom tiles, 53 real molecules, prefix names and traps), acid zone (H⁺ + anion, -ide/-ate/-ite acid rules and traps), Metal or Not? mixed levels; 3 new lessons, 7 new levels; ⬡ Prefix Pro and 🧪 Acid Ace badges; checks 9–10.
- v1.1 (2026-12-16): build the name from word tiles (traps: wrong/missing/extra numeral, prefixes, -ine, -ate/-ite, ammonia, order); ❓ mystery metals (Fe?, Cu?, Sn?, Pb?, Cr?); 🧾 order levels (name → formula); levels hide names, then charges; 3 new lessons, 4 new levels; v1.0 stars move to level ids.
- v1.0 (2026-12-16): first release.
