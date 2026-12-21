// Badge IQ checks. Run: node tests/run.mjs   (no dependencies)
// 1. data sanity  2. tier engine vs 2KMyPLAYER's GOAT badge lists  3. optimiser respects budgets and rules
import { readFileSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const D = JSON.parse(readFileSync(new URL('src/data.json', root)));
const ENGINE = new Function(readFileSync(new URL('src/engine.js', root), 'utf8') + ';return ENGINE')();
const E = ENGINE(D), B = D.badges;
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; if (fails <= 40) console.log('FAIL', msg); } };

// 1. data
ok(D.attrs.length === 21 && D.cats.length === 6, 'attrs/cats shape');
ok(B.length >= 50, 'badge count ' + B.length);
const names = new Set();
for (const b of B) {
  ok(!names.has(b.n), 'duplicate badge ' + b.n); names.add(b.n);
  ok(Number.isInteger(b.c) && b.c >= 0 && b.c < 6, b.n + ' category');
  ok(b.cost.length === 5 && b.cost.every((x, k) => k === 0 || x >= b.cost[k - 1]), b.n + ' token costs rise with tier');
  ok(b.req.length > 0 && b.req.every(q => q.length === 5 && q[0] >= 0 && q[0] < 21), b.n + ' requirements');
  ok(b.cap.length === 20 && b.lo <= b.hi, b.n + ' height caps/range');
  ok(b.pops.length === 5 && b.pops.every(x => x >= 0), b.n + ' pops');
  ok(b.to.every(j => j >= 0 && j < B.length && j !== B.indexOf(b)), b.n + ' reaction links');
}
ok(D.goats.length >= 29, 'goat count');
for (const g of D.goats) {
  ok(g.r.length === 21 && g.steps.length === 21 && g.slots.length === 6 && g.tokens.length === 6, g.name + ' shape');
  ok(g.r.every(x => x >= 25 && x <= 99), g.name + ' ratings 25-99');
}

// 2. tier engine
const exp = JSON.parse(readFileSync(new URL('tests/goat_tiers.json', root))).builds;
let tiers = 0, bad = 0;
for (const g of D.goats) {
  const want = exp[g.name]; ok(!!want, 'expected tiers for ' + g.name); if (!want) continue;
  B.forEach(b => { tiers++; const got = E.tierOf(b, g.r, g.h), w = want[b.n] ?? 0; if (got !== w) { bad++; ok(false, `${g.name} ${b.n}: engine ${got}, 2KMyPLAYER ${w}`); } });
}
console.log(`tier engine: ${tiers - bad}/${tiers} badge tiers match`);

