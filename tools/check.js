/* Salt Mine! chemistry check: node tools/check.js [index.html] [ions.json]  (defaults: this repo's index.html and the questionbank clone next to it)
   Loads the CORE block (between CORE-START and CORE-END) and checks:
   1. every ion matches questionbank/data/ions.json (formula, charge, name), and lists ions.json entries left out
   2. every pair in every level pool: neutral, lowest ratio, at most MAXT tiles; goal salts are in their pool
   3. known formulas and names (hand-checked list)
   4. Name it: 4 different choices, the right name is one, every wrong one has a reason, no wrong one is also right
   5. 2,000 random pools all fit (and 2,000 with ❓ mystery metals)
   6. Build the name: for every pair the right words are there and check out; every single trap is caught with the right slip
   7. Mystery metals and paths: judge() on hand-made paths
   8. Level ids, v1.0 star ids, order and mystery levels
   9. Covalent molecules: hand-checked names, every molecule's word tiles and traps, judge() on atom paths
   10. Acids: hand-checked names, word tiles and traps; covalent/acid/mixed level pools
   11. Hydrates: hand-checked names, word tiles and traps, judge() with water tiles, hydrate levels
   12. v1.5: formula choices (name → formula), compounds by key (saved mistakes), Skill Check sets, same-slip siblings, Puzzle Vault boards */
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'index.html');
const ionsFile = process.argv[3] || path.join(__dirname, '..', '..', 'questionbank', 'data', 'ions.json');
const src = fs.readFileSync(file, 'utf8');
const core = src.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function(core + '\nreturn {ION,CATIONS,ANIONS,LEARN,MINE,RUSH,MAXT,compound,nameQ,randomPool,tilesFor,gcd,NOT_RANDOM,MYST,nameChips,joinName,gradeBuild,judge,poolPairs,rightToks,R,PRE,numeralOf,OLD_MINE,orderWhy,MOLS,MAXC,ACIDS,levelAtoms,HYD,HYDRATES,MAXH,hydPairs,pzDaily,dailyTier,DAILY_SETS,formulaQ,cpFromKey,kindOf,kindWhy,GEN,SKILL,skillQs,SLIPFIT,PUZZLES,pzGrid,pzMoves,pzApply,pzSolve};')();
let fails = 0; const bad = m => { fails++; console.log('  ✗ ' + m); };

console.log('1. Ions vs ions.json');
const J = JSON.parse(fs.readFileSync(ionsFile, 'utf8'));
const norm = s => s.toLowerCase().replace(/\s+/g, '');
const jAll = [...J.cations, ...J.anions, ...J.polyatomic];
const jBy = {}; jAll.forEach(x => { jBy[x.formula] = x; });
for (const I of Object.values(K.ION)) {
  if (I.myst || I.atom || I.h || I.water) continue;
  const j = jBy[I.id];
  if (!j) { bad(`${I.id} (${I.name}) is not in ions.json`); continue; }
  if (j.charge !== undefined && j.charge !== I.q && j.charge !== Math.abs(I.q)) bad(`${I.id} charge ${I.q} vs ${j.charge}`);
  if (norm(j.name) !== norm(I.name)) bad(`${I.id} name "${I.name}" vs "${j.name}"`);
  if (I.cat && j.typeII !== undefined && !!j.typeII !== !!I.type2) bad(`${I.id} Type II flag ${I.type2} vs ${j.typeII}`);
}
const left = Object.keys(jBy).filter(f => !K.ION[f]);
console.log('  left out on purpose: ' + (left.join(', ') || 'none'));
if (left.some(f => f !== 'H3O^+')) bad('unexpected ions left out: ' + left.join(', '));

console.log('2. Level pools');
const pools = [...K.LEARN.map(l => ['Learn: ' + l.t, l]), ...K.MINE.filter(l => !l.random).map(l => ['Mine: ' + l.t, l])].filter(([, l]) => !l.mol && !l.hyd && !l.cat.includes('H^+'));
for (const [t, l] of pools) {
  for (const c of l.cat) for (const a of l.an) for (const C of (K.ION[c] && K.ION[c].myst ? K.ION[c].opts.map(o => K.ION[o]) : [K.ION[c]])) {
    const A = K.ION[a]; if (!C || !A) { bad(`${t}: unknown ${c}/${a}`); continue; }
    if (!C.cat || A.cat) bad(`${t}: ${c}/${a} wrong side`);
    const cp = K.compound(C, A);
    if (cp.m * C.q + cp.n * A.q !== 0) bad(`${t}: ${cp.text} not neutral`);
    if (K.gcd(cp.m, cp.n) !== 1) bad(`${t}: ${cp.text} not lowest ratio`);
    if (cp.tiles > K.MAXT) bad(`${t}: ${cp.text} needs ${cp.tiles} tiles`);
  }
  const g = l.goal;
  if (g.k === 'make' && !(l.cat.includes(g.c) && l.an.includes(g.a))) bad(`${t}: goal salt not in pool`);
  if (g.k === 'ion' && ![...l.cat, ...l.an].includes(g.ion)) bad(`${t}: goal ion not in pool`);
  if (g.k === 'type2' && !l.cat.some(c => K.ION[c].type2)) bad(`${t}: no Type II cation for goal`);
  if (g.k === 'myst' && !l.cat.some(c => K.ION[c].myst)) bad(`${t}: no mystery metal for goal`);
  if (g.k === 'order' && l.name) bad(`${t}: order level should not ask for names`);
  if (g.k === 'order' && K.poolPairs(l.cat, l.an).length < 4) bad(`${t}: too few orders`);
}

