// Badge IQ engine: tiers, playstyle weights, loadout optimiser, synergy search, cap breaker adviser.
const ENGINE = (D) => {
 const B = D.badges, A = D.attrs, NB = B.length, CATS = D.cats;
 const idx = Object.fromEntries(B.map((b, i) => [b.n, i]));
 const TV = [0, 1, 1.75, 2.4, 2.95, 3.4];          // value of Off, Bronze, Silver, Gold, HoF, Legend
 const TVQ = [0, .55, 1.3, 2.2, 3, 3.7];         // 'fewer, higher tiers' preference
 const MODES = ['Rec', '3v3', '2v2', '1v1'];
 // Tested tier curves (data.json "tests", nba2klab): for a tested badge, how much of its Legend gain each tier gives,
 // e.g. Set and Fire gives 52% of it at Bronze. Mixed 70/30 with the default curve to damp test noise, kept rising.
 const PRIOR = TV.map(x => x / TV[5]);
 const SHAPE = B.map(b => {
  const x = (D.tests || {})[b.n]; if (!x || !x.v || x.v.length !== 6) return null;
  const g = x.v.map(v => (x.lower ? x.v[0] - v : v - x.v[0])); if (!(g[5] > 0)) return null;
  let hi = 0; return g.map((v, t) => { hi = Math.max(hi, v / g[5]); return t ? .7 * Math.min(1, hi) + .3 * PRIOR[t] : 0; });
 });
 const tvOf = (base, i) => SHAPE[i] ? base.map((v, t) => t ? v * SHAPE[i][t] / PRIOR[t] : 0) : base;

 // Playstyles: core badges weigh 10, strong 7, useful 4, the rest 1.
 const STYLES = [
  ['Three-level scorer', ['Smooth Operator','Deadeye','Ankle Assassin','Handles for Days','Limitless Range','Lightning Launch','Float Game'], ['Unpluckable','Strong Handle','Arc Cadence','Quick Trigger','Layup Mixmaster','Static Middy','Aerial Wizard'], ['Physical Finisher','Posterizer','Pace','Set and Fire','Mini Marksman','Slippery Off-Ball']],
  ['Catch-and-shoot sniper', ['Set and Fire','Deadeye','Limitless Range','Static Middy'], ['Arc Cadence','Quick Trigger','Mini Marksman','Slippery Off-Ball','Smooth Operator'], ['Work Horse','Flash','Unpluckable','Float Game']],
  ['Slasher', ['Posterizer','Layup Mixmaster','Float Game','Lightning Launch','Physical Finisher','Aerial Wizard'], ['Strong Handle','Handles for Days','Pace','Unpluckable','Slippery Off-Ball','Pogo Stick','Bruiser'], ['Ankle Assassin','Rise Up','Crasher','Flash','Ghost Stepper']],
  ['Playmaker', ['Dimer','Versatile Visionary','Bail Out','Break Starter','Handles for Days','Unpluckable'], ['Ankle Assassin','Lightning Launch','Pace','Strong Handle','Mini Marksman','Deadeye'], ['Float Game','Layup Mixmaster','Interceptor','Smooth Operator']],
  ['Lockdown defender', ['Seatbelt','Pick Dodger','Ankle Braces','Challenger','Glove','Interceptor'], ['Immovable Enforcer','Off-Ball Pest','Work Horse','Flash','Bruiser','High-Flying Denier'], ['Slippery Off-Ball','Pogo Stick','Break Starter','Sync Snatcher']],
  ['3-and-D wing', ['Set and Fire','Deadeye','Interceptor','Challenger','Off-Ball Pest','Glove'], ['Limitless Range','Ankle Braces','Pick Dodger','Seatbelt','Static Middy','Slippery Off-Ball'], ['Work Horse','Immovable Enforcer','Arc Cadence','Flash']],
  ['Post scorer', ['Post Fade Phenom','Hook Specialist','Post Spin Catalyst','Post Powerhouse','Paint Prodigy','Ghost Stepper'], ['Brick Wall','Bruiser','Rise Up','Static Middy','Physical Finisher','Unpluckable'], ['Breaker','Boxout Boss','Dimer','Wall Up']],
  ['Rim protector', ['High-Flying Denier','Paint Patroller','Wall Up','Post Lockdown','Boxout Boss','Pogo Stick'], ['Brick Wall','Possession Closer','Immovable Enforcer','Off-Ball Pest','Work Horse','Challenger'], ['Rise Up','Sync Snatcher','Breaker','Bruiser','Interceptor']],
  ['Glass cleaner', ['Boxout Boss','Breaker','Crasher','Possession Closer','Sync Snatcher','Pogo Stick'], ['Rise Up','Brick Wall','Work Horse','Paint Patroller','Break Starter','Physical Finisher'], ['Post Lockdown','Wall Up','Bruiser','High-Flying Denier']],
  ['Stretch big', ['Set and Fire','Deadeye','Limitless Range','Static Middy','Post Fade Phenom','Boxout Boss'], ['Brick Wall','Paint Patroller','Wall Up','High-Flying Denier','Smooth Operator','Possession Closer'], ['Quick Trigger','Pogo Stick','Rise Up','Post Lockdown']],
  ['Two-way slasher', ['Posterizer','Layup Mixmaster','Interceptor','Challenger','Lightning Launch','Glove'], ['Physical Finisher','Aerial Wizard','Strong Handle','Ankle Braces','Pick Dodger','Off-Ball Pest'], ['Float Game','Handles for Days','Work Horse','Seatbelt','Flash']],
  ['All-rounder', [], [], []]
 ];
 // Role questions: one per area, pick any options that fit (or "Not much"). Picked options' badges rise to at least 7,
 // options left out drop to 30%, shared badges rise when anything is picked, and "Not much" drops the whole area to 30%.
 const AREAS = [
  ['reb', 'Rebounding', [['Offensive boards', ['Breaker', 'Crasher']], ['Defensive boards', ['Boxout Boss', 'Possession Closer']]], ['Sync Snatcher']],
  ['def', 'Defense', [['On the ball', ['Challenger', 'Ankle Braces', 'Pick Dodger', 'Glove', 'Seatbelt', 'Immovable Enforcer']], ['Inside and rim', ['Paint Patroller', 'Post Lockdown', 'Wall Up', 'High-Flying Denier']]], ['Interceptor', 'Off-Ball Pest']],
  ['fin', 'Finishing', [['Dunks', ['Posterizer', 'Rise Up', 'Aerial Wizard']], ['Layups and floaters', ['Layup Mixmaster', 'Float Game', 'Physical Finisher']], ['Post moves', ['Post Spin Catalyst', 'Hook Specialist', 'Post Powerhouse', 'Post Fade Phenom', 'Ghost Stepper']]], ['Paint Prodigy']],
  ['sht', 'Shooting', [['Catch and shoot', ['Set and Fire', 'Static Middy']], ['Off the dribble and moving', ['Smooth Operator', 'Arc Cadence']], ['Quick, no-dip release', ['Quick Trigger']], ['Deep range', ['Limitless Range']]], ['Deadeye', 'Mini Marksman']],
  ['pm', 'Playmaking', [['Ball handler', ['Ankle Assassin', 'Handles for Days', 'Strong Handle', 'Unpluckable', 'Lightning Launch', 'Pace']], ['Passer', ['Dimer', 'Versatile Visionary', 'Bail Out', 'Break Starter']], ['Off the ball', ['Slippery Off-Ball', 'Flash']]], []]
 ];
 function focusAdj(w, focus) {
  if (!focus) return w;
  const out = w.slice(), at = n => idx[n];
  for (const [id, , opts, shared] of AREAS) {
   const f = focus[id]; if (!f) continue;
   if (f === 'none') { for (const [, l] of opts) for (const n of l) if (at(n) != null) out[at(n)] *= .3; for (const n of shared) if (at(n) != null) out[at(n)] *= .3; continue; }
   const on = new Set(String(f).split(',').map(Number)); if (!on.size) continue;
   opts.forEach(([, l], k) => { for (const n of l) { const i = at(n); if (i == null) continue; if (on.has(k)) out[i] = Math.max(out[i], 7); else out[i] *= .3; } });
   for (const n of shared) if (at(n) != null) out[at(n)] = Math.max(out[at(n)], 7);
  }
  return out;
 }
 const styleW = STYLES.map(([, a, b, c]) => B.map(x => a.includes(x.n) ? 10 : b.includes(x.n) ? 7 : c.includes(x.n) ? 4 : (STYLES.length && !a.length ? 5 : 1)));
 // Mode multipliers: badges that need team-mates count for little in 1v1 and a bit less in 2v2.
 const team = { 'Dimer': [1.1, 1, .8, .05], 'Versatile Visionary': [1.1, .9, .7, .05], 'Bail Out': [1.1, 1, .8, .05], 'Break Starter': [1.1, .85, .6, .05], 'Off-Ball Pest': [1.1, 1, .85, .1], 'Slippery Off-Ball': [1.1, 1, .85, .1], 'Pick Dodger': [1.1, 1, .9, .15], 'Interceptor': [1.1, 1, .9, .25], 'Sync Snatcher': [1, 1, .9, .3], 'Set and Fire': [1.05, 1, 1, .6], 'Paint Patroller': [1.05, 1, .9, .6] };
 const modeMult = (m) => B.map(b => team[b.n] ? team[b.n][m] : 1);
 // Community rating (data.json "community", from 2K27 badge guides): within a style, higher-rated badges win ties with
 // cheaper ones. S x1.5, A x1.3, B x1.12, not rated x1, C x0.8.
 const COMM_X = { S: 1.5, A: 1.3, B: 1.12, C: .8 };
 const COMM = B.map(b => (D.community?.badges || {})[b.n] || null);
 const commMult = B.map((b, i) => COMM[i] ? COMM_X[COMM[i][0]] : 1);

 const ft = h => `${Math.floor(h / 12)}'${h % 12}"`;
 const sum = a => a.reduce((s, x) => s + x, 0);
 const ratings = st => st.r.map((v, i) => Math.min(99, v + sum(st.steps[i].slice(0, (st.done[i] || 0) + (st.plan[i] || 0)))));
 function tierOf(b, r, h) {
  if (h < b.lo || h > b.hi) return 0;
  for (let t = 4; t > 0; t--) {
   const ok = b.req.map(q => r[q[0]] >= q[t]);
   if (b.all ? ok.every(Boolean) : ok.some(Boolean)) return t;
  }
  return 0;
 }
 const tiers = (r, h) => B.map(b => tierOf(b, r, h));
 const act = p => 1 - p / (p + 4); // share of a game a reaction spends boosted, given its fuse's pop count

 function weights(st) {
  const a = styleW[st.style], b = st.style2 >= 0 ? styleW[st.style2] : null, mm = modeMult(st.mode);
  return focusAdj(B.map((x, i) => (b ? a[i] * .65 + b[i] * .35 : a[i])), st.focus).map((v, i) => v * mm[i] * commMult[i]);
 }
 // Why a badge scores what it does for this setup: style fit, role answers, mode, community rating.
 function why(st, i) {
  const lvl = k => { const s = STYLES[k]; return s[1].includes(B[i].n) ? 'core' : s[2].includes(B[i].n) ? 'strong' : s[3].includes(B[i].n) ? 'useful' : s[1].length ? 'other' : 'all'; };
  const role = [];
  for (const [id, , opts, shared] of AREAS) {
   const f = st.focus?.[id]; if (!f) continue;
   if (f === 'none') { if (opts.some(([, l]) => l.includes(B[i].n)) || shared.includes(B[i].n)) role.push([id, 'none']); continue; }
   const on = new Set(String(f).split(',').map(Number));
   opts.forEach(([l, ns], k) => { if (ns.includes(B[i].n)) role.push([id, on.has(k) ? 'yes' : 'no', l]); });
   if (shared.includes(B[i].n)) role.push([id, 'shared']);
  }
  const w = weights(st)[i];
  return { style: lvl(st.style), style2: st.style2 >= 0 ? lvl(st.style2) : null, role, mode: modeMult(st.mode)[i], comm: COMM[i], cx: commMult[i], w };
 }

 // ---------- optimiser ----------
 // ctx: {m: natural tiers, w: weights, pops: fuse pops in this mode, S,T: base slots/tokens per category, BS,BT: bonus, boosts, pins:{i:tier|-1}, manual:[[f,r]|null]}
 function makeCtx(st) {
  const r = ratings(st), m = tiers(r, st.h), w = weights(st);
  const pins = {};
  for (const [n, t] of Object.entries(st.pins || {})) if (idx[n] != null) pins[idx[n]] = t;
  const boosts = [...Array(st.p2 | 0).fill(2), ...Array(st.p1 | 0).fill(1)];
  // a specialization's goal-10 +2 slot only takes a fuse badge from that discipline
  const bcat = boosts.map((b, k) => k === 0 && b === 2 && st.spec >= 0 && st.spec < 6 && (st.specGoal | 0) >= 10 ? st.spec : -1);
  const manual = boosts.map((_, k) => { const p = (st.pairs || [])[k]; return p && idx[p[0]] != null ? [idx[p[0]], p[1] === 'none' ? -1 : p[1] != null && idx[p[1]] != null ? idx[p[1]] : -2] : null; });
  const base = st.quality ? TVQ : TV;
  // "More badges": every equipped badge is worth +4 on top of its tier, so slots are not left empty while tokens
  // could fill them (checked against a real AE loadout, which fills all 28 slots).
  const fill = st.quality ? 0 : 4;
  return { fill, tv: B.map((b, i) => tvOf(base, i)), r, m, w, pops: B.map(b => b.pops[st.mode]), cap: B.map(b => b.pops[4]), S: st.slots.map(x => x | 0), T: st.tokens.map(x => x | 0), BS: st.bonusS | 0, BT: st.bonusT | 0, boosts, bcat, pins, manual, h: st.h };
 }
 const elig = (c, i) => c.m[i] > 0 && c.pins[i] !== -1;
 const baseVal = (c, i, t) => (t ? (c.fill||0) : 0) + c.w[i] * c.tv[i][t] - .002 * B[i].cost[t];
 const fuseVal = (c, i, b) => c.w[i] * c.tv[i][Math.min(5, c.m[i] + b)];
 const reactVal = (c, i, t, b, p) => c.w[i] * (c.tv[i][t] + (c.tv[i][Math.min(5, t + b)] - c.tv[i][t]) * act(p)) - .002 * B[i].cost[t];

 // Best loadout for one category with given fused / reacting badges, as a table over extra (bonus) slots and tokens.
 const memo = new Map();
 function catTable(c, cat, fz, rx) {
  const key = cat + '|' + fz.map(x => x.join(',')).join(';') + '|' + rx.map(x => x.join(',')).join(';');
  if (memo.has(key)) return memo.get(key);
  const maxS = c.S[cat] + c.BS, maxT = c.T[cat] + c.BT, W = maxT + 1, N = (maxS + 1) * W;
  const items = []; let fixedV = 0, fixedS = 0;
  const used = new Set();
  for (const [i, b] of fz) { used.add(i); fixedV += fuseVal(c, i, b); fixedS++; }
  for (const [i, b, p] of rx) { used.add(i); const pin = c.pins[i]; const opts = []; for (let t = 1; t <= c.m[i]; t++) if (!(pin > 0) || pin === t) opts.push([t, B[i].cost[t], reactVal(c, i, t, b, p)]); items.push({ i, must: true, opts }); }
  for (let i = 0; i < NB; i++) if (B[i].c === cat && !used.has(i) && elig(c, i)) {
   const pin = c.pins[i]; const opts = [];
   if (pin > 0) { const t = Math.min(pin, c.m[i]); opts.push([t, B[i].cost[t], baseVal(c, i, t)]); items.push({ i, must: true, opts }); continue; }
   for (let t = 1; t <= c.m[i]; t++) opts.push([t, B[i].cost[t], baseVal(c, i, t)]);
   if (c.w[i] > 0.05) items.push({ i, must: false, opts });
  }
  let dp = new Float64Array(N).fill(-Infinity); dp[0] = 0;
  const dec = [];
  for (const it of items) {
   const nd = it.must ? new Float64Array(N).fill(-Infinity) : Float64Array.from(dp);
   const d = new Int8Array(N);
   for (let s = 0; s < maxS; s++) for (let x = 0; x <= maxT; x++) {
    const v = dp[s * W + x]; if (v === -Infinity) continue;
    for (const [t, cost, val] of it.opts) {
     const nx = x + cost; if (nx > maxT) continue;
     const k = (s + 1) * W + nx, nv = v + val;
     if (nv > nd[k]) { nd[k] = nv; d[k] = t; }
    }
   }
   dp = nd; dec.push(d);
  }
  // prefix max over slots and tokens
  const P = new Float64Array(N), PI = new Int32Array(N);
  for (let s = 0; s <= maxS; s++) for (let x = 0; x <= maxT; x++) {
   const k = s * W + x; let bv = dp[k], bi = k;
   if (s && P[k - W] > bv) { bv = P[k - W]; bi = PI[k - W]; }
   if (x && P[k - 1] > bv) { bv = P[k - 1]; bi = PI[k - 1]; }
   P[k] = bv; PI[k] = bi;
  }
  const slotsFree = c.S[cat] - fixedS;
  const res = {
   V: (es, et) => { const s = slotsFree + es; if (s < 0) return -Infinity; const k = Math.min(s, maxS) * W + (c.T[cat] + et); const v = P[k]; return v === -Infinity ? -Infinity : v + fixedV; },
   pick: (es, et) => {
    const s0 = slotsFree + es; if (s0 < 0) return null;
    let k = PI[Math.min(s0, maxS) * W + (c.T[cat] + et)]; const out = [];
    for (let j = items.length - 1; j >= 0; j--) {
     const t = dec[j][k];
     if (t > 0) {
      out.push([items[j].i, t]); const cost = B[items[j].i].cost[t]; k -= W + cost;
     }
    }
    return out;
   }
  };
  memo.set(key, res);
  return res;
 }

 // Combine categories, sharing bonus slots and tokens. Returns total and per-category allocation.
 function combine(c, tabs) {
  const BS = c.BS, BT = c.BT, W = BT + 1;
  let F = new Float64Array((BS + 1) * W).fill(-Infinity); F[0] = 0;
  const choice = [];
  for (const tb of tabs) {
   const G = new Float64Array((BS + 1) * W).fill(-Infinity), ch = new Int32Array((BS + 1) * W);
   const V = []; for (let a = 0; a <= BS; a++) for (let b = 0; b <= BT; b++) V.push(tb.V(a, b));
   for (let s = 0; s <= BS; s++) for (let t = 0; t <= BT; t++) {
    const f = F[s * W + t]; if (f === -Infinity) continue;
    for (let a = 0; a + s <= BS; a++) for (let b = 0; b + t <= BT; b++) {
     const v = V[a * W + b]; if (v === -Infinity) continue;
     const k = (s + a) * W + t + b; if (f + v > G[k]) { G[k] = f + v; ch[k] = a * W + b; }
    }
   }
   F = G; choice.push(ch);
  }
  let best = -Infinity, bk = 0;
  for (let k = 0; k < F.length; k++) if (F[k] > best) { best = F[k]; bk = k; }
  const alloc = Array(tabs.length);
  for (let j = tabs.length - 1; j >= 0; j--) { const ab = choice[j][bk]; alloc[j] = [Math.floor(ab / W), ab % W]; bk -= ab; }
  return { total: best, alloc };
 }

 function evaluate(c, pairs) {
  const fz = [[], [], [], [], [], []], rx = [[], [], [], [], [], []];
  for (const p of pairs) if (p && p.f >= 0) { fz[B[p.f].c].push([p.f, p.b]); if (p.t >= 0) rx[B[p.t].c].push([p.t, p.b, c.pops[p.f]]); }
  const tabs = [0, 1, 2, 3, 4, 5].map(k => catTable(c, k, fz[k], rx[k]));
  return { tabs, ...combine(c, tabs), fz, rx };
 }

 function pairSearch(c, pairs, k, alloc) {
  const used = new Set(); pairs.forEach((p, j) => { if (p && j !== k) { if (p.f >= 0) used.add(p.f); if (p.t >= 0) used.add(p.t); } });
  const b = c.boosts[k];
  const base = evaluate(c, pairs.map((p, j) => j === k ? null : p));
  const cur = base.tabs.map((tb, j) => tb.V(...base.alloc[j]));
  const fc = []; for (let i = 0; i < NB; i++) if (elig(c, i) && !used.has(i) && c.w[i] > .5 && (c.bcat[k] < 0 || B[i].c === c.bcat[k])) fc.push(i);
  fc.sort((x, y) => (c.w[y] * TV[Math.min(5, c.m[y] + b)] + .6 * B[y].cost[c.m[y]]) - (c.w[x] * TV[Math.min(5, c.m[x] + b)] + .6 * B[x].cost[c.m[x]]));
  let best = { gain: 0, f: -1, t: -1 };
  const fzOf = base.fz, rxOf = base.rx;
  for (const f of fc.slice(0, 16)) {
   const rc = B[f].to.filter(i => elig(c, i) && !used.has(i) && i !== f && c.w[i] > .5).sort((x, y) => c.w[y] * (TV[Math.min(5, c.m[y] + b)] - TV[c.m[y]] + 1) - c.w[x] * (TV[Math.min(5, c.m[x] + b)] - TV[c.m[x]] + 1)).slice(0, 8);
   for (const t of [-1, ...rc]) {
    const cf = B[f].c, ct = t >= 0 ? B[t].c : -1;
    let gain = 0;
    for (const cat of new Set([cf, ct].filter(x => x >= 0))) {
     const fz = [...fzOf[cat]], rx = [...rxOf[cat]];
     if (cat === cf) fz.push([f, b]);
     if (cat === ct) rx.push([t, b, c.pops[f]]);
     const v = catTable(c, cat, fz, rx).V(...alloc[cat]);
     gain += v - cur[cat];
    }
    if (gain > best.gain + 1e-9) best = { gain, f, t };
   }
  }
  return best.f >= 0 ? { f: best.f, t: best.t, b } : null;
 }

 function optimise(st) {
  memo.clear();
  const c = makeCtx(st);
  const n = c.boosts.length, pairs = Array(n).fill(null), warn = [];
  // manual pairs first
  c.manual.forEach((mp, k) => {
   if (!mp) return;
   const [f, t] = mp, b = c.boosts[k];
   const taken = new Set(pairs.flatMap(p => p ? [p.f, p.t] : []));
   if (!elig(c, f) || taken.has(f)) { warn.push(`Pair ${k + 1}: ${B[f].n} isn't unlocked on this build, so the pair was auto-picked.`); return; }
   if (c.bcat[k] >= 0 && B[f].c !== c.bcat[k]) { warn.push(`Pair ${k + 1}: ${B[f].n} can't go in the ${CATS[c.bcat[k]]} +2 slot, so the pair was auto-picked.`); return; }
   let tt = t;
   if (t === -2) tt = -1;
   if (t >= 0 && (!elig(c, t) || taken.has(t) || !B[f].to.includes(t))) { warn.push(`Pair ${k + 1}: ${B[t].n} can't react to ${B[f].n} here.`); tt = -1; }
   pairs[k] = { f, t: tt, b, manual: true, autoT: t === -2 };
  });
  // a hand-picked fuse with no reaction chosen gets the best reaction for it
  pairs.forEach((p, k) => {
   if (!p || !p.autoT) return;
   const taken = new Set(pairs.flatMap((q, j) => q && j !== k ? [q.f, q.t] : []));
   let best = evaluate(c, pairs).total, bt = -1;
   for (const t of B[p.f].to) if (elig(c, t) && !taken.has(t) && t !== p.f) { pairs[k] = { ...p, t }; const v = evaluate(c, pairs).total; if (v > best) { best = v; bt = t; } }
   pairs[k] = { ...p, t: bt };
  });
  let ev = evaluate(c, pairs);
  for (let k = 0; k < n; k++) if (!pairs[k]) { pairs[k] = pairSearch(c, pairs, k, ev.alloc); ev = evaluate(c, pairs); }
  // one improvement pass
  for (let k = 0; k < n; k++) if (pairs[k] && !pairs[k].manual) {
   const old = pairs[k], before = ev.total;
   const cand = pairSearch(c, pairs, k, evaluate(c, pairs.map((p, j) => j === k ? null : p)).alloc);
   if (cand && (cand.f !== old.f || cand.t !== old.t)) {
    pairs[k] = cand; const e2 = evaluate(c, pairs);
    if (e2.total > before + 1e-9) ev = e2; else pairs[k] = old;
   }
  }
  ev = evaluate(c, pairs);
  if (ev.total === -Infinity) { warn.push('Some pinned or paired badges need more slots or tokens than this budget has. Lower a pin or add budget.'); }
  return finish(c, pairs, ev, warn);
 }

 function finish(c, pairs, ev, warn) {
  const equip = Array(NB).fill(0), role = Array(NB).fill(''), boost = Array(NB).fill(0), popsOf = Array(NB).fill(0);
  const spend = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], total = [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]];
  for (const p of pairs) if (p) { role[p.f] = 'F'; boost[p.f] = p.b; equip[p.f] = c.m[p.f]; if (p.t >= 0) { role[p.t] = 'R'; boost[p.t] = p.b; popsOf[p.t] = c.pops[p.f]; } }
  ev.tabs.forEach((tb, cat) => {
   const [es, et] = ev.alloc[cat] || [0, 0];
   total[0][cat] = c.S[cat] + es; total[1][cat] = c.T[cat] + et;
   const picks = tb.pick(es, et) || [];
   for (const [i, t] of picks) equip[i] = t;
  });
  for (let i = 0; i < NB; i++) if (equip[i]) { spend[0][B[i].c]++; if (role[i] !== 'F') spend[1][B[i].c] += B[i].cost[equip[i]]; }
  const start = equip.map((t, i) => role[i] === 'F' ? Math.min(5, t + boost[i]) : t);
  const end = equip.map((t, i) => role[i] ? Math.min(5, t + boost[i]) : t);
  const saved = sum(pairs.map(p => p ? B[p.f].cost[c.m[p.f]] : 0));
  return { c, pairs, equip, role, boost, start, end, popsOf, spend, total, alloc: ev.alloc, score: ev.total, warn, saved };
 }


 // ---------- cap breaker adviser ----------
 function advise(st, n, allow) {
  const cur = JSON.parse(JSON.stringify(st));
  let rem = n;
  const base = optimise(cur), pairs = base.pairs;
  const score = s2 => { memo.clear(); const c = makeCtx(s2); return evaluate(c, pairs).total; };
  const left = (s2, i) => s2.steps[i].length - (s2.done[i] || 0) - (s2.plan[i] || 0);
  let now = score(cur); const moves = [];
  for (let guard = 0; rem > 0 && guard < 40; guard++) {
   const r = ratings(cur), m = tiers(r, cur.h), w = weights(cur), cands = [];
   const add = (inc) => { const k = sum(Object.values(inc)); if (k < 1 || k > rem || (allow && Object.keys(inc).some(i => !allow.includes(+i)))) return; const s2 = { ...cur, plan: cur.plan.slice() }; for (const [i, v] of Object.entries(inc)) s2.plan[i] += v; const m2 = tiers(ratings(s2), s2.h); let px = 0; for (let j = 0; j < NB; j++) px += w[j] * (TV[m2[j]] - TV[m[j]]); cands.push({ inc, k, s2, px: px / k }); };
   for (let i = 0; i < 21; i++) for (let k = 1; k <= Math.min(3, left(cur, i)); k++) add({ [i]: k });
   B.forEach((b, j) => {
    if (cur.h < b.lo || cur.h > b.hi || m[j] >= 4 || w[j] < 1) return;
    for (let t = m[j] + 1; t <= Math.min(4, m[j] + 2); t++) {
     const need = b.req.map(q => { let k = 0; while (k < left(cur, q[0]) && Math.min(99, r[q[0]] + sum(cur.steps[q[0]].slice((cur.done[q[0]] || 0) + cur.plan[q[0]], (cur.done[q[0]] || 0) + cur.plan[q[0]] + k))) < q[t]) k++; const ok = Math.min(99, r[q[0]] + sum(cur.steps[q[0]].slice((cur.done[q[0]] || 0) + cur.plan[q[0]], (cur.done[q[0]] || 0) + cur.plan[q[0]] + k))) >= q[t]; return { i: q[0], k, ok }; });
     if (b.all) { if (need.every(x => x.ok)) add(Object.fromEntries(need.filter(x => x.k).map(x => [x.i, x.k]))); }
     else { const okk = need.filter(x => x.ok && x.k).sort((a, b2) => a.k - b2.k)[0]; if (okk) add({ [okk.i]: okk.k }); }
    }
   });
   cands.sort((a, b) => b.px - a.px);
   let best = null;
   for (const cd of cands.slice(0, 10)) { const g = (score(cd.s2) - now) / cd.k; if (g > 1e-6 && (!best || g > best.g)) best = { ...cd, g }; }
   if (!best) break;
   const before = tiers(ratings(cur), cur.h);
   cur.plan = best.s2.plan; rem -= best.k; now = score(cur);
   const after = tiers(ratings(cur), cur.h);
   moves.push({ inc: best.inc, gains: B.map((b, j) => after[j] > before[j] ? [j, after[j]] : null).filter(Boolean) });
  }
  return { plan: cur.plan, moves };
 }
 return { advise, why, SHAPE, COMM, COMM_X, B, A, idx, TV, MODES, STYLES, AREAS, ft, sum, ratings, tierOf, tiers, weights, optimise, act, makeCtx, evaluate };
};
