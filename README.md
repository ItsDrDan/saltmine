# Salt Mine! (Ionic Formulas & Naming)

Arcade game for CHEM 1A (OpenStax 2.7) and CHEM 3A (Ch 4). Live at https://itsdrdan.github.io/saltmine/

Current version: 1.5

Drag across touching ion tiles to build a neutral salt (one cation kind + one anion kind, charges add to zero, lowest ratio), then build its name from word tiles. Salt School (8 lessons) → Mine Levels (16) → Salt Rush (90 s).

Training wheels come off level by level: tile names go, then charges go (recall them), and ❓ tiles hide a metal's charge (Fe + 3 Cl⁻ → Fe is 3+, iron(III)). 🧾 Order levels go the other way: a name is given, build its formula.

- Deep links: `?course=3A`, `?mode=learn|mine|rush`, `&level=N`.
- Check: `node tools/check.js` (needs the `questionbank` clone next to this repo). It checks every ion against `questionbank/data/ions.json`, 36 hand-checked formulas and names, the Name-it choices for every cation–anion pair, and random Rush pools. In the browser console, `audit()` runs the pool checks.

## Versions
- v1.5 (2026-12-16): painted art from ART-BRIEF.md (42 pictures, assets/*.webp + share.jpg): logo, mode tiles, 17 badge pictures, Halie/Cat/Annie portraits (lesson coach, fix-it, win, out of moves), 12 cutscenes on the levels that open each zone plus graduation and Mother Lode, tunnel backdrop, link-preview tags. Every picture falls back to the old look if it fails to load.
- v1.4.1 (2026-12-16): Hydrate Orders trimmed to 4 metals (Li, Sn, Mn, Cu) and 5 hydrates: LiCl·H₂O, SnCl₂·2H₂O, MnCl₂·4H₂O, CuCl₂·2H₂O, CuSO₄·5H₂O. Reshuffles fall from about 8% of turns to under 1%.
- v1.4 (2026-12-16): review fixes. Phones: the name panel grows below the board instead of scrolling inside it, its word tiles and Check ✓ never jump while tapping, the panel is no longer cut off, Start keeps Make it / Hint / Clear clear of Safari's bottom toolbar; "Your salts" hides a salt's name until you have named it; a drag starts fresh where the finger lands (a stray tapped tile no longer sticks to the path); hydrate levels deal half water tiles and reshuffle far less (Hydrate Orders 41% → ~12% of turns); switching level during a make no longer opens an old name panel; hints no longer show a ❓ metal's or a no-charge level's charges; lesson ticks saved by lesson id (v1.2 → v1.3 had shifted Metal or not?); clearer hydrate slips (prefix in the salt part, two water words, short not-a-hydrate reason); 💎 Big Crystal counts ions only; tour step for the Reference panel; check.js section 8 and 11 additions.
- v1.3 (2026-12-16): hydrates for CHEM 1A: blue-ringed H₂O tiles, 13 real hydrates (≤8 tiles), name = salt + prefix + hydrate with traps; lesson 11 (formula orders, then name) and 2 levels (Crystal Cave, Hydrate Orders); 💧 Crystal Clear badge; water kept out of Salt Rush; check.js section 11.
- v1.2 (2026-12-16): covalent zone (hexagon atom tiles, 53 real molecules, prefix names and traps), acid zone (H⁺ + anion, -ide/-ate/-ite acid rules and traps), Metal or Not? mixed levels; 3 new lessons, 7 new levels; ⬡ Prefix Pro and 🧪 Acid Ace badges; checks 9–10.
- v1.1 (2026-12-16): build the name from word tiles (traps: wrong/missing/extra numeral, prefixes, -ine, -ate/-ite, ammonia, order); ❓ mystery metals (Fe?, Cu?, Sn?, Pb?, Cr?); 🧾 order levels (name → formula); levels hide names, then charges; 3 new lessons, 4 new levels; v1.0 stars move to level ids.
- v1.0 (2026-12-16): first release.