console.log('3. Known formulas and names');
const KNOWN = [
  ['Na^+', 'Cl^-', 'NaCl', 'sodium chloride'], ['Ca^2+', 'Cl^-', 'CaCl2', 'calcium chloride'], ['Al^3+', 'O^2-', 'Al2O3', 'aluminum oxide'],
  ['Mg^2+', 'O^2-', 'MgO', 'magnesium oxide'], ['Mg^2+', 'N^3-', 'Mg3N2', 'magnesium nitride'], ['Li^+', 'N^3-', 'Li3N', 'lithium nitride'],
  ['Fe^3+', 'O^2-', 'Fe2O3', 'iron(III) oxide'], ['Fe^2+', 'O^2-', 'FeO', 'iron(II) oxide'], ['Fe^3+', 'Cl^-', 'FeCl3', 'iron(III) chloride'],
  ['Cu^+', 'O^2-', 'Cu2O', 'copper(I) oxide'], ['Cu^2+', 'S^2-', 'CuS', 'copper(II) sulfide'], ['Ag^+', 'S^2-', 'Ag2S', 'silver sulfide'],
  ['Zn^2+', 'Cl^-', 'ZnCl2', 'zinc chloride'], ['Sn^4+', 'O^2-', 'SnO2', 'tin(IV) oxide'], ['Sn^4+', 'Cl^-', 'SnCl4', 'tin(IV) chloride'],
  ['Pb^4+', 'O^2-', 'PbO2', 'lead(IV) oxide'], ['Pb^2+', 'Cl^-', 'PbCl2', 'lead(II) chloride'], ['Hg2^2+', 'Cl^-', 'Hg2Cl2', 'mercury(I) chloride'],
  ['NH4^+', 'SO4^2-', '(NH4)2SO4', 'ammonium sulfate'], ['NH4^+', 'Cl^-', 'NH4Cl', 'ammonium chloride'], ['Ca^2+', 'OH^-', 'Ca(OH)2', 'calcium hydroxide'],
  ['Ca^2+', 'PO4^3-', 'Ca3(PO4)2', 'calcium phosphate'], ['Al^3+', 'PO4^3-', 'AlPO4', 'aluminum phosphate'], ['Al^3+', 'OH^-', 'Al(OH)3', 'aluminum hydroxide'],
  ['Al^3+', 'CO3^2-', 'Al2(CO3)3', 'aluminum carbonate'], ['Na^+', 'C2H3O2^-', 'NaC2H3O2', 'sodium acetate'], ['Fe^3+', 'SO4^2-', 'Fe2(SO4)3', 'iron(III) sulfate'],
  ['Fe^3+', 'C2H3O2^-', 'Fe(C2H3O2)3', 'iron(III) acetate'], ['Co^2+', 'NO3^-', 'Co(NO3)2', 'cobalt(II) nitrate'], ['K^+', 'ClO3^-', 'KClO3', 'potassium chlorate'],
  ['Ca^2+', 'ClO2^-', 'Ca(ClO2)2', 'calcium chlorite'], ['K^+', 'SO3^2-', 'K2SO3', 'potassium sulfite'], ['K^+', 'Cr2O7^2-', 'K2Cr2O7', 'potassium dichromate'],
  ['Ca^2+', 'HPO4^2-', 'CaHPO4', 'calcium hydrogen phosphate'], ['Mg^2+', 'H2PO4^-', 'Mg(H2PO4)2', 'magnesium dihydrogen phosphate'], ['Na^+', 'S2O3^2-', 'Na2S2O3', 'sodium thiosulfate']];
for (const [c, a, f, n] of KNOWN) {
  const cp = K.compound(K.ION[c], K.ION[a]);
  if (cp.text !== f) bad(`${c} + ${a}: formula ${cp.text}, expected ${f}`);
  if (cp.name !== n) bad(`${c} + ${a}: name "${cp.name}", expected "${n}"`);
}
console.log(`  ${KNOWN.length} hand-checked salts`);

console.log('4. Name it choices (every playable pair)');
/* names that would also be right: old -ous/-ic names (accepted in Naming & Formulas) */
const OLD = { 'iron(II)': 'ferrous', 'iron(III)': 'ferric', 'copper(I)': 'cuprous', 'copper(II)': 'cupric', 'tin(II)': 'stannous', 'tin(IV)': 'stannic', 'lead(II)': 'plumbous', 'lead(IV)': 'plumbic', 'mercury(I)': 'mercurous', 'mercury(II)': 'mercuric', 'chromium(II)': 'chromous', 'chromium(III)': 'chromic', 'cobalt(II)': 'cobaltous' };
let pairs = 0;
const cats = Object.values(K.ION).filter(i => i.cat && !i.myst && !i.h), ans = Object.values(K.ION).filter(i => !i.cat && !i.atom && !i.water);
for (const C of cats) for (const A of ans) {
  if (K.tilesFor(C, A) > K.MAXT) continue; pairs++;
  const cp = K.compound(C, A), q = K.nameQ(cp);
  if (q.options.length !== 4 || new Set(q.options).size !== 4) bad(`${cp.text}: choices ${JSON.stringify(q.options)}`);
  if (!q.options.includes(cp.name)) bad(`${cp.text}: right name missing`);
  for (const o of q.options) {
    if (o === cp.name) continue;
    if (!q.whyNot[o]) bad(`${cp.text}: no reason for "${o}"`);
    if (OLD[C.name] && o === OLD[C.name] + ' ' + A.name) bad(`${cp.text}: "${o}" is also right`);
    if (/<(?!\/?(sub|sup|b)>)/.test(q.whyNot[o] || '')) bad(`${cp.text}: odd markup in reason for "${o}"`);
  }
}
console.log(`  ${pairs} cation–anion pairs`);