// 3. optimiser
const z = n => Array(n).fill(0);
let runs = 0;
D.goats.forEach((g, gi) => {
  for (let mode = 0; mode < 4; mode++) {
    const style = (gi + mode * 5) % E.STYLES.length;
    const st = { style, style2: mode === 2 ? (style + 3) % E.STYLES.length : -1, mode, quality: mode === 3, h: g.h, r: g.r.slice(), steps: g.steps, done: z(21), plan: z(21),
      slots: g.slots, tokens: g.tokens, bonusS: 8, bonusT: 8, p1: 6, p2: mode === 1 ? 2 : 0, pins: {}, pairs: [] };
    const tag = `${g.name} ${E.MODES[mode]} ${E.STYLES[style][0]}`;
    let o; try { o = E.optimise(st); } catch (e) { ok(false, tag + ' threw ' + e.message); continue; }
    runs++;
    for (let c = 0; c < 6; c++) {
      ok(o.spend[0][c] <= o.total[0][c], `${tag}: ${D.cats[c]} slots ${o.spend[0][c]}/${o.total[0][c]}`);
      ok(o.spend[1][c] <= o.total[1][c], `${tag}: ${D.cats[c]} tokens ${o.spend[1][c]}/${o.total[1][c]}`);
    }
    ok(o.total[0].reduce((a, b) => a + b) - g.slots.reduce((a, b) => a + b) <= 8, tag + ': bonus slots used at most once');
    B.forEach((b, i) => ok(o.equip[i] <= o.c.m[i], `${tag}: ${b.n} above the tier the build unlocks`));
    const used = new Set();
    for (const p of o.pairs) if (p) {
      ok(!used.has(p.f) && (p.t < 0 || !used.has(p.t)), tag + ': badge used in two pairs'); used.add(p.f); if (p.t >= 0) used.add(p.t);
      ok(p.t < 0 || B[p.f].to.includes(p.t), `${tag}: ${B[p.f].n} -> ${B[p.t]?.n} is not a real pairing`);
      ok(p.t < 0 || (g.h >= B[p.t].lo && g.h <= B[p.t].hi), `${tag}: reaction outside its height range`);
    }
    const same = E.optimise(st); ok(same.score === o.score, tag + ': same input gives same answer');
  }
});
console.log(`optimiser: ${runs} builds x modes x styles checked`);
// 3b. build specialization rewards: the goal-10 +2 slot only fuses that discipline, and its cap breakers stay in that discipline or Free Throw
const GROUPS = [[0, 1, 2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 12, 13, 14], [15, 16], [17, 18, 19, 20]];
D.goats.forEach((g, gi) => {
  for (let sp = 0; sp < 6; sp++) {
    const st = { r: g.r, h: g.h, steps: g.steps, done: Array(21).fill(0), plan: Array(21).fill(0), slots: g.slots, tokens: g.tokens, bonusS: 2, bonusT: 9, p1: 4, p2: 1, mode: 0, style: sp === 1 ? 1 : 11, style2: -1, pins: {}, pairs: [], spec: sp, specGoal: 10 };
    const o = E.optimise(st);
    ok(!o.pairs[0] || B[o.pairs[0].f].c === sp, `${g.name}: ${D.cats[sp]} +2 slot fuses ${o.pairs[0] && B[o.pairs[0].f].n}`);
    const allow = [...new Set([...GROUPS[sp], 7])], a = E.advise(st, 2, allow);
    ok(a.plan.every((v, i) => !v || allow.includes(i)) && a.plan.reduce((x, y) => x + y) <= 2, `${g.name}: ${D.cats[sp]} cap breakers stay in ${D.cats[sp]}`);
  }
});
// 3c. role answers: picking defensive boards favours defensive rebounding badges over offensive ones, and "Not much" drops an area
{
  const st0 = { style: 8, style2: -1, mode: 0 }, w0 = E.weights(st0), wd = E.weights({ ...st0, focus: { reb: '1' } }), wn = E.weights({ ...st0, focus: { sht: 'none' } });
  const I = n => E.idx[n];
  ok(wd[I('Boxout Boss')] >= w0[I('Boxout Boss')] && wd[I('Crasher')] < w0[I('Crasher')] && wd[I('Breaker')] < wd[I('Possession Closer')], 'defensive boards favour Boxout Boss and Possession Closer over Crasher and Breaker');
  ok(wn[I('Set and Fire')] < w0[I('Set and Fire')] + 1e-9 && wn[I('Deadeye')] <= w0[I('Deadeye')], '"Not much" shooting lowers shooting badges');
  for (const [, , opts, shared] of E.AREAS) for (const n of [...opts.flatMap(o => o[1]), ...shared]) ok(E.idx[n] != null, 'role badge exists: ' + n);
  const g = D.goats.find(x => x.pos === 'C'), base = { r: g.r, h: g.h, steps: g.steps, done: Array(21).fill(0), plan: Array(21).fill(0), slots: g.slots, tokens: g.tokens, bonusS: 4, bonusT: 4, p1: 4, p2: 0, mode: 0, style: 8, style2: -1, pins: {}, pairs: [] };
  const o = E.optimise({ ...base, focus: { reb: '1' } }), o2 = E.optimise({ ...base, focus: { reb: '0' } });
  ok((o.equip[I('Boxout Boss')] || o.equip[I('Possession Closer')]) && (o2.equip[I('Breaker')] || o2.equip[I('Crasher')]), g.name + ': rebounding answers change the loadout');
}
// 3b. community ratings: every rating names a real badge, a tier, a reason and known sources; top picks win
{
  const I = n => E.idx[n], cm = D.community, srcs = new Set(cm.sources.map(x => x[0]));
  ok(cm.sources.every(x => x.length === 5 && /^https?:\/\//.test(x[4])), 'community sources have name, title, date, link');
  for (const [n, [t, why, src]] of Object.entries(cm.badges)) {
    ok(I(n) != null, 'rated badge exists: ' + n); ok('SABC'.includes(t) && t.length === 1, n + ' rating tier');
    ok(why.length > 15 && src.length > 0 && src.every(k => srcs.has(k)), n + ' rating has a reason and sources');
  }
  const g = D.goats.find(x => /Edwards/.test(x.name));
  let miss = 0, tot = 0;
  for (const mode of [0, 1, 2]) for (const p1 of [0, 2, 4, 6]) for (const bon of [0, 8]) for (const style2 of [-1, 0, 3, 4]) for (const fin of ['0,1', '0', '']) for (const quality of [false, true]) {
    const o = E.optimise({ r: g.r, h: g.h, steps: g.steps, done: Array(21).fill(0), plan: Array(21).fill(0), slots: g.slots, tokens: g.tokens, bonusS: bon, bonusT: bon, p1, p2: 0, mode, style: 2, style2, quality, pins: {}, pairs: [], focus: fin ? { fin } : {} });
    tot++; if (!o.equip[I('Posterizer')]) miss++;
  }
  ok(miss / tot < .03, `AE slasher (dunks or no answer) equips Posterizer in ${tot - miss}/${tot} setups`);
  const st = { r: g.r, h: g.h, steps: g.steps, done: Array(21).fill(0), plan: Array(21).fill(0), slots: g.slots, tokens: g.tokens, bonusS: 8, bonusT: 8, p1: 4, p2: 0, mode: 2, style: 2, style2: -1, pins: {}, pairs: [], focus: { fin: '0', reb: 'none' } };
  const w = E.why(st, I('Posterizer')), wd = E.why(st, I('Dimer')), wc = E.why(st, I('Crasher'));
  ok(w.style === 'core' && w.comm[0] === 'S' && w.role.some(r => r[1] === 'yes') && Math.abs(w.w - E.weights(st)[I('Posterizer')]) < 1e-9, 'why() explains Posterizer: core, S, picked role, same score as the optimiser');
  ok(wd.mode < 1 && wc.role.some(r => r[1] === 'none'), 'why() shows mode and Not much adjustments');
}
// 3c. benchmark: real loadouts (tests/real_loadouts.json). Same build and answers -> mostly the same badges, every slot used.
{
  const R = JSON.parse(readFileSync(new URL('tests/real_loadouts.json', root))).loadouts;
  for (const L of R) {
    const g = D.goats.find(x => x.name === L.goat), done = Array(21).fill(0);
    for (const [a, boost] of Object.entries(L.caps)) { const k = D.attrs.indexOf(a); let s = 0, n = 0; while (s < boost && n < g.steps[k].length) s += g.steps[k][n++]; done[k] = n; ok(s === boost, `${L.who}: cap breakers on ${a} add up`); }
    const st = { r: g.r, h: g.h, steps: g.steps, done, plan: Array(21).fill(0), slots: g.slots, tokens: g.tokens, bonusS: L.bonusS, bonusT: L.bonusT, p1: L.p1, p2: L.p2, mode: L.mode, style: L.style, style2: L.style2, pins: Object.fromEntries(L.never.map(n => [n, -1])), pairs: [], focus: L.focus };
    const o = E.optimise(st), got = new Set(B.map((b, i) => i).filter(i => o.equip[i] || o.role[i]));
    const match = L.badges.filter(n => got.has(E.idx[n])).length;
    console.log(`benchmark ${L.who}: ${match}/${L.badges.length} badges match, ${got.size} equipped`);
    ok(match >= L.minMatch, `${L.who}: at least ${L.minMatch} of ${L.badges.length} badges match (got ${match})`);
    ok(got.size === L.badges.length, `${L.who}: every slot is used (${got.size}/${L.badges.length})`);
  }
}
// 3d. tested tier curves: rise with tier, end at 1
for (let i = 0; i < B.length; i++) { const s = E.SHAPE[i]; if (!s) continue; ok(s[0] === 0 && Math.abs(s[5] - 1) < 1e-9 && s.every((v, t) => !t || v >= s[t - 1] - 1e-9), B[i].n + ' tested curve rises to 1'); }
ok(E.SHAPE[E.idx['Set and Fire']][1] > .4, 'Set and Fire Bronze is worth more than the default curve (test shows half the gain)');
// 4. version numbers agree everywhere (app page, Android app, version.json, README download link)
const V = readFileSync(new URL('src/ui.js', root), 'utf8').match(/const VERSION = '([^']+)'/)[1];
const vj = JSON.parse(readFileSync(new URL('version.json', root)));
const man = readFileSync(new URL('android/AndroidManifest.xml', root), 'utf8').match(/versionName="([^"]+)"/)[1];
const readme = readFileSync(new URL('README.md', root), 'utf8');
ok(vj.versionName === V && man === V, `versions agree: page ${V}, version.json ${vj.versionName}, Android ${man}`);
ok(vj.apk === `BadgeIQ27-v${V}.apk` && readme.includes(vj.apk), 'README links the current APK ' + vj.apk);
console.log(fails ? `${fails} of ${checks} checks FAILED` : `all ${checks} checks passed`);
process.exit(fails ? 1 : 0);