console.log('5. Random pools');
for (let i = 0; i < 2000; i++) {
  const p = K.randomPool();
  if (p.cat.length !== 3 || p.an.length !== 3) { bad('pool size ' + JSON.stringify(p)); break; }
  if (p.cat.concat(p.an).some(id => K.NOT_RANDOM.includes(id))) { bad('rare ion in pool ' + JSON.stringify(p)); break; }
  if (p.cat.concat(p.an).some(id => K.ION[id].water || K.ION[id].atom || K.ION[id].h || K.ION[id].q === 0)) { bad('water, atom or H+ in random pool ' + JSON.stringify(p)); break; }
  if (!p.cat.some(id => K.ION[id].type2) || !p.an.some(id => K.ION[id].poly)) { bad('pool mix ' + JSON.stringify(p)); break; }
  for (const c of p.cat) for (const a of p.an) if (K.tilesFor(K.ION[c], K.ION[a]) > K.MAXT) { bad('too big ' + c + a); i = 1e9; }
}
for (let i = 0; i < 2000; i++) {
  const p = K.randomPool(true);
  if (p.cat.length !== 3 || p.an.length !== 3 || !p.cat.some(id => K.ION[id].myst)) { bad('myst pool ' + JSON.stringify(p)); break; }
  for (const c of p.cat) for (const a of p.an) for (const o of (K.ION[c].myst ? K.ION[c].opts : [c])) if (K.tilesFor(K.ION[o], K.ION[a]) > K.MAXT) { bad('myst too big ' + o + a); i = 1e9; }
}
console.log('  4,000 pools (2,000 with ❓ metals)');

console.log('6. Build the name (every playable pair)');
let built = 0, traps = 0;
for (const C of cats) for (const A of ans) {
  if (C.myst || K.tilesFor(C, A) > K.MAXT) continue;
  const cp = K.compound(C, A), ch = K.nameChips(cp), right = K.rightToks(cp, ch); built++;
  if (ch.length > 9) bad(`${cp.text}: ${ch.length} chips`);
  if (K.joinName(right) !== cp.name || !K.gradeBuild(cp, right).ok) { bad(`${cp.text}: right words give "${K.joinName(right)}"`); continue; }
  const tryIt = (toks, want, label) => { traps++; const g = K.gradeBuild(cp, toks), s = K.joinName(toks);
    if (g.ok) { if (s !== cp.name) bad(`${cp.text}: "${s}" graded right (${label})`); return; }
    if (s === cp.name) bad(`${cp.text}: right name "${s}" graded wrong`);
    if (want && g.slip !== want) bad(`${cp.text}: "${s}" slip ${g.slip}, expected ${want} (${label})`);
    if (!g.why) bad(`${cp.text}: no reason for "${s}"`); };
  const [cw, nw, aw] = C.type2 ? right : [right[0], null, right[1]];
  for (const k of ch) {
    if (k.k === 'num' && C.type2 && k !== nw) tryIt([cw, k, aw], 'numeral-wrong', 'other numeral');
    if (k.k === 'num' && !C.type2) tryIt([cw, k, aw], 'numeral-extra', 'extra numeral');
    if (k.k === 'pre') tryIt(nw ? [cw, nw, k, aw] : [cw, k, aw], 'prefix', 'prefix');
    if (k.k === 'an' && k !== aw) tryIt(nw ? [cw, nw, k] : [cw, k], null, 'anion ' + k.t);
    if (k.k === 'amm') tryIt([k, aw], 'ammonia', 'ammonia');
  }
  if (C.type2) { tryIt([cw, aw], 'numeral-missing', 'no numeral'); tryIt([cw, aw, nw], 'numeral-place', 'numeral at end'); }
  tryIt(nw ? [aw, cw, nw] : [aw, cw], 'order', 'anion first');
  tryIt([cw], 'incomplete', 'one word');
}
console.log(`  ${built} pairs, ${traps} trap names checked`);

console.log('7. Mystery metals and paths');
const P = (o) => new Map(Object.entries(o));
const JT = [
  [{ 'Fe?': 1, 'Cl^-': 3 }, 'FeCl3', 'iron(III) chloride'], [{ 'Fe?': 1, 'Cl^-': 2 }, 'FeCl2', 'iron(II) chloride'], [{ 'Fe?': 1, 'Cl^-': 1 }, 'charge'],
  [{ 'Fe?': 2, 'O^2-': 3 }, 'Fe2O3', 'iron(III) oxide'], [{ 'Fe?': 1, 'O^2-': 1 }, 'FeO', 'iron(II) oxide'], [{ 'Fe?': 2, 'O^2-': 2 }, 'ratio'], [{ 'Fe?': 1, 'O^2-': 3 }, 'charge'],
  [{ 'Cu?': 2, 'O^2-': 1 }, 'Cu2O', 'copper(I) oxide'], [{ 'Cu?': 1, 'S^2-': 1 }, 'CuS', 'copper(II) sulfide'], [{ 'Sn?': 1, 'O^2-': 2 }, 'SnO2', 'tin(IV) oxide'],
  [{ 'Pb?': 1, 'Cl^-': 4 }, 'PbCl4', 'lead(IV) chloride'], [{ 'Cr?': 2, 'O^2-': 3 }, 'Cr2O3', 'chromium(III) oxide'], [{ 'Fe?': 1, 'PO4^3-': 1 }, 'FePO4', 'iron(III) phosphate'],
  [{ 'Fe?': 3, 'PO4^3-': 2 }, 'Fe3(PO4)2', 'iron(II) phosphate'], [{ 'Fe?': 1, 'Cu?': 1, 'Cl^-': 2 }, 'mixed'],
  [{ 'Ca^2+': 1, 'Cl^-': 2 }, 'CaCl2', 'calcium chloride'], [{ 'Ca^2+': 1, 'Cl^-': 1 }, 'charge'], [{ 'Mg^2+': 2, 'O^2-': 2 }, 'ratio'], [{ 'Na^+': 2 }, 'same'], [{ 'Na^+': 1 }, 'one']];
for (const [o, f, n] of JT) {
  const v = K.judge(P(o));
  if (n) { if (!v.ok || v.cp.text !== f || v.cp.name !== n) bad(`judge ${JSON.stringify(o)}: ${v.ok ? v.cp.text + ' ' + v.cp.name : v.slip}, expected ${f}`); }
  else if (v.ok || v.slip !== f) bad(`judge ${JSON.stringify(o)}: ${v.ok ? 'ok' : v.slip}, expected ${f}`);
  else if (!v.why) bad(`judge ${JSON.stringify(o)}: no reason`);
}
console.log(`  ${JT.length} paths; mystery metals: ${K.MYST.map(m => m + '? (' + K.ION[m + '?'].opts.join(', ') + ')').join(' · ')}`);

console.log('8. Levels');
const ids = K.MINE.map(l => l.id);
if (new Set(ids).size !== ids.length || ids.some(x => !x)) bad('mine level ids: ' + ids);
K.OLD_MINE.forEach(x => { if (!ids.includes(x)) bad('v1.0 level id gone: ' + x); });
/* v1.4: lesson progress is kept by lesson id, so a new lesson can go anywhere without moving old ticks */
const lids = K.LEARN.map(l => l.id);
if (new Set(lids).size !== lids.length || lids.some(x => !x)) bad('lesson ids: ' + lids);
['zero', 'swap', 'ratio', 'roman', 'poly', 'build', 'myst', 'order', 'cov', 'acid', 'hyd', 'mix'].forEach(x => { if (!lids.includes(x)) bad('saved lesson id gone: ' + x); });
for (const l of [...K.LEARN, ...K.MINE, K.RUSH]) if (l.name && !['pick', 'build', undefined].includes(l.nm)) bad(l.t + ': nm ' + l.nm);
/* a goal like 'Use Ca2+ in 4 salts' must be reachable with all-different salts, so no repeat is forced */
for (const l of [...K.LEARN, ...K.MINE]) { const g = l.goal; if (!g || !['ion', 'type2', 'myst'].includes(g.k)) continue;
  const set = new Set(); (l.cat || []).forEach(c => (l.an || []).forEach(a => { const C = K.ION[c], A = K.ION[a]; if (!C || !A || C.atom || A.atom || C.water || A.water) return;
    if (g.k === 'ion' && c !== g.ion && a !== g.ion) return; if (g.k === 'type2' && !C.type2) return; if (g.k === 'myst' && !C.myst) return; set.add(c + '|' + a); }));
  if (set.size < g.n) bad(`${l.t}: goal needs ${g.n} salts but only ${set.size} different ones are possible`); }
console.log(`  ${K.LEARN.length} lessons, ${K.MINE.length} levels (${K.MINE.filter(l => l.goal.k === 'order').length} order, ${K.MINE.filter(l => l.show === 'bare').length} no-charge)`);
const fc = K.compound(K.ION['Fe^3+'], K.ION['SO4^2-']);
console.log('  sample chips for Fe2(SO4)3: ' + K.nameChips(fc).map(k => k.k === 'num' ? '(' + k.t + ')' : k.t).join(' | '));
const sample = K.nameQ(K.compound(K.ION['Pb^4+'], K.ION['O^2-']));
console.log('  sample Name it for PbO2: ' + sample.options.join(' | '));
console.log('9. Covalent molecules');
const KM = [['CO', 'carbon monoxide'], ['CO2', 'carbon dioxide'], ['CS2', 'carbon disulfide'], ['CCl4', 'carbon tetrachloride'], ['NO', 'nitrogen monoxide'],
  ['NO2', 'nitrogen dioxide'], ['N2O', 'dinitrogen monoxide'], ['N2O3', 'dinitrogen trioxide'], ['N2O4', 'dinitrogen tetroxide'], ['N2O5', 'dinitrogen pentoxide'],
  ['SO3', 'sulfur trioxide'], ['SF6', 'sulfur hexafluoride'], ['PCl5', 'phosphorus pentachloride'], ['S2Cl2', 'disulfur dichloride'], ['ICl', 'iodine monochloride'],
  ['Cl2O', 'dichlorine monoxide'], ['OF2', 'oxygen difluoride'], ['SiO2', 'silicon dioxide'], ['B2O3', 'diboron trioxide'], ['IF5', 'iodine pentafluoride']];
for (const [f, n] of KM) { const c = K.MOLS[f]; if (!c) bad('molecule missing ' + f); else if (c.name !== n) bad(`${f}: "${c.name}", expected "${n}"`); }
let mtraps = 0;
const trapCheck = (cp, toks, label) => { mtraps++; const g = K.gradeBuild(cp, toks), s2 = K.joinName(toks);
  if (g.ok && s2 !== cp.name) bad(`${cp.text}: "${s2}" graded right (${label})`);
  if (!g.ok && s2 === cp.name) bad(`${cp.text}: right name "${s2}" graded wrong`);
  if (!g.ok && !g.why) bad(`${cp.text}: no reason for "${s2}"`); return g; };
for (const cp of Object.values(K.MOLS)) {
  if (cp.tiles > K.MAXC) bad(cp.text + ' too many atoms');
  const ch = K.nameChips(cp), right = K.rightToks(cp, ch);
  if (K.joinName(right) !== cp.name || !K.gradeBuild(cp, right).ok) { bad(`${cp.text}: right words give "${K.joinName(right)}"`); continue; }
  const v = K.judge(new Map([[cp.C.id, cp.m], [cp.A.id, cp.n]])); if (!v.ok || v.cp.text !== cp.text) bad(`judge ${cp.text}: ${v.slip}`);
  for (const k of ch) if (!right.includes(k)) {
    if (k.k === 'pre') { for (let i = 0; i <= right.length; i++) { const t = right.slice(); t.splice(i, 0, k); trapCheck(cp, t, 'extra ' + k.t); }
      right.forEach((r, i) => { if (r.k === 'pre') { const t = right.slice(); t[i] = k; const g = trapCheck(cp, t, 'swap ' + k.t); if (!g.ok) {} } }); }
    if (k.k === 'an') { const t = right.slice(); t[t.length - 1] = k; const g = trapCheck(cp, t, 'element name'); if (g.slip !== 'ide') bad(`${cp.text}: element-name slip ${g.slip}`); }
  }
  const noPre = right.filter(k => k.k !== 'pre'), g = trapCheck(cp, noPre, 'no prefixes'); if (g.slip !== 'prefix-missing') bad(`${cp.text}: no-prefix slip ${g.slip}`);
  trapCheck(cp, [...right].reverse(), 'reversed');
}
const bad2 = K.judge(new Map([['at:C', 2], ['at:O', 4]])); if (bad2.ok || bad2.slip !== 'cov-unknown') bad('C2O4 should be unknown');
if (K.judge(new Map([['at:N', 1], ['at:O', 1], ['at:S', 1]])).slip !== 'mixed') bad('3 elements should be mixed');
const mix = K.judge(new Map([['Al^3+', 2], ['at:O', 3]])); if (!mix.ok || mix.cp.text !== 'Al2O3' || mix.cp.ta !== 'at:O') bad('Al + 3 O atoms should be Al2O3');
if (K.judge(new Map([['Na^+', 1], ['at:C', 1]])).slip !== 'no-ion') bad('Na + C should be no-ion');
console.log(`  ${Object.keys(K.MOLS).length} molecules (≤${K.MAXC} atoms), ${KM.length} hand-checked names, ${mtraps} trap names`);

console.log('10. Acids and zone pools');
const KA = [['Cl^-', 'HCl', 'hydrochloric acid'], ['S^2-', 'H2S', 'hydrosulfuric acid'], ['SO4^2-', 'H2SO4', 'sulfuric acid'], ['SO3^2-', 'H2SO3', 'sulfurous acid'],
  ['NO3^-', 'HNO3', 'nitric acid'], ['PO4^3-', 'H3PO4', 'phosphoric acid'], ['ClO4^-', 'HClO4', 'perchloric acid'], ['ClO3^-', 'HClO3', 'chloric acid'], ['ClO2^-', 'HClO2', 'chlorous acid'],
  ['ClO^-', 'HClO', 'hypochlorous acid'], ['C2H3O2^-', 'HC2H3O2', 'acetic acid'], ['CO3^2-', 'H2CO3', 'carbonic acid'], ['CN^-', 'HCN', 'hydrocyanic acid'], ['I^-', 'HI', 'hydroiodic acid']];
for (const [a, f, n] of KA) { const cp = K.compound(K.ION['H^+'], K.ION[a]); if (cp.text !== f || cp.name !== n || !cp.acid) bad(`acid ${a}: ${cp.text} "${cp.name}", expected ${f} "${n}"`); }
let atraps = 0;
for (const a of Object.keys(K.ACIDS)) {
  const cp = K.compound(K.ION['H^+'], K.ION[a]), ch = K.nameChips(cp), right = K.rightToks(cp, ch), f = K.ACIDS[a][2];
  if (K.joinName(right) !== cp.name || !K.gradeBuild(cp, right).ok) { bad(`${cp.text}: right words give "${K.joinName(right)}"`); continue; }
  const want = (toks, slip, label) => { atraps++; const g = K.gradeBuild(cp, toks); if (g.ok || g.slip !== slip) bad(`${cp.text}: "${K.joinName(toks)}" gave ${g.ok ? 'ok' : g.slip}, expected ${slip} (${label})`); };
  const hyd = ch.find(k => k.k === 'hyd'), other = ch.find(k => k.k === 'stem' && !right.includes(k)), acid = ch.find(k => k.k === 'acid');
  if (f === 'ide') want(right.filter(k => k !== hyd), 'hydro-missing', 'no hydro'); else want([hyd, ...right], 'hydro-extra', 'extra hydro');
  want(right.map(k => k.k === 'stem' ? other : k), f === 'ide' ? 'ic-ous' : 'ic-ous', 'other stem');
  want([ch.find(k => k.k === 'cat'), ch.find(k => k.k === 'an')], 'acid-ionic', 'hydrogen + anion');
  want(right.filter(k => k !== acid), 'incomplete', 'no acid');
  const v = K.judge(new Map([['H^+', cp.m], [a, 1]])); if (!v.ok || v.cp.name !== cp.name) bad('judge acid ' + cp.text);
  if (cp.m > 1 && K.judge(new Map([['H^+', 1], [a, 1]])).slip !== 'charge') bad('judge acid charge ' + cp.text);
}
for (const l of [...K.LEARN, ...K.MINE].filter(l => l.mol || (l.cat || []).includes('H^+'))) {
  const ps = K.poolPairs(l.cat || [], [...(l.an || []), ...K.levelAtoms(l)], l.mol);
  if (ps.length < 4) bad(l.t + ': only ' + ps.length + ' compounds');
  (l.mol || []).forEach(f => { if (!K.MOLS[f]) bad(l.t + ': unknown molecule ' + f); });
  for (const cp of ps) { if (cp.tiles > (cp.cov ? K.MAXC : K.MAXT)) bad(l.t + ': too big ' + cp.text); if ((l.cat || []).includes('H^+') && !cp.acid) bad(l.t + ': not an acid ' + cp.text);
    const r = K.rightToks(cp, K.nameChips(cp, l.mixed)); if (!K.gradeBuild(cp, r).ok) bad(l.t + ': cannot build ' + cp.name); }
}
console.log(`  ${KA.length} hand-checked acids, ${Object.keys(K.ACIDS).length} acids with tiles, ${atraps} trap names; ${[...K.LEARN, ...K.MINE].filter(l => l.mol || (l.cat || []).includes('H^+')).length} covalent/acid/mixed levels`);
console.log('11. Hydrates');
const KH = [['Cu^2+|SO4^2-', 'CuSO4·5H2O', 'copper(II) sulfate pentahydrate'], ['Ca^2+|Cl^-', 'CaCl2·2H2O', 'calcium chloride dihydrate'], ['Li^+|Cl^-', 'LiCl·H2O', 'lithium chloride monohydrate'],
  ['Ca^2+|NO3^-', 'Ca(NO3)2·4H2O', 'calcium nitrate tetrahydrate'], ['Na^+|C2H3O2^-', 'NaC2H3O2·3H2O', 'sodium acetate trihydrate'], ['Na^+|S2O3^2-', 'Na2S2O3·5H2O', 'sodium thiosulfate pentahydrate'],
  ['Mn^2+|Cl^-', 'MnCl2·4H2O', 'manganese(II) chloride tetrahydrate'], ['Sn^2+|Cl^-', 'SnCl2·2H2O', 'tin(II) chloride dihydrate']];
for (const c of Object.values(K.HYD)) { const want = c.base.html + '·' + (c.hyd > 1 ? c.hyd : '') + 'H<sub>2</sub>O'; if (!c.html.endsWith(want.slice(c.base.html.length)) || /·<sub>/.test(c.html)) bad(`${c.text}: water coefficient shown as ${c.html}`); }
for (const [k, f, n] of KH) { const c = K.HYD[k]; if (!c) bad('hydrate missing ' + k); else if (c.text !== f || c.name !== n) bad(`${k}: ${c.text} "${c.name}", expected ${f} "${n}"`); }
let htraps = 0;
for (const cp of Object.values(K.HYD)) {
  if (cp.tiles > K.MAXH) bad(cp.text + ' too many tiles');
  const ch = K.nameChips(cp), right = K.rightToks(cp, ch), n = cp.hyd;
  if (K.joinName(right) !== cp.name || !K.gradeBuild(cp, right).ok) { bad(`${cp.text}: right words give "${K.joinName(right)}"`); continue; }
  const want = (toks, slips, label) => { htraps++; const g = K.gradeBuild(cp, toks), s2 = K.joinName(toks);
    if (g.ok && s2 !== cp.name) bad(`${cp.text}: "${s2}" graded right (${label})`); if (!g.ok && !g.why) bad(`${cp.text}: no reason (${label})`);
    if (slips && (g.ok || !slips.includes(g.slip))) bad(`${cp.text}: "${s2}" gave ${g.ok ? 'ok' : g.slip}, expected ${slips} (${label})`); };
  const hy = ch.find(k => k.t === 'hydrate'), wt = ch.find(k => k.t === 'water'), pr = right[right.length - 2], other = ch.find(k => k.k === 'pre' && k.t !== pr.t && !right.includes(k));
  want(right.filter(k => k !== hy && k !== pr), ['hyd-missing'], 'no water part');
  want(right.map(k => k === hy ? wt : k), ['hyd-water'], 'water word');
  want(right.filter(k => k !== pr), ['hyd-prefix'], 'no prefix');
  if (other) want(right.map(k => k === pr ? other : k), ['hyd-prefix'], 'wrong prefix');
  want([hy, ...right.filter(k => k !== hy)], null, 'hydrate first');
  const base = K.rightToks(cp.base, K.nameChips(cp.base));
  for (const k of ch) if (!right.includes(k) && k.k !== 'pre' && k.k !== 'hy') { const t = right.slice(); const i = t.findIndex(x => x.k === k.k); if (i >= 0) { t[i] = k; want(t, null, 'salt trap ' + k.t); } }
  const cnt = new Map([[cp.C.id, cp.m], [cp.A.id, cp.n], ['H2O', n]]), v = K.judge(cnt);
  if (!v.ok || v.cp.key !== cp.key) bad(`judge ${cp.text}: ${v.slip}`);
  const v2 = K.judge(new Map([[cp.C.id, cp.m], [cp.A.id, cp.n], ['H2O', n + 1]])); if (v2.ok || v2.slip !== 'hyd-count') bad(`judge ${cp.text} +1 water: ${v2.slip}`);
  const v3 = K.judge(new Map([[cp.C.id, cp.m], [cp.A.id, cp.n]])); if (!v3.ok || v3.cp.hyd) bad(`judge ${cp.text} no water should be the plain salt`);
}
if (K.judge(new Map([['H2O', 3]])).slip !== 'water-only') bad('water only');
/* v1.4: a prefix in the salt part of a hydrate name gets a hydrate reason (hydrates do use a prefix, on hydrate) */
{ const cp = K.HYD['Ca^2+|Cl^-'], ch = K.nameChips(cp), right = K.rightToks(cp, ch), di = ch.find(k => k.k === 'pre' && k.t === 'di');
  const g = K.gradeBuild(cp, [right[0], di, ...right.slice(1)]); if (g.ok || g.slip !== 'prefix' || !/hydrate/.test(g.why)) bad('hydrate salt-part prefix: ' + (g.slip || 'ok') + ' ' + (g.why || ''));
  const wt = ch.find(k => k.t === 'water'), g2 = K.gradeBuild(cp, [...right.slice(0, -1), wt, right[right.length - 1]]); if (g2.ok || g2.slip !== 'hyd-water') bad('two water words: ' + (g2.slip || 'ok'));
  if (/only for covalent/.test(K.gradeBuild(K.compound(K.ION['Ca^2+'], K.ION['Cl^-']), [ch.find(k => k.t === 'di'), right[0], right[1]]).why)) bad('prefix reason says prefixes are only for covalent names (hydrates use one)'); }
{ const v = K.judge(new Map([['Na^+', 1], ['Cl^-', 1], ['H2O', 2]])); if (v.why.length > 160) bad('hyd-none reason too long for the meter: ' + v.why.length + ' chars'); }
if (K.judge(new Map([['Na^+', 1], ['Cl^-', 1], ['H2O', 2]])).slip !== 'hyd-none') bad('NaCl·2H2O should be hyd-none');
if (K.judge(new Map([['Ca^2+', 1], ['Cl^-', 1], ['H2O', 2]])).slip !== 'charge') bad('CaCl·2H2O should be a charge slip');
for (const l of [...K.LEARN, ...K.MINE].filter(l => l.hyd)) { const ps = K.hydPairs(l); if (ps.some(x => !x)) bad(l.t + ': unknown hydrate'); if (l.goal.k !== 'order') bad(l.t + ': hydrate levels must be order levels'); if (ps.length < 4) bad(l.t + ': only ' + ps.length); }
console.log(`  ${Object.keys(K.HYD).length} hydrates (≤${K.MAXH} tiles), ${KH.length} hand-checked names, ${htraps} trap names; ${[...K.LEARN, ...K.MINE].filter(l => l.hyd).length} hydrate levels`);
console.log('12. Formula choices, saved mistakes, Skill Check, puzzles');
{const all = [];
 Object.values(K.ION).filter(i => i.cat && !i.myst && !i.atom).forEach(C => Object.values(K.ION).filter(i => !i.cat && !i.atom && !i.water).forEach(A => { if (C.h && !K.ACIDS[A.id]) return; if (K.tilesFor(C, A) <= K.MAXT) all.push(K.compound(C, A)); }));
 all.push(...Object.values(K.MOLS), ...Object.values(K.HYD));
 for (const cp of all) {
  const q = K.formulaQ(cp), ts = q.options.map(o => o.t);
  if (q.options.length !== 4 || new Set(ts).size !== 4) bad(`formula choices for ${cp.text}: ${ts.join(' | ')}`);
  if (q.options[0].t !== cp.text || q.options[0].h !== cp.html) bad(`formula choices for ${cp.text}: right answer missing`);
  q.options.slice(1).forEach(o => { if (!o.why || !o.slip) bad(`formula choice ${o.t} for ${cp.text} has no reason or slip`); if (!o.h || /undefined/.test(o.h + o.why)) bad(`formula choice ${o.t} for ${cp.text} is broken`); });
  const back = K.cpFromKey(cp.key); if (!back || back.text !== cp.text || back.name !== cp.name) bad(`key ${cp.key} does not come back as ${cp.text}`);
  const k = K.kindOf(cp); ['Ionic', 'Covalent', 'Acid'].forEach(p => { const w = K.kindWhy(cp, p); if ((p === k) !== !w) bad(`kindWhy ${cp.text} ${p}`); });
 }
 /* hand-checked wrong formulas: each is a real slip */
 const FQ = [['Fe^3+', 'O^2-', 'Fe3O', 'numeral-sub'], ['Ca^2+', 'OH^-', 'CaOH2', 'brackets'], ['Mg^2+', 'O^2-', 'Mg2O2', 'ratio'], ['Cu^+', 'Cl^-', 'CuCl2', 'numeral-wrong'], ['H^+', 'SO4^2-', 'H2SO3', 'acid-ending'], ['H^+', 'NO3^-', 'HNO2', 'acid-ending']];
 for (const [c, a, t, sl] of FQ) { const o = K.formulaQ(K.compound(K.ION[c], K.ION[a])).options.find(x => x.t === t); if (!o || o.slip !== sl) bad(`expected wrong choice ${t} (${sl}) for ${c} + ${a}`); }
 for (const k of ['mol:N2O5', 'mol:CO']) { const o = K.formulaQ(K.MOLS[k.slice(4)]).options; if (o.length !== 4) bad('covalent formula choices ' + k); }
 for (const course of Object.keys(K.SKILL)) for (let i = 0; i < 300; i++) {
  const qs = K.skillQs(course); if (qs.length !== 10 || new Set(qs.map(q => q.cp.key)).size !== 10) bad(`skill check ${course}: not 10 different questions`);
  qs.forEach(q => { if (q.topic !== (q.cp.hyd ? 'Hydrates' : q.cp.cov ? 'Covalent (prefixes)' : q.cp.acid ? 'Acids' : (q.cp.C.poly || q.cp.A.poly) ? 'Polyatomic ions' : q.cp.C.type2 ? 'Type II (Roman numeral)' : 'Type I (fixed charge)')) bad(`skill check topic ${q.topic} for ${q.cp.text}`);
   if (!K.gradeBuild(q.cp, K.rightToks(q.cp, K.nameChips(q.cp, q.cls))).ok) bad(`skill check: cannot build ${q.cp.name}`); });
 }
 if (Object.values(K.SKILL).some(set => set.some(([t]) => !K.GEN[t]))) bad('skill check topic without a maker');
 /* every slip that comes back can find a new compound of the same kind */
 const homes = { 'numeral-missing': 'Type II (Roman numeral)', 'numeral-sub': 'Type II (Roman numeral)', 'numeral-extra': 'Type I (fixed charge)', prefix: 'Type I (fixed charge)', ide: 'Type I (fixed charge)', anion: 'Polyatomic ions', brackets: 'Polyatomic ions', ratio: 'Type II (Roman numeral)', 'acid-ending': 'Acids', 'ic-ous': 'Acids', 'hydro-missing': 'Acids', 'mono-first': 'Covalent (prefixes)', 'prefix-first': 'Covalent (prefixes)', 'prefix-swap': 'Covalent (prefixes)' };
 for (const [sl, t] of Object.entries(homes)) { let n = 0; for (let i = 0; i < 300; i++) if (K.SLIPFIT[sl](K.GEN[t]())) n++; if (n < 15) bad(`slip ${sl}: only ${n}/300 ${t} compounds fit`); }
 /* Puzzle Vault: known ions, can be cleared, has at least one dead end, ids unique */
 const pids = new Set();
 for (const p of K.PUZZLES) {
  if (pids.has(p.id)) bad('puzzle id twice: ' + p.id); pids.add(p.id);
  if (p.rows.length !== 6 || p.rows.some(r => r.length !== 6)) bad(p.t + ': board is not 6×6');
  const g = K.pzGrid(p); if (g.flat().some(x => x === undefined || (x && !K.ION[x]))) bad(p.t + ': unknown tile');
  for (let c = 0; c < 6; c++) { for (let r = 5, hole = false; r >= 0; r--) { if (!g[r][c]) hole = true; else if (hole) bad(`${p.t}: tile floating in column ${c + 1}`); } }
  const b = { n: 200000 }, sol = K.pzSolve(g, null, b); if (!sol) bad(p.t + ': cannot be cleared');
  const firsts = K.pzMoves(g), dead = firsts.filter(m => !K.pzSolve(K.pzApply(g, m.cells))).length; if (!dead) bad(p.t + ': no wrong first move (too easy)');
  p.sol = sol ? sol.map(m => m.cp.text).join(' → ') : '—'; p.dead = `${dead}/${firsts.length}`;
 }
 /* 📅 Today's Vault: 120 days from 2027-01-04: same board every time, can be cleared, no floating tiles, known ions, right weekday tier */
 let dFall = 0, dSlow = 0; const dKinds = {}; const d0 = new Date(2027, 0, 4);
 for (let i = 0; i < 120; i++) { const d = new Date(d0); d.setDate(d.getDate() + i); const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  for (const course of d.getDay() === 0 ? ['3A', '1A'] : ['3A']) {
  const t0 = Date.now(), p = K.pzDaily(ds, course); if (Date.now() - t0 > 2500) dSlow++; if (JSON.stringify(p) !== JSON.stringify(K.pzDaily(ds, course))) bad('daily vault not the same twice: ' + ds);
  const want = d.getDay() === 0 && course === '1A' ? 5 : [1, 0, 1, 3, 2, 2, 4][d.getDay()]; if (p.tier !== want || K.dailyTier(ds, course) !== want) bad(`daily vault wrong tier: ${ds} ${course}`); if (p.dead === undefined) dFall++; dKinds[p.tier] = (dKinds[p.tier] || 0) + 1;
  const g = K.pzGrid(p); if (g.flat().some(x => x === undefined || (x && !K.ION[x]))) bad('daily vault unknown tile: ' + ds);
  for (let c = 0; c < 6; c++) for (let r = 5, hole = false; r >= 0; r--) { if (!g[r][c]) hole = true; else if (hole) bad('daily vault floating tile: ' + ds); }
  if (!K.pzSolve(g, null, { n: 200000 })) bad('daily vault cannot be cleared: ' + ds); } }
 if (dFall > 4) bad(`daily vault fell back to a hand-built board on ${dFall}/120 days`); if (dSlow) bad(`daily vault slow on ${dSlow} days`);
 if (Object.keys(dKinds).length !== K.DAILY_SETS.length) bad('daily vault: not every kind of board came up');
 console.log(`  📅 daily vault: 120 days (+ CHEM 1A Sundays), ${dFall} used a hand-built board; kinds ${K.DAILY_SETS.map((s, i) => s.t + ' ' + (dKinds[i] || 0)).join(', ')}`);
 console.log(`  ${all.length} formulas with 4 choices; ${FQ.length} hand-checked wrong formulas; 600 skill checks; ${K.PUZZLES.length} puzzles`);
 K.PUZZLES.forEach(p => console.log(`  ${p.id} ${p.t}: ${p.sol}  (dead first moves ${p.dead})`));
}
console.log(fails ? `\n${fails} problem(s)` : '\nAll checks passed');
process.exit(fails ? 1 : 0);
