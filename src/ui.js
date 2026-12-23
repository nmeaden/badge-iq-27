{
const D = JSON.parse(document.getElementById('data').textContent);
const E = ENGINE(D), B = D.badges, A = D.attrs, C = D.cats, G = D.goats;
const T = ['Off', 'Bronze', 'Silver', 'Gold', 'Hall of Fame', 'Legend'], TS = ['Off', 'B', 'S', 'G', 'H', 'L'];
const POS = ['PG', 'SG', 'SF', 'PF', 'C'];
const GROUPS = [[0, 1, 2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 12, 13, 14], [15, 16], [17, 18, 19, 20]];
const TABS = [['loadout', 'Loadout', 'Your best badges and tiers in every category, for the slots and tokens you have'], ['synergy', 'Synergy', 'Which fuse and reaction badges to pair, and what each pair boosts'], ['pops', 'Pop counter', 'Tap to count fuse pops during a game and see when reactions kick in'], ['caps', 'Cap breakers', 'Which cap breakers to use next, and the ones you\'ve already applied'], ['modes', 'Mode compare', 'How your best loadout changes between Rec, 3v3, 2v2 and 1v1'], ['badges', 'All badges', 'Every badge with its requirements, costs, height limits and pop counts'], ['build', 'Build & budget', 'Edit your attributes and height, badge slots and tokens, and save, share or switch builds'], ['help', 'How it works', 'What every section, setting and button does, and where the data comes from']];
let secOpen = false;
const KEY = 'badgeiq27';
const SITE = 'https://nmeaden.github.io/badge-iq-27/', REPO = 'https://github.com/nmeaden/badge-iq-27';
const VERSION = '2.7', RELEASED = '20 Dec 2026';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const z = n => Array(n).fill(0);
const sum = E.sum;

function fromGoat(gi, keep = {}) {
 const g = G[gi];
 return { v: 1, g: gi, custom: false, mode: keep.mode ?? 0, style: keep.style ?? 0, style2: keep.style2 ?? -1, quality: keep.quality ?? false,
  h: g.h, r: g.r.slice(), steps: g.steps.map(s => s.slice()), done: z(21), plan: z(21), slots: g.slots.slice(), tokens: g.tokens.slice(),
  bonusS: keep.bonusS ?? 0, bonusT: keep.bonusT ?? 0, p1: keep.p1 ?? 4, p2: keep.p2 ?? 0, pins: {}, pairs: [], capN: keep.capN ?? 0, focus: {}, spec: -1, specGoal: 0, specCap: 0, tab: keep.tab || 'loadout', capMode: 'plan', saves: keep.saves || [], chosen: true };
}
const styleFor = p => ({ PG: 0, SG: 0, SF: 5, PF: 9, C: 7 })[p];
function blankCustom(keep) {
 const s = fromGoat(G.findIndex(g => g.name.startsWith('Kawhi')), keep);
 return { ...s, g: -1, custom: true, r: z(21).map(() => 70), steps: z(21).map(() => []), name: 'My build' };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
const hot = window.claude?.hot;
if (hot?.data?.S) S = hot.data.S;
const fresh = saves => ({ ...fromGoat(G.findIndex(g => g.name.startsWith('Shai'))), saves: saves || [], chosen: false });
// The app opens empty on the pick-a-build screen every time (Nick's ask). The build you had open is kept as "Continue where you left off".
let last = null;
try { history.scrollRestoration = 'manual'; } catch (e) { }
try { last = JSON.parse(localStorage.getItem(KEY + '-last')); } catch (e) { last = null; }
if (S && S.v === 1 && S.chosen && !hot?.data?.S) { const { saves, ...rest } = S; last = { t: Date.now(), state: rest }; }
if (!S || S.v !== 1 || S.chosen === undefined || (S.chosen && !hot?.data?.S)) S = fresh(S?.saves);
const hist = [];
let plan = null, cache = {};
let bq = '', bcat = -1, bstat = 'unlocked', bgrade = 'all', gkeyOpen = false, gq = '', pickOpen = false, pq = '', ppos = 'All';

let pc = {};
try { pc = JSON.parse(localStorage.getItem(KEY + '-pops')) || {}; } catch (e) { pc = {}; }
function savePc() { try { localStorage.setItem(KEY + '-pops', JSON.stringify(pc)); } catch (e) { } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); if (S.chosen && !S.setup) { const { saves, ...rest } = S; last = { t: Date.now(), state: rest }; } localStorage.setItem(KEY + '-last', JSON.stringify(last)); } catch (e) { } }
const when = s => { const t = s.t || s.state?.t; if (t) return new Date(t).toLocaleString(I18N.lang || undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); return String(s.when || '').replace(/^Saved /, ''); };
let renaming = -1;
function savedList(start) {
 const sv = S.saves || [];
 if (!sv.length) return start ? '' : '<p class="hint">Builds you save are kept on this device. Each one can be renamed, shared or deleted.</p>';
 return sv.map((s, k) => renaming === k
  ? `<div class="row"><label class="fld" style="flex:1">New name<input id="rnname" type="text" value="${esc(s.label)}" maxlength="40"></label><button class="btn" type="button" data-rnok="${k}">Save name</button><button class="btn ghost" type="button" data-act="rncancel">Cancel</button></div>`
  : `<div class="row savedrow"><div class="nm"><b data-notr>${esc(s.label)}</b><small>Saved <span data-notr>${esc(when(s))}</span></small></div><div class="btns" style="margin:0"><button class="btn${start ? '' : ' ghost'}" type="button" data-load="${k}">Open</button><button class="btn ghost" type="button" data-rn="${k}">Rename</button><button class="btn ghost" type="button" data-share="${k}">Share</button><button class="btn ghost" type="button" data-del="${k}">Delete</button></div></div>`).join('');
}
hot?.snapshot?.(() => ({ S }));
function commit(fn) { hist.push(JSON.stringify(S)); if (hist.length > 60) hist.shift(); fn(); cache = {}; render(); }
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }

const medal = (t, label) => `<span class="medal g${t}" style="--glow:var(--t${t})" title="${T[t]}"><svg viewBox="0 0 34 38" width="34" height="38" aria-hidden="true"><path d="M17 1 32 9.5v19L17 37 2 28.5v-19Z" fill="var(--t${t})"/><path d="M17 5 28.5 11.5v15L17 33 5.5 26.5v-15Z" fill="none" stroke="#fff" stroke-opacity=".45"/></svg><span>${label ?? TS[t]}</span></span>`;
const tc = t => `<span class="tc" style="color:var(--t${t})">${T[t]}</span>`;
const opt = (v, l, cur) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${esc(l)}</option>`;
const bname = i => esc(B[i].n);
const buildName = () => S.custom ? (S.name || 'Custom build') : G[S.g].name;

function pinSelect(i, m) {
 const cur = S.pins[B[i].n] ?? 'a';
 let o = opt('a', 'Auto', cur) + opt(-1, 'Never', cur);
 for (let t = 1; t <= m; t++) o += opt(t, 'Pin ' + T[t], cur);
 return `<select data-pin="${i}" aria-label="Preference for ${bname(i)}">${o}</select>`;
}

function compute() { plan = E.optimise(S); return plan; }

// ---------- header ----------
function header() {
 const off = !S.chosen;
 document.body.classList.toggle('slim', !off);
 const sumOn = !off && !S.setup;
 $('sumbtn').hidden = !sumOn; $('undo').hidden = off; $('restart').hidden = off;
 if (!sumOn) ctrlOpen = false;
 $('ctrlmore').hidden = !ctrlOpen; $('sumbtn').setAttribute('aria-expanded', ctrlOpen);
 $('sumbtn').innerHTML = `<span><span>${E.MODES[S.mode]} · ${esc(E.STYLES[S.style][0])}${S.style2 >= 0 ? ' + ' + esc(E.STYLES[S.style2][0]) : ''}</span> <small>Change</small></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
 $('tabs').style.display = off ? 'none' : '';
 if (off) { $('who').innerHTML = `<div class="pickbtn" style="cursor:default"><span class="pos">?</span><span><b>No build yet</b><small>Pick a GOAT build or make your own below</small></span></div>`; $('picker').hidden = true; return; }
 const g = S.custom ? null : G[S.g];
 const rr = E.ratings(S), avg = GROUPS.map(g => Math.round(g.reduce((a, i) => a + rr[i], 0) / g.length));
 const ends = plan ? plan.end : [], cnt = t => ends.filter(x => x === t).length;
 $('who').innerHTML = `<button class="pickbtn" type="button" id="pickbtn" aria-expanded="${pickOpen}" aria-controls="picker"><span class="pos">${g ? g.pos : 'MY'}</span><span><b>${esc(buildName())}</b><small>${g ? esc('"' + g.nick + '" · ') : 'Custom · '}${E.ft(S.h)}${g ? ' · ' + g.w + ' lbs · ' + E.ft(g.ws) + ' span' : ''}</small></span><span class="chev"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></button>
 <div class="cbars">${C.map((c, k) => `<div class="cbar"><small>${c}<b>${avg[k]}</b></small><i><span style="width:${(avg[k] - 25) / .74}%;background:var(--c${k})"></span></i></div>`).join('')}</div>
 <div class="tierline">${[5, 4, 3, 2].map(t => `<span>${medal(t)}${cnt(t)}<small>${['', '', 'Silver', 'Gold', 'HoF', 'Legend'][t]}</small></span>`).join('')}</div>`;
 const pk = $('picker'); pk.hidden = !pickOpen;
 if (pickOpen) {
  const list = G.map((x, i) => [x, i]).filter(([x]) => (ppos === 'All' || x.pos === ppos) && (x.name + ' ' + x.nick).toLowerCase().includes(pq.toLowerCase()));
  pk.innerHTML = `<div class="filters"><div class="seg pos" role="group" aria-label="Position">${['All', ...POS].map(p => `<button type="button" data-ppos="${p}" aria-pressed="${ppos === p}">${p}</button>`).join('')}</div>
  <input class="search" id="pq" type="search" placeholder="Search GOAT builds" value="${esc(pq)}" aria-label="Search GOAT builds">
  <button class="btn ${S.custom ? '' : 'ghost'}" type="button" data-act="custom">Custom build</button><button class="btn ghost" type="button" data-act="closepick">Close</button></div>
  <div class="goats">${list.map(([x, i]) => `<button type="button" class="goat" data-goat="${i}" aria-pressed="${!S.custom && S.g === i}"><b>${esc(x.name)}</b><small>${x.pos} · "${esc(x.nick)}" · ${E.ft(x.h)}</small></button>`).join('') || '<p class="hint">No builds match.</p>'}</div>`;
 }
 $('modes').innerHTML = E.MODES.map((m, k) => `<button type="button" data-mode="${k}" aria-pressed="${S.mode === k}">${m}</button>`).join('');
 $('style').innerHTML = E.STYLES.map((s, k) => opt(k, s[0], S.style)).join('');
 $('style2').innerHTML = opt(-1, 'Nothing', S.style2) + E.STYLES.map((s, k) => k === S.style ? '' : opt(k, s[0], S.style2)).join('');
 const cur = TABS.find(x => x[0] === S.tab) || TABS[0];
 $('tabs').innerHTML = `<button type="button" class="secbtn" id="secbtn" aria-expanded="${secOpen}" aria-controls="seclist"><span class="lbl">Section</span><b>${cur[1]}</b><small>${esc(cur[2])}</small><span class="chev"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></button>
 <div class="seclist" id="seclist"${secOpen ? '' : ' hidden'}>${TABS.map(([id, l, d]) => `<button type="button" data-tab="${id}" aria-current="${S.tab === id}"><b>${l}</b><small>${esc(d)}</small></button>`).join('')}</div>`;
 $('undo').disabled = !hist.length; $('undo').style.opacity = hist.length ? 1 : .5;
}

// ---------- loadout ----------
function badgeRow(i, p) {
 const m = p.c.m[i], t = p.equip[i], role = p.role[i];
 let sub, tags = '';
 if (role === 'F') { sub = `${tc(t)} natural, ${tc(p.start[i])} all game`; tags = `<span class="tag f">Fuse +${p.boost[i]}</span>`; }
 else if (role === 'R') { sub = `${tc(t)}, then ${tc(p.end[i])} after ${p.popsOf[i]} fuse pops`; tags = `<span class="tag r">React +${p.boost[i]}</span>`; }
 else if (t) sub = t < m ? `${tc(t)} of ${tc(m)} possible` : `${tc(t)}, the highest it unlocks`;
 else sub = `Benched · up to ${tc(m)}`;
 if (S.pins[B[i].n] != null) tags += `<span class="tag p">${S.pins[B[i].n] < 0 ? 'Never' : 'Pinned'}</span>`;
 const cost = role === 'F' ? `0<small>free</small>` : t ? `${B[i].cost[t]}<small>tokens</small>` : '';
 if (TESTS[B[i].n]?.v) tags += '<span class="tag t">Tested</span>';
 const cm = E.COMM[i]; if (cm) tags += `<span class="tag cm cm${cm[0]}" title="Community grade ${cm[0]}">${cm[0]}</span>`;
 sub += ` <button type="button" class="whyb" data-badge="${i}">${t || role ? whyShort(i).replace(' · ', '') : 'Why benched?'}<span aria-hidden="true"> ›</span></button>`;
 return `<div class="row lrow">${medal(role ? p.end[i] : t || 0, t ? null : '–')}<div class="nm"><b><button type="button" class="bnm" data-badge="${i}" aria-label="${esc(B[i].n)}: details, why it was picked, pin or Never">${bname(i)}</button>${tags}</b><small>${sub}</small></div><div class="cost">${cost}</div></div>`;
}
function loadout() {
 const p = plan, eq = p.equip.filter(Boolean).length;
 const legend = p.end.filter(t => t === 5).length, hof = p.end.filter(t => t >= 4).length;
 const stats = [[eq, 'Badges', 'var(--ink)'], [`${sum(p.spend[1])}/${sum(p.total[1])}`, 'Tokens', 'var(--ink)'], [p.saved, 'Saved by fuses', 'var(--blue2)'], [hof, 'HoF or better', 'var(--t4)'], [legend, 'Legend', 'var(--t5)']];
 const cats = C.map((cn, c) => {
  const rows = B.map((b, i) => i).filter(i => B[i].c === c && p.equip[i]).sort((a, b) => p.end[b] - p.end[a] || p.equip[b] - p.equip[a]);
  const bench = B.map((b, i) => i).filter(i => B[i].c === c && !p.equip[i] && p.c.m[i]);
  const [es, et] = p.alloc[c] || [0, 0], ts = p.total[0][c] || 1, tt = p.total[1][c] || 1;
  return `<section class="card cat" style="--cc:var(--c${c})"><h3><span class="ct">${cn}</span><small>${p.spend[0][c]}/${p.total[0][c]} slots · ${p.spend[1][c]}/${p.total[1][c]} tokens</small></h3>
  <div class="bar" title="Slots"><i style="width:${(p.spend[0][c] - Math.min(es, p.spend[0][c])) / ts * 100}%"></i><i class="b" style="width:${Math.min(es, p.spend[0][c]) / ts * 100}%"></i></div>
  <div class="bar" title="Tokens"><i style="width:${Math.max(0, p.spend[1][c] - et) / tt * 100}%"></i><i class="b" style="width:${Math.min(et, p.spend[1][c]) / tt * 100}%"></i></div>
  <div class="barl"><span>Slots, then tokens</span><span>${es || et ? `Bonus here: +${es} slot${es === 1 ? '' : 's'}, +${et} token${et === 1 ? '' : 's'}` : 'No bonus here'}</span></div>
  ${rows.map(i => badgeRow(i, p)).join('') || '<p class="hint">Nothing equipped in this category.</p>'}
  ${bench.length ? `<details><summary>Unlocked but benched (${bench.length})</summary>${bench.map(i => badgeRow(i, p)).join('')}</details>` : ''}</section>`;
 }).join('');
 return `${warnings()}${chgBox()}${improveBox()}${whyTip()}<div class="stats mini">${stats.map(([n, l, col]) => `<div class="stat"><span class="num" style="color:${col}">${n}</span><small>${l}</small></div>`).join('')}</div>
 <div class="btns"><button class="btn" type="button" data-act="checklist">Copy into 2K</button><div class="seg" role="group" aria-label="Fill style">${[['More badges', false], ['Fewer, higher tiers', true]].map(([l, q]) => `<button type="button" data-quality="${q}" aria-pressed="${S.quality === q}">${l}</button>`).join('')}</div>
 ${Object.keys(S.pins || {}).length ? '<button class="btn ghost" type="button" data-act="clearpins">Clear pins</button>' : ''}</div>
 <p class="hint" style="margin-top:10px"><span>Built for ${esc(E.STYLES[S.style][0])}${S.style2 >= 0 ? ' with some ' + esc(E.STYLES[S.style2][0]) : ''} in ${E.MODES[S.mode]}.</span> ${Object.values(S.focus || {}).some(Boolean) ? '<span>Tuned to your role answers.</span> ' : ''}${sum(S.plan) ? `<span>Includes ${sum(S.plan)} planned cap breaker${sum(S.plan) === 1 ? '' : 's'}.</span> ` : ''}<span>Tap a badge to pin it or set it to Never.</span></p>
 <div class="grid">${cats}</div>`;
}
let tipWhy = false; try { tipWhy = !!localStorage.getItem(KEY + '-tipwhy'); } catch (e) { }
const whyTip = () => tipWhy ? '' : `<div class="card tipwhy" role="note"><span class="tipi" aria-hidden="true">?</span><span><b>See why each badge was picked</b><small>Tap any badge, or the blue reason under it.</small></span><button type="button" class="btn ghost" data-act="tipwhy">Got it</button></div>`;
// ---------- what changed after a re-pick ----------
let prevPlan = null, prevKey = '', chg = null;
const shownTier = (p, i) => p.role[i] ? p.end[i] : p.equip[i];
function trackChange() {
 const key = (S.custom ? 'c' : S.g) + '|' + S.h;
 if (prevPlan && key === prevKey) {
  const add = [], drop = [], tier = [];
  B.forEach((b, i) => { const a = shownTier(prevPlan, i), n = shownTier(plan, i); if (!a && n) add.push(i); else if (a && !n) drop.push(i); else if (a !== n) tier.push([i, a, n]); });
  if (add.length || drop.length || tier.length) { chg = { add, drop, tier }; if (S.tab !== 'loadout') toast(`Loadout updated: ${add.length} added, ${drop.length} dropped, ${tier.length} tier changes`); }
 } else if (key !== prevKey) chg = null;
 prevPlan = plan; prevKey = key;
}
function chgBox() {
 if (!chg) return '';
 const nm = l => l.map(i => esc(B[i].n)).join(', ');
 return `<div class="card chg" role="status"><div><b>What changed</b>${chg.add.length ? `<br><span class="add">Added: ${nm(chg.add)}</span>` : ''}${chg.drop.length ? `<br><span class="drop">Dropped: ${nm(chg.drop)}</span>` : ''}${chg.tier.length ? `<br><span class="up">Tier changes:</span> ${chg.tier.map(([i, a, n]) => `<span class="up tchg">${esc(B[i].n)} ${T[a]} → ${T[n]}</span>`).join(' ')}` : ''}</div><button type="button" class="btn ghost" data-act="chgclose" aria-label="Hide what changed">✕</button></div>`;
}
// ---------- improve accuracy: the setup questions not asked yet ----------
let improveOpen = false;
function improveBox() {
 const asked = S.asked || {}, steps = [2, 3, 4, 5, 6].filter(k => !(S.custom && k === 4));
 const val = k => k === 2 ? (Object.values(S.focus || {}).filter(Boolean).length ? `${Object.values(S.focus).filter(Boolean).length} of 5 areas` : 'not answered')
  : k === 3 ? (S.spec >= 0 ? `${C[S.spec]}, goal ${S.specGoal}` : 'none') : k === 4 ? `${S.capN} unused` : k === 5 ? `+1 x${S.p1}, +2 x${S.p2}` : `${S.bonusS} slots, ${S.bonusT} tokens`;
 const left = steps.filter(k => !asked[k]).length;
 const cur = document.querySelector('.improvebox'); if (cur) improveOpen = cur.open;
 return `<details class="card improvebox"${improveOpen ? ' open' : ''}><summary><b>${left ? 'Improve accuracy' : 'Your answers'}</b> <small class="why">${left ? `${left} question${left > 1 ? 's' : ''} left` : 'Tap one to change it'}</small></summary><div class="improve">${steps.map(k => `<button type="button" class="chip${asked[k] ? ' ok' : ''}" data-improve="${k}">${asked[k] ? '<span aria-hidden="true">✓</span> ' : ''}<span>${SETUP_STEPS[k - 1]}</span> <small>${val(k)}</small></button>`).join('')}${left ? `<small class="why" style="flex-basis:100%">Badge IQ uses defaults for the ones you haven't answered.</small>` : ''}</div></details>`;
}
// ---------- copy into 2K checklist ----------
const ckKey = () => KEY + '-ck-' + [...loadoutText()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
const ckLoad = () => { try { return JSON.parse(localStorage.getItem(ckKey())) || {}; } catch (e) { return {}; } };
function ckSave(v) { try { localStorage.setItem(ckKey(), JSON.stringify(v)); } catch (e) { } }
function ckItems() {
 const p = plan, out = [];
 p.pairs.forEach((pr, k) => { if (pr && pr.f >= 0) out.push({ id: 'p' + k, cat: -1, n: pr.t >= 0 ? `${B[pr.f].n} → ${B[pr.t].n}` : B[pr.f].n, sub: pr.t >= 0 ? `+${pr.b} synergy slot: fuse, then reaction` : `+${pr.b} synergy slot: fuse only`, t: 0 }); });
 C.forEach((c, k) => B.forEach((b, i) => { if (b.c === k && p.equip[i]) out.push({ id: b.n, cat: k, n: b.n, sub: p.role[i] === 'F' ? 'Fuse badge, 0 tokens' : p.role[i] === 'R' ? `Reaction, ${b.cost[p.equip[i]]} token${b.cost[p.equip[i]] === 1 ? '' : 's'}` : `${b.cost[p.equip[i]]} token${b.cost[p.equip[i]] === 1 ? '' : 's'}`, t: p.equip[i] }); }));
 return out;
}
function openChecklist() {
 const items = ckItems(), done = ckLoad(), n = items.filter(x => done[x.id]).length;
 const rows = cat => items.filter(x => x.cat === cat).map(x => `<label class="ckrow${done[x.id] ? ' done' : ''}"><input type="checkbox" data-ck="${esc(x.id)}"${done[x.id] ? ' checked' : ''}><span class="ckn"><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></span>${x.t ? medal(x.t) : ''}</label>`).join('');
 openSheet('Copy into 2K', `<section class="card"><p class="hint" style="margin-top:0">Set these on your badge screen in the game and tick each one as you go. Ticks stay on this device.</p>
 <p class="why" style="margin:0" aria-live="polite"><b>${n}</b> of ${items.length} done · ${esc(buildName())} · ${E.MODES[S.mode]}</p>
 <div class="ck">${items.some(x => x.cat < 0) ? `<div class="ckcat"><span>Synergy pairs</span></div>${rows(-1)}` : ''}${C.map((c, k) => items.some(x => x.cat === k) ? `<div class="ckcat"><span>${c}</span><small class="why">${plan.spend[1][k]}/${plan.total[1][k]} tokens</small></div>${rows(k)}` : '').join('')}</div>
 <div class="btns" style="margin-top:14px"><button class="btn" type="button" data-act="ckimg">Save as image</button><button class="btn ghost" type="button" data-act="cktext">Copy as text</button>${n ? '<button class="btn ghost" type="button" data-act="ckclear">Clear ticks</button>' : ''}</div><div id="ckout"></div></section>`);
}
document.addEventListener('change', e => {
 const c = e.target.closest('[data-ck]'); if (!c) return;
 const v = ckLoad(); if (c.checked) v[c.dataset.ck] = 1; else delete v[c.dataset.ck]; ckSave(v);
 c.closest('.ckrow').classList.toggle('done', c.checked);
 const all = ckItems(), n = all.filter(x => v[x.id]).length, el = helpSheet?.querySelector('[aria-live] b'); if (el) el.textContent = n;
});
function checklistImage() {
 const items = ckItems(), W = 1080, pad = 56, lh = 64, cats = new Set(items.map(x => x.cat));
 const H = 250 + items.length * lh + cats.size * 70 + 90, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
 const g = cv.getContext('2d'), col = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || '#fff';
 g.fillStyle = '#0b0c10'; g.fillRect(0, 0, W, H); g.fillStyle = col('--red'); g.fillRect(0, 0, W, 10);
 g.fillStyle = '#fff'; g.font = 'italic 700 60px Teko, Barlow, sans-serif'; g.fillText('BADGE IQ 27', pad, 100);
 g.font = '600 34px Barlow, sans-serif'; g.fillText(buildName(), pad, 156);
 g.fillStyle = col('--mut'); g.font = '500 28px Barlow, sans-serif'; g.fillText(`${E.MODES[S.mode]} · ${E.STYLES[S.style][0]}${S.style2 >= 0 ? ' + ' + E.STYLES[S.style2][0] : ''}`, pad, 200);
 let y = 250;
 for (const k of [-1, 0, 1, 2, 3, 4, 5]) {
  const list = items.filter(x => x.cat === k); if (!list.length) continue;
  y += 30; g.fillStyle = k < 0 ? col('--blue2') : col('--c' + k); g.font = '700 32px Barlow, sans-serif'; g.fillText((k < 0 ? 'Synergy pairs' : C[k]).toUpperCase(), pad, y); y += 40;
  for (const x of list) {
   g.fillStyle = x.t ? col('--t' + x.t) : col('--blue2'); g.beginPath(); g.arc(pad + 14, y - 10, 13, 0, 7); g.fill();
   g.fillStyle = '#fff'; g.font = '600 32px Barlow, sans-serif'; g.fillText(x.n, pad + 44, y);
   const tw = g.measureText(x.n).width; if (x.t) { g.fillStyle = col('--t' + x.t); g.font = '600 28px Barlow, sans-serif'; g.fillText(T[x.t], pad + 60 + tw, y); }
   g.fillStyle = col('--mut'); g.font = '500 24px Barlow, sans-serif'; g.fillText(x.sub, pad + 44, y + 28); y += lh;
  }
 }
 g.fillStyle = col('--mut'); g.font = '500 24px Barlow, sans-serif'; g.fillText('Made with Badge IQ 27 · nmeaden.github.io/badge-iq-27', pad, H - 36);
 const url = cv.toDataURL('image/png'), out = helpSheet?.querySelector('#ckout'); if (!out) return;
 out.innerHTML = `<p class="hint" style="margin-top:12px">Long-press the image to save or share it, or use the button.</p><img class="ckimg" src="${url}" alt="Your loadout as an image"><div class="btns" style="margin-top:8px"><a class="btn ghost" href="${url}" download="badge-iq-${buildName().replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}.png">Download image</a></div>`;
 cv.toBlob(b => { const f = b && new File([b], 'badge-iq-loadout.png', { type: 'image/png' }); if (f && navigator.canShare?.({ files: [f] })) navigator.share({ files: [f], title: 'My Badge IQ loadout' }).catch(() => { }); });
}
function warnings() { return plan.warn.length ? `<div class="card" style="border:2px solid var(--bad);margin-bottom:14px">${plan.warn.map(esc).join('<br>')}</div>` : ''; }

// ---------- synergy ----------
function synergy() {
 const p = plan, n = p.pairs.length;
 const elig = B.map((b, i) => i).filter(i => p.c.m[i] > 0).sort((a, b) => B[a].n.localeCompare(B[b].n));
 const cards = p.pairs.map((pr, k) => {
  const b = p.c.boosts[k], manual = (S.pairs || [])[k];
  if (!pr) return `<section class="card"><h3>Pair ${k + 1} · +${b}${p.c.bcat[k] >= 0 ? ' · ' + C[p.c.bcat[k]] : ''}</h3><p class="hint">No pair adds value with this budget. Pick one yourself below.</p>${pairSelects(k, null, elig)}</section>`;
  const f = pr.f, t = pr.t, pops = p.c.pops[f], cap = p.c.cap[f];
  return `<section class="card"><h3 style="display:flex;justify-content:space-between">Pair ${k + 1} · +${b}${p.c.bcat[k] >= 0 ? ' · ' + C[p.c.bcat[k]] : ''}<small class="why">${manual ? 'Your pick' : 'Auto-picked'}</small></h3>
  <div class="pair" style="margin-top:10px">
   <div class="side">${medal(p.start[f])}<div><b>${bname(f)}</b><br><small class="why">Fuse · ${tc(p.equip[f])} → ${tc(p.start[f])} from tip-off · costs 0 tokens</small></div></div>
   <div class="arrow">${pops} pops<small>in ${E.MODES[S.mode]}, max ${cap} a possession</small></div>
   <div class="side">${t >= 0 ? medal(p.end[t]) + `<div><b>${bname(t)}</b><br><small class="why">Reaction · ${tc(p.equip[t])} → ${tc(p.end[t])} after the fuse pops ${pops} times</small></div>` : '<div class="why">No reaction badge fits this budget.</div>'}</div>
  </div>${pairSelects(k, pr, elig)}</section>`;
 }).join('');
 return `${warnings()}<section class="card" style="margin-bottom:14px"><h2>Synergy pairs</h2>
 <p class="hint">Each pair is a fuse badge that is boosted all game for free, and a reaction badge that is boosted once the fuse has popped enough times. Both take a normal badge slot. Most players have six +1 pairs and two +2 pairs at most.</p>
 <div class="flds" style="max-width:520px"><label class="fld">+1 pairs<select id="p1">${[0, 1, 2, 3, 4, 5, 6].map(v => opt(v, v, S.p1)).join('')}</select></label>
 <label class="fld">+2 pairs<select id="p2">${[0, 1, 2].map(v => opt(v, v, S.p2)).join('')}</select></label>
 <div class="fld">Tokens saved<span class="num" style="font-size:40px;color:var(--ink)">${p.saved}</span></div></div>
 ${(S.pairs || []).some(Boolean) ? '<div class="btns"><button class="btn ghost" type="button" data-act="autopairs">Auto-pick every pair</button></div>' : ''}</section>
 ${n ? `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr))">${cards}</div>` : '<p class="hint">Add a pair above to start.</p>'}
 <p class="hint">Pop counts are BuilderLab's community estimates via 2K Film Room. The optimiser values a reaction by how much of a game it spends boosted, so fuses that pop fast are preferred.</p>`;
}
function pops() {
 const p = plan, live = p.pairs.filter(pr => pr && pr.f >= 0);
 if (!live.length) return `${warnings()}<section class="card"><h2>Pop counter</h2><p class="hint">This loadout has no synergy pairs yet. Add pairs on the Synergy tab, then count pops here during a game.</p></section>`;
 const rows = live.map(pr => {
  const f = pr.f, t = pr.t, need = Math.max(1, p.c.pops[f]), n = pc[B[f].n] || 0, on = n >= need, pct = Math.min(100, Math.round(n / need * 100));
  return `<section class="card popc${on ? ' on' : ''}"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><h3>${bname(f)}</h3><span class="num" style="font-size:40px">${n}<small style="font-size:20px;color:var(--mut)"> / ${need}</small></span></div>
  <div class="bar" style="margin:8px 0 10px;height:14px;border-radius:7px"><i style="width:${pct}%;background:${on ? 'var(--t' + (t >= 0 ? p.end[t] : 3) + ')' : 'var(--or)'}"></i></div>
  <p class="why">${t >= 0 ? (on ? `<b>${bname(t)} is boosted:</b> ${tc(p.equip[t])} → ${tc(p.end[t])} for the rest of the game.` : `${bname(t)} goes ${tc(p.equip[t])} → ${tc(p.end[t])} after ${need - n} more pop${need - n === 1 ? '' : 's'}.`) : 'No reaction badge in this pair.'}</p>
  <div class="btns"><button class="btn" type="button" data-pop="${f}" style="flex:1;min-height:64px;font-size:28px">+1 pop</button><button class="btn ghost" type="button" data-unpop="${f}" aria-label="Take one pop off ${bname(f)}">−1</button></div></section>`;
 }).join('');
 return `${warnings()}<section class="card" style="margin-bottom:14px"><h2>Pop counter</h2><p class="hint">Tap +1 each time a fuse badge pops during a ${E.MODES[S.mode]} game. Targets are the community pop counts for ${E.MODES[S.mode]}, so the real number can differ. Counts are kept if you close the app.</p>
 <div class="btns"><button class="btn ghost" type="button" data-act="newgame">New game (reset counts)</button></div></section>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))">${rows}</div>`;
}
function pairSelects(k, pr, elig) {
 const f = pr ? pr.f : -1, t = pr ? pr.t : -1;
 const used = new Set(plan.pairs.flatMap((p, j) => p && j !== k ? [p.f, p.t] : []));
 const fo = opt('a', 'Auto', (S.pairs[k] ? f : 'a')) + elig.filter(i => !used.has(i) && (plan.c.bcat[k] < 0 || B[i].c === plan.c.bcat[k])).map(i => opt(i, B[i].n, S.pairs[k] ? f : 'a')).join('');
 const ro = f >= 0 ? opt(-1, 'None', t) + B[f].to.filter(i => plan.c.m[i] > 0 && !used.has(i)).sort((a, b) => B[a].n.localeCompare(B[b].n)).map(i => opt(i, B[i].n, t)).join('') : '';
 return `<div class="flds" style="margin-top:8px"><label class="fld">Fuse<select data-fuse="${k}">${fo}</select></label>${f >= 0 ? `<label class="fld">Reaction<select data-react="${k}">${ro}</select></label>` : ''}</div>`;
}

// ---------- cap breakers ----------
function caps() {
 const r = E.ratings(S), adv = cache.adv || (cache.adv = planCaps(Math.max(0, S.capN - sum(S.plan))));
 const planned = sum(S.plan), applied = sum(S.done);
 const sug = adv.moves.length ? adv.moves.map(mv => `<div class="sug"><span class="inc">+${sum(Object.values(mv.inc))}</span><div><b>${Object.entries(mv.inc).map(([i, k]) => esc(A[i]) + ' +' + k).join(', ')}</b>${mv.spec ? `<small class="why"> · ${C[S.spec]} specialization cap breaker</small>` : ''}<br><small class="why">${mv.gains.length ? mv.gains.map(([j, t]) => tc(t) + ' ' + bname(j)).join(' · ') : 'Raises ratings toward the next tier'}</small></div></div>`).join('') : '<p class="hint">No more cap breakers would change this loadout.</p>';
 const rows = GROUPS.map((g, c) => `<section class="card"><h3>${C[c]}</h3>${g.map(i => {
  const st = S.steps[i], d = S.done[i], pl = S.plan[i];
  const btns = st.map((v, k) => { const cls = k < d ? 'done' : k < d + pl ? 'plan' : ''; const to = Math.min(99, S.r[i] + sum(st.slice(0, k + 1))); return `<button type="button" class="step ${cls}" data-step="${i}:${k}" aria-label="${esc(A[i])} step ${k + 1} to ${to}">+${v}<small>${to}</small></button>`; }).join('');
  return `<div class="caprow"><div class="hd"><b>${esc(A[i])}</b><span>${d + pl ? S.r[i] + ' → ' : ''}<b>${r[i]}</b></span></div><div class="steps">${btns || '<small class="why">No cap steps on this build</small>'}<button type="button" class="step" data-editsteps="${i}" aria-label="Edit ${esc(A[i])} cap steps">Edit</button></div></div>`;
 }).join('')}</section>`).join('');
 return `<div class="grid"><section class="card"><h2>What to buy next</h2>
 <div class="flds" style="margin:10px 0"><div class="fld" style="grid-column:1/-1">Cap breakers you have (unused)${capStepper(false)}</div><div class="fld">Planned<span class="num" style="font-size:40px;color:var(--ink)">${planned}</span></div><div class="fld">Applied in game<span class="num" style="font-size:40px;color:var(--ink)">${applied}</span></div></div>
 ${sug}
 <div class="btns">${adv.moves.length ? '<button class="btn or" type="button" data-act="applyadv">Add these to my plan</button>' : ''}${planned ? '<button class="btn ghost" type="button" data-act="clearplan">Clear plan</button>' : ''}</div>
 <p class="hint">Each suggestion is tested against the full loadout, synergy pairs included, and picked for the most value per cap breaker. Cap breakers are permanent in game, and specialization ones must go into that category or Free Throw.</p></section>
 <section class="card"><h3>Tapping a step marks it as</h3><div class="btns">${[['plan', 'Planned'], ['done', 'Applied in game']].map(([v, l]) => `<button type="button" class="btn ${S.capMode === v ? '' : 'ghost'}" data-capmode="${v}">${l}</button>`).join('')}</div>
 <p class="hint">Blue steps are planned, white ones are already applied. Steps come from nba2klab's GOAT data. On a custom build, use Edit to type the steps from your New Cap screen, such as 3,2,2,1.</p></section></div>
 <h2 style="margin:22px 0 10px">Cap steps by attribute</h2><div class="grid">${rows}</div>`;
}

// ---------- modes ----------
function modes() {
 const res = cache.modes || (cache.modes = [0, 1, 2, 3].map(m => E.optimise({ ...S, mode: m })));
 const ids = B.map((b, i) => i).filter(i => res.some(p => p.equip[i])).sort((a, b) => B[a].c - B[b].c || B[a].n.localeCompare(B[b].n));
 const cell = (p, i) => { if (!p.equip[i]) return ''; const r = p.role[i]; return `${tc(p.equip[i])}${r === 'F' ? ' · fuse → ' + tc(p.start[i]) : r === 'R' ? ' · react → ' + tc(p.end[i]) : ''}`; };
 const pairs = res.map((p, m) => `<section class="card"><h3>${E.MODES[m]}</h3>${p.pairs.filter(Boolean).map(pr => `<div class="row"><div class="nm"><b>${bname(pr.f)} → ${pr.t >= 0 ? bname(pr.t) : 'none'}</b><small>+${pr.b} · ${p.c.pops[pr.f]} pops</small></div></div>`).join('') || '<p class="hint">No pairs.</p>'}</section>`).join('');
 const diff = ids.filter(i => new Set(res.map(p => cell(p, i))).size > 1).length;
 return `<h2>${diff} of ${ids.length} badges change between modes</h2><p class="hint">Same build, playstyle and budget, re-optimised for each mode. Pop counts and team badges (passing, off-ball, help defence) change what's worth a slot.</p>
 <div class="grid" style="margin:14px 0">${pairs}</div>
 <div class="scroll card"><table class="stack"><thead><tr><th>Badge</th>${E.MODES.map(m => `<th>${m}</th>`).join('')}</tr></thead><tbody>${ids.map(i => `<tr><td><b>${bname(i)}</b><br><small class="why">${C[B[i].c]}</small></td>${res.map(p => `<td class="tier">${cell(p, i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

// ---------- all badges ----------
function badges() {
 const r = plan.c.r, m = plan.c.m, hi = S.h - 69;
 const list = B.map((b, i) => i).filter(i => (bcat < 0 || B[i].c === bcat) && B[i].n.toLowerCase().includes(bq.toLowerCase()) && (bstat === 'all' || (bstat === 'unlocked' ? m[i] > 0 : bstat === 'equipped' ? plan.equip[i] : m[i] === 0)) && (bgrade === 'all' || (E.COMM[i] ? E.COMM[i][0] : '-') === bgrade));
 return `<div class="filters"><input class="search" id="bq" type="search" placeholder="Search badges" value="${esc(bq)}" aria-label="Search badges">
 <select id="bcat" aria-label="Category">${opt(-1, 'All categories', bcat)}${C.map((c, k) => opt(k, c, bcat)).join('')}</select>
 <select id="bstat" aria-label="Status">${[['unlocked', 'Unlocked'], ['equipped', 'Equipped'], ['locked', 'Locked'], ['all', 'All 53']].map(([v, l]) => opt(v, l, bstat)).join('')}</select>
 <select id="bgrade" aria-label="Community grade">${[['all', 'All grades'], ['S', 'Grade S'], ['A', 'Grade A'], ['B', 'Grade B'], ['C', 'Grade C'], ['-', 'Not rated']].map(([v, l]) => opt(v, l, bgrade)).join('')}</select></div>
 ${gradeKey()}
 <div class="grid" id="blist">${list.map(i => badgeCard(i)).join('') || '<p class="hint">No badges match.</p>'}</div>`;
}

const GRADES = [['S', 'Top pick', 'Named a best badge by two or more guides, or S tier after the gameplay update.', 'x1.5'], ['A', 'Strong', 'A tier, a top pick in one guide, or recommended by several.', 'x1.3'], ['B', 'Solid', 'Listed among the good badges by one guide, or B tier.', 'x1.12'], ['C', 'Low', 'C tier, or the guides disagree about it.', 'x0.8'], ['–', 'Not rated', 'None of the guides rate it, so its score is unchanged.', 'x1']];
function gradeKey() {
 const cur = document.querySelector('.gkey'); if (cur) gkeyOpen = cur.open;   // the open state is set at once; its toggle event comes later
 return `<details class="card gkey"${gkeyOpen ? ' open' : ''}><summary><b>What the grades mean</b> <small class="why">S, A, B, C</small></summary>
 <p class="hint">Each badge's grade is what 2K27 badge guides think of it (Operation Sports, tutorial.games and Timesaver.gg). The grade multiplies the badge's score for you.</p>
 <div class="gk">${GRADES.map(([g, l, d, x]) => `<div class="gr"><span class="tag cm${g === '–' ? '' : ' cm' + g}" style="margin-left:0">${g}</span><span><b>${l}</b> <small class="why">Score ${x}</small><br><small>${d}</small></span></div>`).join('')}</div>
 <p class="hint">Your playstyle and role answers still count most, so a C badge that is core to your style can still be picked. Tap a badge name to see its grade explained with sources.</p></details>`;
}
function badgeCard(i, inSheet) {
 const r = plan.c.r, m = plan.c.m, hi = S.h - 69;
  const b = B[i], cap = b.cap[hi] ?? 0;
  const reqs = b.req.map(q => `<tr><td>${esc(A[q[0]])} <small class="why">(${r[q[0]]})</small></td>${[1, 2, 3, 4].map(t => `<td class="${q[t] <= 99 && r[q[0]] >= q[t] ? 'pass' : ''}">${q[t] > 99 ? '–' : q[t]}</td>`).join('')}</tr>`).join('');
  const next = m[i] < 4 && S.h >= b.lo && S.h <= b.hi ? b.req.filter(q => q[m[i] + 1] <= 99 && r[q[0]] < q[m[i] + 1]).map(q => esc(A[q[0]]) + ' ' + q[m[i] + 1]).join(b.all ? ' and ' : ' or ') : '';
  return `<section class="card"><div class="row" style="padding-top:0">${medal(m[i], m[i] ? null : '–')}<div class="nm"><b>${bname(i)}${E.COMM[i] ? `<span class="tag cm cm${E.COMM[i][0]}" title="Community grade ${E.COMM[i][0]}">${E.COMM[i][0]}</span>` : '<span class="tag cm" title="Not rated by the guides">–</span>'}</b><small>${C[b.c]} · ${S.h < b.lo || S.h > b.hi ? 'not available at ' + E.ft(S.h) : m[i] ? tc(m[i]) + ' on this build' : 'locked'}${plan.equip[i] ? ' · equipped' : ''}</small></div>${inSheet ? '' : pinSelect(i, m[i])}</div>
  <p class="hint" style="color:var(--ink)">${esc(b.d)}</p>
  ${next ? `<p class="hint">Next tier (${tc(m[i] + 1)}) needs ${next}.</p>` : ''}
  ${inSheet ? whyBox(i) : `<details><summary>Why this score</summary>${whyBox(i)}</details>`}
  ${impact(i)}
  <details${inSheet ? ' open' : ''}><summary>Requirements, costs and pairings</summary>
  <div class="scroll"><table class="req"><thead><tr><th>${b.req.length > 1 ? (b.all ? 'All of' : 'Any of') : 'Rating'}</th><th>B</th><th>S</th><th>G</th><th>HoF</th></tr></thead><tbody>${reqs}<tr><td>Tokens</td>${[1, 2, 3, 4].map(t => `<td>${b.cost[t]}</td>`).join('')}</tr></tbody></table></div>
  <p class="hint">Heights ${E.ft(b.lo)} to ${E.ft(b.hi)}. Best tier any build can reach at ${E.ft(S.h)}: ${tc(cap)} (GOAT builds can go past this). Pops as a fuse: Rec ${b.pops[0]}, 3v3 ${b.pops[1]}, 2v2 ${b.pops[2]}, 1v1 ${b.pops[3]}, max ${b.pops[4]} a possession.</p>
  <p class="hint">Can boost ${b.to.length} reactions: ${b.to.map(j => esc(B[j].n)).join(', ')}.</p></details></section>`;
}

document.addEventListener('toggle', e => { if (e.target.classList?.contains('gkey')) gkeyOpen = e.target.open; if (e.target.classList?.contains('improvebox')) improveOpen = e.target.open; }, true);
// ---------- why this badge ----------
const LV = { core: ['core badge', 'Core badge for your style'], strong: ['strong badge', 'Strong badge for your style'], useful: ['useful badge', 'Useful for your style'], other: ['not one of its badges', ''], all: ['every badge counts the same', ''] };
const SW = { core: 10, strong: 7, useful: 4, other: 1, all: 5 };
const COMM_SRC = Object.fromEntries((D.community?.sources || []).map(x => [x[0], x]));
const rnd = x => Math.round(x * 10) / 10;
function whyShort(i) {
 const w = E.why(S, i);
 if (w.role.some(r => r[1] === 'yes')) return ' · Picked for your role';
 const l = LV[w.style][1] || (w.style2 && LV[w.style2][1]) || (w.comm && 'ABS'.includes(w.comm[0]) ? 'Highly rated by the community' : 'Best use of spare tokens');
 return ' · ' + l;
}
function whyBox(i) {
 const w = E.why(S, i), b = B[i], m = plan.c.m[i], t = plan.equip[i], role = plan.role[i];
 const ws = E.weights(S), mine = B.map((x, j) => j).filter(j => B[j].c === b.c && plan.c.m[j] > 0).sort((a, c) => ws[c] - ws[a]);
 const rank = mine.indexOf(i) + 1;
 const rows = [];
 rows.push(['Playstyle', `${esc(E.STYLES[S.style][0])}: ${LV[w.style][0]} (${SW[w.style]})`]);
 if (w.style2) rows.push(['Second style', `<span>${esc(E.STYLES[S.style2][0])}: ${LV[w.style2][0]} (${SW[w.style2]})</span> <span>Blended in at 35%</span>`]);
 for (const [id, k, lab] of w.role) {
  const area = E.AREAS.find(a => a[0] === id)[1];
  rows.push(['Your role', k === 'yes' ? `<span>You picked</span> <b>${esc(lab)}</b><span>: raised to at least 7</span>` : k === 'no' ? `<span>You didn't pick</span> <b>${esc(lab)}</b><span>: lowered to 30%</span>` : k === 'shared' ? `<span>${area}: helps every option you picked, raised to at least 7</span>` : `<span>You said Not much for ${area}: lowered to 30%</span>`]);
 }
 if (w.mode !== 1) rows.push(['Mode', `${E.MODES[S.mode]}: worth ${Math.round(w.mode * 100)}% here, as it relies on team-mates`]);
 if (w.comm) {
  const src = w.comm[2].map(k => COMM_SRC[k]).filter(Boolean).map(x => `<a href="${x[4]}" target="_blank" rel="noopener" data-notr>${esc(x[1])}, ${esc(x[3])}</a>`).join(' · ');
  rows.push(['Community', `<span class="tag cm cm${w.comm[0]}" style="margin-left:0">${w.comm[0]}</span> <span>Score x${w.cx}</span><br><span>${esc(w.comm[1])}</span><br><small class="why">${src}</small>`]);
 } else rows.push(['Community', `<span>Not rated by the 2K27 guides Badge IQ uses: no change to its score.</span>`]);
 if (E.SHAPE[i]) rows.push(['Tested tiers', `<span>nba2klab's test sets how much each tier is worth: Bronze gives ${Math.round(E.SHAPE[i][1] * 100)}%, Gold ${Math.round(E.SHAPE[i][3] * 100)}% and Hall of Fame ${Math.round(E.SHAPE[i][4] * 100)}% of the Legend gain.</span>`]);
 if (m) rows.push(['Your ratings', `<span>Your ratings unlock</span> ${tc(m)} <small class="why">(${b.req.map(q => `${esc(A[q[0]])} ${plan.c.r[q[0]]}`).join(' · ')})</small>`]);
 let res;
 if (role === 'F') res = `<span>Fuse badge: boosted +${plan.boost[i]} all game and costs no tokens.</span>`;
 else if (role === 'R') res = `<span>Reaction badge: equipped at</span> ${tc(t)}<span>, boosted after ${plan.popsOf[i]} fuse pops.</span>`;
 else if (t) res = `<span>Equipped at</span> ${tc(t)} <span>for ${b.cost[t]} tokens.</span>`;
 else if (m) { const beat = B.map((x, j) => j).filter(j => B[j].c === b.c && (plan.equip[j] || plan.role[j]) && j !== i); res = `<span>Benched. These ${C[b.c]} badges added more for your slots and tokens: ${beat.map(j => esc(B[j].n)).join(', ') || '–'}</span>`; }
 else res = `<span>Your ratings don't unlock it yet.</span>`;
 rows.push(['Result', res]);
 const head = t || role ? 'Why Badge IQ picked this' : m ? 'Why it\'s benched' : 'How Badge IQ rates it';
 return `<div class="whybox"><h4>${head}</h4><div class="wscore"><span class="num">${rnd(w.w)}</span><span><b>Score for you</b>${m ? `<small>Number ${rank} of ${mine.length} ${C[b.c]} badges you unlock</small>` : ''}</span></div>
 <div class="wl">${rows.map(([k, v]) => `<div class="wr"><span class="wk">${k}</span><span class="wv">${v}</span></div>`).join('')}</div>
 <p class="hint" style="margin-top:8px"><span>Score = playstyle weight, adjusted by your role answers, then x mode and x community rating.</span> <span>Badge IQ fills each category with the badges and tiers that add the most score for your slots and tokens, so a cheaper badge at a higher tier can still win.</span> <button type="button" class="helpq" data-help="logic"><span aria-hidden="true">?</span> How this works</button></p></div>`;
}

// ---------- floating stage tracker ----------
const STAGES = [['Pick a build', 'Choose a GOAT build or make your own'], ['Setup', 'A few questions on how you play, your rewards and cap breakers'], ['Your loadout', 'Your best badges and tiers for your budget'], ['Fine-tune', 'Synergy pairs, cap breakers, pins and mode compare']];
let stageOpen = false, ctrlOpen = false;
const curStage = () => !S.chosen ? 0 : S.setup ? 1 : (S.tab === 'loadout' || S.tab === 'help') ? 2 : 3;
function drawStage() {
 const el = $('stageslot'), pn = $('stagepanelslot');
 const c = curStage(), sub = c === 1 ? ` · <span>${SETUP_STEPS[S.setup - 1]}</span>` : '';
 pn.innerHTML = `${stageOpen ? `<div class="stagepanel" id="stagepanel" role="dialog" aria-label="Your progress"><b class="sph">Your progress</b>${STAGES.map(([l, d], k) => `<button type="button" class="sp${k === c ? ' on' : k < c ? ' done' : ''}" data-stage="${k}"${k === 1 && !S.chosen ? ' disabled' : ''}><span class="sn">${k < c ? '✓' : k + 1}</span><span><b>${l}</b><small>${d}</small></span></button>`).join('')}<small class="why">Tap a stage to go to it.</small></div>` : ''}`;
 el.innerHTML = `<button type="button" class="stagebtn" id="stagebtn" aria-expanded="${stageOpen}" aria-controls="stagepanel"><span class="sdots" aria-hidden="true">${STAGES.map((x, k) => `<i class="${k === c ? 'on' : k < c ? 'done' : ''}"></i>`).join('')}</span><span><span class="sr">Stage ${c + 1} of ${STAGES.length}: </span><b>${STAGES[c][0]}</b>${sub}</span></button>`;
}
function goStage(k) {
 stageOpen = false;
 if (k === 0) { if (S.chosen) { pickOpen = true; S.setup = 0; render(); $('pickbtn')?.scrollIntoView({ block: 'start' }); } else { render(); document.querySelector('.goats')?.scrollIntoView({ block: 'start' }); } return; }
 if (k === 1) { if (!S.setup) commit(() => { S.setup = firstStep(); }); else render(); document.querySelector('.setup')?.scrollIntoView(); return; }
 if (k === 2) { if (S.setup) S.setup = 0; S.tab = 'loadout'; render(); $('secbtn')?.scrollIntoView(); return; }
 if (S.setup) S.setup = 0; if (S.tab === 'loadout' || S.tab === 'help') S.tab = 'synergy'; secOpen = true; render(); $('secbtn')?.scrollIntoView({ block: 'start' });
}

// ---------- tested impact (nba2klab badge tests) ----------
const TESTS = D.tests || {};
const fmtN = (x, u) => (Math.round(x * 10) / 10) + (u === '%' ? '%' : u === 's' ? 's' : '%');
function impactRows(v, u, lower, cur) {
 const mx = Math.max(...v) || 1, base = v[0];
 return `<div class="imp">${v.map((x, t) => { const dlt = Math.round((x - base) * 10) / 10, good = lower ? dlt < 0 : dlt > 0;
  return `<div class="ir${t === cur ? ' on' : ''}"><span class="it">${t ? tc(t) : 'No badge'}${t === cur ? ' <small class="tag p">Yours</small>' : ''}</span><span class="ib"><i style="width:${Math.max(4, x / mx * 100)}%;background:var(--t${t})"></i></span><span class="iv">${fmtN(x, u)}</span><span class="id ${t ? (good ? 'up' : dlt ? 'dn' : '') : ''}">${t ? (dlt > 0 ? '+' : '') + dlt + (u === '%' ? ' pts' : u === 's' ? 's' : ' pts') : '–'}</span></div>`; }).join('')}</div>`;
}
function impact(i) {
 const x = TESTS[B[i].n]; if (!x) return '';
 const link = `<a href="https://www.nba2klab.com/badges/${x.slug}" target="_blank" rel="noopener">Full test on nba2klab</a>`;
 if (!x.v) return `<p class="hint"><span>nba2klab has tested this badge in 2K27, but not as one number per tier.</span> ${link}</p>`;
 const cur = plan ? (plan.role[i] ? plan.end[i] : plan.equip[i]) : 0;
 return `<div class="impact"><h4>Tested impact <small class="why">· nba2klab</small></h4><p class="hint" style="margin:2px 0 8px"><b style="color:var(--ink)">${x.m}</b>${x.lower ? ' · lower is better' : ' · higher is better'}</p>${impactRows(x.v, x.u, x.lower, cur)}
 ${x.v2 ? `<p class="hint" style="margin:10px 0 6px"><b style="color:var(--ink)">${x.v2[0]}</b></p>${impactRows(x.v2[1], x.u, x.lower, cur)}` : ''}
 <p class="hint" style="margin-top:8px"><span>${x.how}.</span> <span>Numbers are averages from nba2klab's test, so real games vary.</span> ${link}</p></div>`;
}
function openSheet(title, html, focusSel) {
 helpSheet?.remove();
 const o = document.createElement('div'); o.className = 'helpsheet'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', title);
 o.innerHTML = `<div class="wrap"><div class="hshead"><h2>${title}</h2><button type="button" class="btn" data-act="helpclose">Close</button></div>${html}</div>`;
 document.body.appendChild(o); helpSheet = o; document.body.style.overflow = 'hidden';
 const t = focusSel && o.querySelector(focusSel); if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 30);
 o.querySelector('[data-act="helpclose"]').focus({ preventScroll: true });
}
function pinSet(i) {
 const m = plan.c.m[i], cur = S.pins[B[i].n], btn = (v, l, on) => `<button type="button" data-pinset="${i}:${v}" aria-pressed="${on}">${l}</button>`;
 let o = btn('a', 'Auto', cur == null) + btn(-1, 'Never', cur === -1);
 for (let t = 1; t <= m; t++) o += btn(t, 'Pin ' + T[t], cur === t);
 return `<section class="card" style="margin-bottom:12px"><b>Your call on this badge</b><p class="hint" style="margin:4px 0 0">Auto lets Badge IQ decide. Pin keeps it at that tier and Never keeps it out; everything else is picked again around it.</p><div class="pinset" role="group" aria-label="Preference for ${esc(B[i].n)}">${o}</div></section>`;
}
function openBadge(i) { openSheet(esc(B[i].n), pinSet(i) + badgeCard(i, true)); }

// ---------- build ----------
function build() {
 const r = S.r;
 const goats = POS.map(p => {
  const gs = G.map((g, i) => [g, i]).filter(([g]) => g.pos === p && (g.name + ' ' + g.nick).toLowerCase().includes(gq.toLowerCase()));
  return gs.length ? `<h3 style="margin:14px 0 8px">${p}</h3><div class="goats">${gs.map(([g, i]) => `<button type="button" class="goat" data-goat="${i}" aria-pressed="${!S.custom && S.g === i}"><b>${esc(g.name)}</b><small>"${esc(g.nick)}" · ${E.ft(g.h)} · Season ${g.season}</small></button>`).join('')}</div>` : '';
 }).join('');
 const heights = Array.from({ length: 20 }, (_, k) => 69 + k);
 const att = GROUPS.map((g, c) => `<section class="card"><h3>${C[c]}</h3>${g.map(i => `<div class="att"><label for="r${i}">${esc(A[i])}${S.done[i] + S.plan[i] ? ` <small>+${E.ratings(S)[i] - r[i]} from cap breakers</small>` : ''}</label><input id="r${i}" type="number" min="25" max="99" value="${r[i]}" data-rating="${i}"></div>`).join('')}</section>`).join('');
 const bud = C.map((c, k) => `<div class="budget"><b>${c}</b><input id="sl${k}" type="number" min="0" max="12" value="${S.slots[k]}" data-slot="${k}" aria-label="${c} slots"><input id="tk${k}" type="number" min="0" max="40" value="${S.tokens[k]}" data-token="${k}" aria-label="${c} tokens"></div>`).join('');
 const saves = savedList(false);
 return `<section><h2>Attributes</h2><div class="flds" style="max-width:420px;margin-bottom:12px"><label class="fld">Height<select id="height">${heights.map(h => opt(h, E.ft(h), S.h)).join('')}</select></label></div>
 <p class="hint">${S.custom ? 'Type your ratings from the game.' : 'Changing a GOAT rating or height makes a what-if version; GOAT builds are fixed in game.'} These are ratings before cap breakers.</p><div class="attrs">${att}</div></section>
 <div class="grid" style="margin-top:14px">
 <section class="card"><h2>Budget</h2><p class="hint">Badge slots and tokens per category, from your badge screen. GOAT builds start with their in-game base.</p>
 <div class="budget"><span class="why">Category</span><span class="why">Slots</span><span class="why">Tokens</span></div>${bud}
 <div class="budget" style="margin-top:10px"><b>Bonus (any category)</b><input id="bS" type="number" min="0" max="30" value="${S.bonusS}" data-bonus="S" aria-label="Bonus slots"><input id="bT" type="number" min="0" max="30" value="${S.bonusT}" data-bonus="T" aria-label="Bonus tokens"></div>
 <p class="hint">Bonus slots and tokens from rewards are placed in whichever categories gain the most.</p>
 <div class="btns">${S.custom ? '' : '<button class="btn ghost" type="button" data-act="resetbud">Reset to template</button>'}<button class="btn ghost" type="button" data-act="resetup">Answer the setup questions again</button><button class="btn ghost" type="button" data-act="restart">Start over</button></div></section>
 <section class="card"><h2>Your builds</h2>
 <div class="flds"><label class="fld">Name<input id="svname" type="text" value="${esc(buildName())}" maxlength="40"></label></div>
 <div class="btns"><button class="btn" type="button" data-act="save">Save this build</button><button class="btn ghost" type="button" data-act="share">Copy share link</button></div>
 ${saves}
 <label class="fld" style="margin-top:10px">Paste a share link or code<textarea id="code" placeholder="Paste a Badge IQ link or code here"></textarea></label>
 <div class="btns"><button class="btn ghost" type="button" data-act="import">Load code</button></div></section></div>
 <section class="card" style="margin-top:14px"><h2>Pick a build</h2>
 <div class="filters" style="margin-top:10px"><input class="search" id="gq" type="search" placeholder="Search GOAT builds" value="${esc(gq)}" aria-label="Search GOAT builds"><button class="btn ${S.custom ? '' : 'ghost'}" type="button" data-act="custom">Custom build</button></div>
 ${goats}</section>`;
}

// ---------- How it works (guide + ? buttons) ----------
// Each topic: [id, title, items]; an item is a paragraph, or [lead, text] for a bullet with a bold lead.
const HELP = [
 ['start', 'Getting started', [
  'Badge IQ works out the best badge loadout for a 2K27 build: which badges to equip and at what tier, which synergy pairs to run, and where to spend cap breakers.',
  ['Pick a build.', 'Choose one of the GOAT builds, or make a custom build from your own ratings.'],
  ['Answer the setup questions.', 'They take about a minute. Each one changes what Badge IQ picks, and you can skip any of them.'],
  ['Read your loadout.', 'Everything is worked out again straight away when you change anything.'],
  ['Switch builds any time.', 'Tap the player card at the top. The Section menu under it moves between the parts of the planner.'],
  ['Start over.', 'Tap Start over at the top to clear the current build and go back to the start screen. Undo brings it back.'],
  ['Stage tracker.', 'The bar under the player card shows which stage you are at. Tap it to see what each stage is for and jump to one. The button above it shows your mode and playstyle; tap it to change them.'],
  ['Opening the app.', 'It always opens on the start screen. Continue where you left off reopens the last build you had open, and your saved builds are listed there too.']]],
 ['setup', 'The setup questions', [
  'Picking a build asks for your game mode and playstyle, then shows your loadout straight away. The other questions are under Improve accuracy at the top of the Loadout, and every one you answer makes the picks fit you better. You can also answer them all again from Build & budget.',
  ['How you play.', 'Your game mode and playstyle. Mode changes pop counts and team badges. Playstyle decides which badges matter most, and you can mix in a second style.'],
  ['Your role.', 'How you play each area: rebounding, defense, finishing, shooting and playmaking.'],
  ['Specialization.', 'Your build specialization and highest goal completed. Its rewards are counted for you.'],
  ['Cap breakers.', 'How many unused cap breakers you have, and which ones you have already applied. Custom builds skip this.'],
  ['Synergy slots.', 'How many +1 and +2 synergy slots you have unlocked.'],
  ['Bonus badges.', 'Bonus badge slots and tokens from rewards, which can go in any category.']]],
 ['role', 'Playstyle and role', [
  'Every badge gets a score for how useful it is to you. Your playstyle sets the starting scores, and a second style blends in at about a third.',
  'Role answers fine-tune them. Badges for the options you pick in an area are raised, the other options in that area are lowered, and Not much lowers the whole area. An area left blank goes by your playstyle.',
  'Fill in typical gives sensible answers for the build\'s position. Change any you don\'t agree with.',
  'Mode also counts: passing, off-ball and help defense badges are worth less in 2v2 and very little in 1v1.']],
 ['spec', 'Specializations', [
  'Every specialization gives the same badge rewards. Goals 1 to 6 give skill boosts and gear only.',
  ['Goal 7.', '1 bonus badge slot and 4 bonus tokens.'],
  ['Goal 8.', '1 bonus badge slot and 5 bonus tokens.'],
  ['Goal 9.', '2 cap breakers that can only raise that discipline\'s ratings or Free Throw.'],
  ['Goal 10.', 'A +2 synergy slot whose fuse badge must come from that discipline.'],
  'Your badge screen already counts the bonus slots and tokens, so Badge IQ never adds them twice. Rewards come from nba2klab\'s specializations page.']],
 ['loadout', 'Loadout', [
  'Your best badges in each category for the slots and tokens you have. Every badge uses one slot, and its tier costs tokens. Fuse badges cost no tokens.',
  ['Tier colours.', 'Bronze, Silver, Gold, Hall of Fame and Legend are always shown in their badge colours.'],
  ['Bars.', 'The top bar is slots used and the bottom bar is tokens used. Blue is bonus slots and tokens placed in that category.'],
  ['More badges or Fewer, higher tiers.', 'Choose whether to spread tokens across more badges or put them into fewer badges at higher tiers.'],
  ['Unlocked but benched.', 'Badges your ratings unlock that didn\'t make the cut.'],
  ['Copy into 2K.', 'A checklist of your synergy pairs and badges to tick off while you set them in the game. Save it as an image to share, or copy it as text.'],
  ['What changed.', 'After you change anything, the Loadout lists the badges that were added, dropped or moved to another tier.']]],
 ['logic', 'Why Badge IQ picks a badge', [
  'Every badge gets a score for you, and the loadout is the set of badges and tiers with the highest total score that fits your slots and tokens. Tap any badge name to see its score worked out.',
  ['Playstyle.', 'Your style rates each badge as core (10), strong (7), useful (4) or not one of its badges (1). A second style blends in at 35%. All-rounder counts every badge the same (5).'],
  ['Role answers.', 'Badges for the options you pick are raised to at least 7. Options you leave out drop to 30%, and Not much drops the whole area to 30%.'],
  ['Mode.', 'Passing, off-ball and help defense badges are worth less in 2v2 and very little in 1v1.'],
  ['Community rating.', 'What 2K27 badge guides rate highest: S x1.5, A x1.3, B x1.12, not rated x1 and C x0.8. Without it, a cheaper badge of the same style often beat a top pick such as Posterizer. Each rating lists its reason and its sources, with dates.'],
  ['Tiers and tokens.', 'Higher tiers add more score but cost more tokens, so Badge IQ weighs every tier of every badge against your budget. Pin a badge to keep it whatever the score.'],
  ['More badges.', 'With More badges on, every equipped badge also counts +4, so Badge IQ fills your slots with cheaper badges instead of leaving them empty. Fewer, higher tiers turns this off.'],
  ['Tested tiers.', 'For the badges nba2klab has tested, each tier is worth what the test measured, mixed 70/30 with the usual curve to smooth out test noise. Set and Fire gives about half its gain at Bronze, so a Bronze is worth more; Handles for Days gives little until Hall of Fame. Other badges use the usual curve.'],
  'The guides used are Operation Sports, tutorial.games and Timesaver.gg, read in December 2026. Reddit threads are not counted yet. Ratings are checked again after patches.']],
 ['impact', 'Tested impact', [
  'Tap any badge name to open its details. Badges marked Tested show results from nba2klab\'s 2K27 badge tests: the same play repeated hundreds of times at every badge level, such as 200 shots through the green window.',
  'Each tier shows the measured number and the change from no badge, and your current tier is marked. Use it to see where a tier is worth the tokens, for example when Bronze already gives most of the gain.',
  'They are averages from controlled tests, so real games vary. Badges without a 2K27 test show requirements and pairings only.']],
 ['pins', 'Pins and Never', [
  'Tap any badge to open its panel. Pick a tier to pin the badge at that tier, or Never to keep it out. Everything else is picked again around your choice.',
  'Pins show as tags on the badge. Clear pins on the Loadout puts everything back to automatic.']],
 ['synergy', 'Synergy pairs', [
  'Each synergy slot holds a pair. The fuse badge is boosted by +1 or +2 tiers all game and costs no tokens. The reaction badge gets the same boost once the fuse has popped enough times in a game.',
  'Badge IQ picks the pairs that add the most, preferring fuses that pop quickly in your mode. Choose your own fuse or reaction in the menus under each pair, or set them back to Auto.',
  'Pop counts are community estimates for each mode, so real games can differ.']],
 ['pops', 'Pop counter', [
  'Use it during a game. Tap +1 each time a fuse badge pops, and it tells you when the reaction badge is boosted. Counts are kept if you close the app. Tap New game to reset.']],
 ['caps', 'Cap breakers', [
  'Cap breakers raise an attribute past the build\'s limit, one step at a time. Each step on this screen is one cap breaker.',
  ['What to buy next.', 'Enter how many unused cap breakers you have, and Badge IQ suggests where they add the most to the whole loadout. Add these to my plan marks them as planned.'],
  ['Planned and applied.', 'Blue steps are planned and white steps are already applied in the game. Choose which one tapping a step sets.'],
  ['Specialization cap breakers.', 'These are planned first, only on that discipline or Free Throw.'],
  ['Custom builds.', 'Use Edit to type the steps from your game\'s cap screen.']]],
 ['modes', 'Mode compare', [
  'The same build, playstyle and budget, worked out again for Rec, 3v3, 2v2 and 1v1. It shows which badges and pairs change between modes.']],
 ['badges', 'All badges', [
  'Every badge with its description, the ratings needed for each tier, token costs, height limits, pairings and pop counts. Filter by category or status, or search by name. The next tier line tells you which rating to raise.']],
 ['build', 'Build & budget', [
  ['Attributes and height.', 'Ratings before cap breakers. Changing a GOAT build makes a what-if version. Custom builds need every rating typed in.'],
  ['Budget.', 'Badge slots and tokens per category from your badge screen, plus bonus slots and tokens.'],
  ['Your builds.', 'Save a build under a name. Saved builds stay on this device with the date and time, and you can open, rename, share or delete them here or on the start screen. Share sends a link that opens the exact same build for anyone.'],
  ['Pick a build.', 'Switch to another GOAT build or start a custom one.']]],
 ['app', 'Languages, undo and updates', [
  ['Language.', 'Tap the flag at the top. Badge names stay in English so they match the game and guides.'],
  ['Undo.', 'Undoes your last change.'],
  ['Updates.', 'The Android app and the home screen web app update themselves. Android offers a new app download when one is out.'],
  ['Wrong data?', 'Use Report wrong data or a bug at the bottom of the page.']]],
 ['data', 'Where the data comes from', [
  'Badge requirements, token costs, height limits, pairings, GOAT ratings and cap steps come from nba2klab. GOAT slot and token budgets come from 2KMyPLAYER. Pop counts are the BuilderLab community chart via 2K Film Room.',
  'Community ratings come from dated 2K27 badge guides, listed with each rating. Tested impact comes from nba2klab\'s badge tests.',
  'Patches can change any of it, so check the game if something looks off. Badge IQ is an independent fan tool and isn\'t affiliated with 2K.']]
];
const HELP_FOR = { loadout: 'loadout', synergy: 'synergy', pops: 'pops', caps: 'caps', modes: 'modes', badges: 'badges', build: 'build' };
const SETUP_HELP = [null, 'setup', 'role', 'spec', 'caps', 'synergy', 'setup'];
let helpSheet = null, hq = '';
const helpBtn = id => `<button type="button" class="helpq" data-help="${id}"><span aria-hidden="true">?</span> How this works</button>`;
function guide(open) {
 const q = hq.trim().toLowerCase();
 return `<div class="filters" style="margin:10px 0 14px"><input class="search" id="hq" type="search" placeholder="Search the guide" value="${esc(hq)}" aria-label="Search the guide"></div>
 <div class="guide">${HELP.map(([id, title, items]) => `<details class="card" id="help-${id}"${open === id || q ? ' open' : ''}><summary><b>${title}</b></summary>${items.map(it => Array.isArray(it) ? `<p class="gl"><b>${it[0]}</b> <span>${it[1]}</span></p>` : `<p>${it}</p>`).join('')}</details>`).join('')}</div><p class="hint" id="hnone" hidden>Nothing in the guide matches that.</p>`;
}
function filterGuide() {
 const q = hq.trim().toLowerCase(); let n = 0;
 document.querySelectorAll('.guide details').forEach(d => { const hit = !q || d.textContent.toLowerCase().includes(q); d.hidden = !hit; if (hit) n++; if (q) d.open = hit; });
 const h = $('hnone'); if (h) h.hidden = n > 0;
}
function help() { return `<section class="card" style="margin-bottom:14px"><h2>How it works</h2><p class="hint">What every part of Badge IQ does and what you can change. Tap a topic to open it. The How this works button on each screen jumps straight to its topic.</p></section>${guide(null)}`; }
function openHelp(id) { hq = ''; openSheet('How it works', guide(id), '#help-' + id); }
function closeHelp() { helpSheet?.remove(); helpSheet = null; document.body.style.overflow = ''; }

// ---------- render ----------
const CUSTOM_NOTE = `<div class="card" style="border:2px solid var(--t3);margin-bottom:14px"><b style="color:var(--t3)">Custom build: you enter the numbers.</b> Badge IQ only knows the real ratings, cap steps and badge budgets for the 29 GOAT builds. For a custom build, copy your height, every attribute rating, your badge slots and tokens, and your cap breaker steps from your MyPLAYER screen in the game (Build &amp; budget and Cap breakers tabs). The app can't check the game's builder limits, so ratings your build can't actually reach will give wrong advice.</div>`;
const VIEWS = { loadout, synergy, pops, caps, modes, badges, build, help };
function welcome() {
 const sv = savedList(true), lb = last?.state ? (last.state.custom ? (last.state.name || 'My build') : G[last.state.g]?.name) : '';
 const top = (lb ? `<section class="card" style="margin-bottom:14px;border:2px solid var(--or)"><h2>Continue where you left off</h2><div class="row"><div class="nm"><b data-notr>${esc(lb)}</b><small>Last opened <span data-notr>${esc(when(last))}</span></small></div><button class="btn" type="button" data-act="resume">Continue</button></div><p class="hint">Not saved? Open it and save it on Build &amp; budget so it's kept for good.</p></section>` : '')
  + (sv ? `<section class="card" style="margin-bottom:14px"><h2>Your saved builds</h2>${sv}</section>` : '');
 const list = G.map((x, i) => [x, i]).filter(([x]) => (ppos === 'All' || x.pos === ppos) && (x.name + ' ' + x.nick).toLowerCase().includes(pq.toLowerCase()));
 return top + `<section class="card"><h2>Pick a build to start</h2><p class="hint" style="font-size:16px">Choose one of the 29 GOAT builds, or make a custom build from your own ratings. You can switch any time by tapping the build card at the top.</p>
 <div class="filters" style="margin-top:12px"><div class="seg pos" role="group" aria-label="Position">${['All', ...POS].map(p => `<button type="button" data-ppos="${p}" aria-pressed="${ppos === p}">${p}</button>`).join('')}</div>
 <input class="search" id="pq" type="search" placeholder="Search GOAT builds" value="${esc(pq)}" aria-label="Search GOAT builds">
 <button class="btn" type="button" data-act="custom">Custom build</button></div>
 <p class="hint">Custom builds start blank: you'll need to type in your own attributes, height, badge budget and cap steps from the game.</p>
 <div class="goats">${list.map(([x, i]) => `<button type="button" class="goat" data-goat="${i}"><b>${esc(x.name)}</b><small>${x.pos} · "${esc(x.nick)}" · ${E.ft(x.h)} · Season ${x.season}</small></button>`).join('') || '<p class="hint">No builds match.</p>'}</div></section>`;
}
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function iosTip() {
 if (!IOS || navigator.standalone || window.BadgeIQApp || !/github\.io$/.test(location.hostname)) return '';
 try { if (localStorage.getItem(KEY + '-iostip')) return ''; } catch (e) { }
 return `<div class="card" id="iostip" style="border:2px solid var(--or);margin-bottom:14px"><b>Install Badge IQ on your iPhone.</b> Tap the <b>Share</b> button <svg viewBox="0 0 20 24" width="16" height="19" aria-hidden="true" style="vertical-align:-3px"><path d="M10 1v14M5 6l5-5 5 5M3 10v12h14V10" fill="none" stroke="currentColor" stroke-width="2"/></svg> in Safari's toolbar, then <b>Add to Home Screen</b>. It opens full screen like an app, works offline and updates itself.<div class="btns"><button class="btn ghost" type="button" data-act="iosok">Got it</button></div></div>`;
}
// ---------- setup questions (after picking a build) ----------
const SETUP_STEPS = ['How you play', 'Your role', 'Specialization', 'Cap breakers', 'Synergy slots', 'Bonus badges'];
// Build specialization rewards (nba2klab /nba2k-build-specializations): the same ladder for all six disciplines.
// Goal 7: 1 bonus slot + 4 bonus tokens. Goal 8: 1 bonus slot + 5 bonus tokens. Goal 9: 2 cap breakers for that discipline. Goal 10: a +2 synergy slot for that discipline.
const SPEC = [
 { need: [[1], [2], [0], [3]], g: [['Soft Touch', 'Get 500 layups'], ['Poster', 'Get 500 dunks'], ['Certified Closer', 'Win 125 games with 6+ shots made in the paint in each'], ['Own the Block', 'Get 2,500 shots made in the paint']] },
 { need: [[5, 6]], g: [['The Lost Art', 'Make 600 mid-range shots'], ['The Perfect Release', 'Make 600 threes'], ['Victory from Deep', 'Win 125 games with 5+ jump shots made in each'], ["Sharpshooter's Legacy", 'Make 2,500 mid-range shots or 2,500 threes']] },
 { need: [[8], [9]], g: [['Playmakers Club', 'Get 500 assists or 500 relay assists'], ['Style Points Only', 'Get 550 flashy assists'], ['Game-Winning Dimes', 'Win 125 games with 5+ assists in each'], ['Playmaking Prodigy', 'Get 2,500 assists']] },
 { need: [[12, 13], [11, 14]], g: [['Sticky Fingers', 'Get 500 steals or 500 blocks'], ["The Stopper's Mentality", 'Defend 600 shots well'], ['Earning the Ws', 'Win 125 games with 3+ steals and blocks combined in each'], ['Defensive Throne', 'Defend 1,500 shots well, plus 1,000 steals or 1,000 blocks']] },
 { need: [[15], [16]], g: [["Janitor's Shift", 'Get 500 defensive rebounds'], ['Crash the Party', 'Get 500 offensive rebounds'], ['Wiping the Slate', 'Win 125 games with 5+ rebounds in each'], ['The Board Room CEO', 'Get 1,250 defensive and 1,250 offensive rebounds']] },
 { need: [], g: [['Follow Through', 'Get 400 putback buckets'], ['Physicality', 'Get 600 good screens'], ['Pure Hustle', 'Get 900 good screens and 600 putback dunks'], ['Jack of all Trades', 'Win 200 games with a point, rebound, assist and steal or block in each']] }];
const specS = () => S.spec >= 0 ? (S.specGoal >= 7) + (S.specGoal >= 8) : 0, specT = () => S.spec >= 0 ? 4 * (S.specGoal >= 7) + 5 * (S.specGoal >= 8) : 0;
const specAllow = () => S.spec >= 0 && S.specGoal >= 9 ? [...new Set([...GROUPS[S.spec], 7])] : null;
const specNeed = k => SPEC[k].need.length ? SPEC[k].need.map(g => g.map(i => '60 ' + A[i]).join(' and ')).join(' or ') : 'No rating needed';
const specOk = k => { const r = E.ratings(S); return !SPEC[k].need.length || SPEC[k].need.some(g => g.every(i => r[i] >= 60)); };
// fold earned specialization rewards into the bonus, synergy and cap breaker answers (max, so nothing is counted twice)
function applySpec() {
 if (S.spec < 0) { S.specGoal = 0; S.specCap = 0; return; }
 if (S.specGoal < 9) S.specCap = 0;
 S.bonusS = Math.max(S.bonusS, specS()); S.bonusT = Math.max(S.bonusT, specT());
 if (S.specGoal >= 10 && S.p2 < 1) { S.p2 = 1; S.pairs = []; }
 S.capN = Math.max(S.capN, S.specCap);
}
// plan n unused cap breakers: the specialization ones first (their discipline or Free Throw only), then the rest anywhere
function planCaps(n) {
 const al = specAllow(), k = al ? Math.min(n, S.specCap | 0) : 0;
 const a1 = k ? E.advise(S, k, al) : { plan: S.plan.slice(), moves: [] };
 a1.moves.forEach(m => m.spec = true);
 const a2 = n - k > 0 ? E.advise({ ...S, plan: a1.plan }, n - k) : { plan: a1.plan, moves: [] };
 return { plan: a2.plan, moves: [...a1.moves, ...a2.moves] };
}
const STYLE_DESC = ['Scores from all three levels off the dribble', 'Spots up and lets it fly off the catch', 'Attacks the rim with dunks and layups', 'Runs the offence and sets up teammates', 'Locks up the best scorer on the other team', 'Spaces the floor and guards the perimeter', 'Backs down and scores in the post', 'Blocks and contests everything at the rim', 'Owns the boards at both ends', 'Big who pops out and shoots', 'Slashes on offence and locks down on defence', 'No fixed style: a bit of everything'];
const MODE_DESC = ['5v5 with randoms or your squad', 'Half court, three a side', 'Half court, two a side', 'One on one'];
const firstStep = () => 1, nextStep = n => (S.custom && n + 1 === 4) ? 5 : n + 1, prevStep = n => (S.custom && n - 1 === 4) ? 3 : Math.max(1, n - 1);
// typical answers by position, only used when the player taps "Fill in typical"
const ROLE_POS = { PG: { reb: '1', def: '0', fin: '1', sht: '0,1', pm: '0,1' }, SG: { reb: '1', def: '0', fin: '0,1', sht: '0,1', pm: '0' }, SF: { reb: '1', def: '0', fin: '0,1', sht: '0', pm: '0' }, PF: { reb: '0,1', def: '0,1', fin: '0,2', sht: '0', pm: '2' }, C: { reb: '0,1', def: '1', fin: '0,2', sht: 'none', pm: '2' } };
const AREA_DESC = { reb: 'Do you crash the offensive glass, secure defensive boards, or both?', def: 'Do you guard the ball handler, protect the paint, or both?', fin: 'How do you score at the rim?', sht: 'What kind of jump shots do you take?', pm: 'What do you do with the ball in your hands, or without it?' };
function roleStep() {
 const f = S.focus || {}, g = S.custom ? null : G[S.g];
 return `<h2>Your role on the court</h2><p class="hint">Pick everything that fits in each area. Badge IQ favours those badges and goes easy on the ones you don't use. Leave an area blank to go by your playstyle.</p>
 <div class="btns" style="margin-bottom:8px">${g ? `<button class="btn ghost" type="button" data-act="roletyp">Fill in typical for a <span data-notr>${g.pos}</span></button>` : ''}<button class="btn ghost" type="button" data-act="roleclr">Clear all</button></div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))">${E.AREAS.map(([id, name, opts]) => { const v = f[id] || '', on = new Set(v && v !== 'none' ? v.split(',').map(Number) : []);
  return `<section class="card"><h3>${name}</h3><p class="hint">${AREA_DESC[id]}</p><div class="seg wrap">${opts.map(([l], k) => `<button type="button" data-sfoc="${id}:${k}" aria-pressed="${on.has(k)}">${l}</button>`).join('')}<button type="button" data-sfoc="${id}:none" aria-pressed="${v === 'none'}">Not much</button></div></section>`; }).join('')}</div>`;
}
function segNum(attr, from, to, cur, fmt = n => n, val = n => n) { let o = ''; for (let n = from; n <= to; n++) o += `<button type="button" ${attr}="${val(n)}" aria-pressed="${cur === n}">${fmt(n)}</button>`; return `<div class="seg wrap">${o}</div>`; }
function capStepper(setup) {
 const a = setup ? 'data-scap' : 'data-capadd';
 return `<div class="stepper"><button type="button" class="btn ghost" ${a}="-1" aria-label="One fewer cap breaker">−</button><span class="num" aria-live="polite">${S.capN}</span><button type="button" class="btn ghost" ${a}="1" aria-label="One more cap breaker">+1</button><button type="button" class="btn ghost" ${a}="5">+5</button><button type="button" class="btn ghost" ${a}="10">+10</button>${S.capN ? `<button type="button" class="btn ghost" ${a}="-999">Reset</button>` : ''}</div>`;
}
function setup() {
 const st = S.setup, dots = SETUP_STEPS.map((l, k) => `<span class="dot${k + 1 === st ? ' on' : k + 1 < st ? ' done' : ''}">${k + 1}. ${l}</span>`).join('');
 let body = '';
 if (st === 1) {
  body = `<h2>Which game mode?</h2><p class="hint">Pop counts and team badges change by mode. You can switch later from the top of the planner.</p>
  <div class="goats">${E.MODES.map((m, k) => `<button type="button" class="goat" data-smode="${k}" aria-pressed="${S.mode === k}"><b>${m}</b><small>${MODE_DESC[k]}</small></button>`).join('')}</div>
  <h2 style="margin-top:22px">What's your playstyle?</h2><p class="hint">Badge IQ favours the badges this style uses most.</p>
  <div class="goats">${E.STYLES.map((x, k) => `<button type="button" class="goat" data-sstyle="${k}" aria-pressed="${S.style === k}"><b>${esc(x[0])}</b><small>${STYLE_DESC[k] || ''}</small></button>`).join('')}</div>
  <div class="flds" style="max-width:420px;margin-top:16px"><label class="fld">Mix in a second style (optional)<select id="sstyle2">${opt(-1, 'Nothing', S.style2) + E.STYLES.map((x, k) => k === S.style ? '' : opt(k, x[0], S.style2)).join('')}</select></label></div>`;
 } else if (st === 2) {
  body = roleStep();
 } else if (st === 3) {
  const k = S.spec, earned = [];
  if (k >= 0) { if (S.specGoal >= 7) earned.push(`+${specS()} bonus badge slot${specS() > 1 ? 's' : ''} and +${specT()} bonus tokens`); if (S.specGoal >= 9) earned.push(`2 ${C[k]} cap breakers`); if (S.specGoal >= 10) earned.push(`+2 ${C[k]} synergy slot`); }
  const rw = ['1 bonus badge slot and 4 bonus tokens', '1 bonus badge slot and 5 bonus tokens', '2 cap breakers', 'a +2 synergy slot'];
  body = `<h2>Which build specialization are you on?</h2><p class="hint">Specializations are the discipline quests on your MyPLAYER. Goals 7 to 10 give badge rewards, so Badge IQ counts them for you. Pick None if you haven't chosen one.</p>
  <div class="goats"><button type="button" class="goat" data-sspec="-1" aria-pressed="${k < 0}"><b>None</b><small>No specialization yet</small></button>${C.map((c, j) => `<button type="button" class="goat" data-sspec="${j}" aria-pressed="${k === j}"><b>${c}</b><small>${specOk(j) ? 'Unlocked on this build' : 'Needs ' + esc(specNeed(j))}</small></button>`).join('')}</div>
  ${k >= 0 ? `<h2 style="margin-top:22px">Highest ${C[k]} goal you've completed</h2>${specOk(k) ? '' : `<p class="hint" style="color:var(--bad)">This build doesn't meet the unlock rule shown above, so check the specialization in game.</p>`}${segNum('data-sgoal', 0, 10, S.specGoal)}
  <div class="card" style="margin-top:12px">${SPEC[k].g.map(([nm, rq], j) => `<div class="row"><span class="inc" style="min-width:64px">Goal ${j + 7}</span><div class="nm"><b>${S.specGoal >= j + 7 ? '<span aria-hidden="true">✓ </span>' : ''}<span>${j === 2 ? `2 ${C[k]} cap breakers` : j === 3 ? `+2 ${C[k]} synergy slot` : rw[j]}</span></b><small><span>${esc(rq)}</span> <span data-notr>(${esc(nm)})</span></small></div></div>`).join('')}</div>
  ${earned.length ? `<p class="hint" style="margin-bottom:0">You have earned:</p><ul class="hint" style="margin:4px 0">${earned.map(e => `<li>${e}</li>`).join('')}</ul><p class="hint">Badge IQ fills these in on the next steps. <span>The bonus slots and tokens are the same ones your badge screen already counts, so they aren't added twice.</span></p>` : `<p class="hint">Goals 1 to 6 give skill boosts and gear, which don't change badges. <span>The bonus slots and tokens are the same ones your badge screen already counts, so they aren't added twice.</span></p>`}
  ${S.specGoal >= 9 ? `<h2 style="margin-top:18px">How many of your 2 ${C[k]} cap breakers are unused?</h2><p class="hint">These can only raise ${C[k]} ratings or Free Throw, so Badge IQ plans them there first.</p>${segNum('data-sscap', 0, 2, S.specCap)}` : ''}` : ''}`;
 } else if (st === 4) {
  const has = A.map((a, i) => i).filter(i => S.steps[i].length);
  body = `<h2>How many cap breakers do you have?</h2><p class="hint">Count the unused cap breakers in your inventory. Badge IQ will plan the best way to spend them. You can add more later on the Cap breakers tab.${S.specCap ? ` <span>This includes your ${S.specCap} unused ${C[S.spec]} cap breaker${S.specCap > 1 ? 's' : ''}.</span>` : ''}</p>
  ${capStepper(true)}
  <h2 style="margin-top:22px">Which have you already applied?</h2><p class="hint">For each rating, tap how much you've already raised it with cap breakers in the game (the big number is the boost, the small one is the rating it gives). Leave it on None if you haven't used any.</p>
  <div class="btns" style="margin-bottom:6px"><button class="btn ghost" type="button" data-act="cbnone">I haven't used any</button></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))">${GROUPS.map((g, c) => { const rows = g.filter(i => has.includes(i)); return rows.length ? `<section class="card"><h3>${C[c]}</h3>${rows.map(i => `<div class="caprow"><div class="hd"><b>${esc(A[i])}</b><span><b>${Math.min(99, S.r[i] + sum(S.steps[i].slice(0, S.done[i])))}</b></span></div>${segNum('data-cbv', 0, S.steps[i].length, S.done[i], n => { const c = sum(S.steps[i].slice(0, n)); return `${n ? '+' + c : 'None'}<small class="to">${Math.min(99, S.r[i] + c)}</small>`; }, n => i + ':' + n)}</div>`).join('')}</section>` : ''; }).join('') || '<p class="hint">This build has no cap steps yet. You can add them later on the Cap breakers tab.</p>'}</div>`;
 } else if (st === 5) {
  body = `<h2>How many synergy slots do you have?</h2><p class="hint">Look at your badge screen in the game. Each synergy slot holds one fuse and reaction pair. Most players unlock +1 slots first; +2 slots come from a specialization quest and Legend rep.${S.spec >= 0 && S.specGoal >= 10 ? ` <span>One +2 slot is your ${C[S.spec]} specialization reward, so its fuse badge must be a ${C[S.spec]} badge.</span>` : ''}</p>
  <div class="flds" style="grid-template-columns:1fr;max-width:560px"><div class="fld">+1 synergy slots${segNum('data-sp1', 0, 6, S.p1)}</div><div class="fld">+2 synergy slots${segNum('data-sp2', 0, 2, S.p2)}</div></div>`;
 } else {
  body = `<h2>Any bonus badge slots or tokens?</h2><p class="hint">Bonus slots and tokens come from rewards and can go in any category. Check the dashed badge slots and the bonus token count on your badge screen. Badge IQ puts them wherever they help most.${specS() ? ` <span>Your ${C[S.spec]} specialization gives ${specS()} slot${specS() > 1 ? 's' : ''} and ${specT()} tokens of these.</span>` : ''}</p>
  <div class="flds" style="grid-template-columns:1fr;max-width:560px"><div class="fld">Bonus badge slots${segNum('data-sbs', 0, 10, S.bonusS)}</div><div class="fld">Bonus tokens${segNum('data-sbt', 0, 20, S.bonusT)}</div></div>`;
 }
 return `<section class="card setup"><div class="helpbar" style="margin:0 0 8px">${helpBtn(SETUP_HELP[st] || 'setup')}</div>${S.one ? '' : `<div class="dots">${dots}</div>`}<p class="why" style="margin:6px 0 2px">Setting up <b>${esc(buildName())}</b></p>${body}
 <div class="btns snav">${S.one ? `<button class="btn" type="button" data-act="sone">Done, update my loadout</button>`
  : st === 1 ? `<button class="btn" type="button" data-act="sfinish">Show my loadout</button><button class="btn ghost" type="button" data-act="snext">Answer more questions first</button>`
  : `${'<button class="btn ghost" type="button" data-act="sback">Back</button>'}<button class="btn" type="button" data-act="snext">${st < 6 ? 'Next' : 'Build my loadout'}</button><button class="btn ghost" type="button" data-act="sskip">Skip the rest</button>`}</div></section>`;
}
const COOK = ['Reading your ratings', 'Checking badge tiers', 'Testing synergy pairs', 'Placing bonus slots', 'Locking in your loadout'];
function cook(done, after) {
 const o = document.createElement('div'); o.className = 'cook'; o.setAttribute('role', 'status');
 o.innerHTML = `<div class="ballbox"><svg class="ball" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="var(--or)"/><g fill="none" stroke="#fff" stroke-width="2.6" stroke-opacity=".9"><path d="M2 32h60M32 2v60"/><path d="M11 11c9 9 9 33 0 42M53 11c-9 9-9 33 0 42"/></g></svg><i class="shadow"></i></div><b class="cookmsg">${COOK[0]}…</b><small>Cooking up the best loadout for ${esc(buildName())}</small>`;
 document.body.appendChild(o);
 let k = 0; const t = setInterval(() => { k = Math.min(COOK.length - 1, k + 1); o.querySelector('.cookmsg').textContent = COOK[k] + '…'; }, 360);
 setTimeout(() => { done(); }, 50);
 setTimeout(() => { clearInterval(t); o.classList.add('out'); setTimeout(() => { o.remove(); after?.(); }, 250); }, 1700);
}
function oneDone() {
 const k = S.setup; applySpec();
 if (k === 4 && !S.custom) S.plan = S.capN > 0 ? planCaps(S.capN).plan.slice() : z(21);
 S.asked = { ...(S.asked || {}), [k]: 1 }; S.setup = 0; S.one = false; S.tab = 'loadout'; cache = {}; render(); scrollTo(0, 0); toast('Loadout updated');
}
function finishSetup() {
 S.one = false;
 const custom = S.custom; S.setup = 0; S.tab = custom ? 'build' : 'loadout'; let planned = 0;
 applySpec();
 cook(() => { if (!custom) { S.plan = z(21); if (S.capN > 0) { const adv = planCaps(S.capN); S.plan = adv.plan.slice(); planned = sum(S.plan); } } cache = {}; render(); scrollTo(0, 0); },
  () => toast(custom ? 'Now enter your ratings from the game' : planned ? `Your loadout is ready, with ${planned} cap breaker${planned === 1 ? '' : 's'} planned` : 'Your loadout is ready'));
}
function render() { renderMain(); drawStage(); }
function renderMain() {
 if (S.chosen && S.setup) { header(); $('tabs').style.display = 'none'; $('view').innerHTML = setup(); save(); return; }
 if (!S.chosen) { const f = document.activeElement?.id; header(); $('view').innerHTML = iosTip() + `<div class="helpbar">${helpBtn('start')}</div>` + welcome(); if (f === 'pq') { const el = $('pq'); el.focus(); el.setSelectionRange?.(el.value.length, el.value.length); } save(); return; }
 const y = scrollY, f = document.activeElement?.id;
 compute(); trackChange(); header();
 $('view').innerHTML = (S.tab === 'help' ? '' : `<div class="helpbar">${helpBtn(HELP_FOR[S.tab] || 'start')}</div>`) + (S.custom && S.tab !== 'help' ? CUSTOM_NOTE : '') + (VIEWS[S.tab] || loadout)();
 if (S.tab === 'help' && hq) filterGuide();
 if (f && $(f) && /^(bq|gq|pq)$/.test(f)) { const el = $(f); el.focus(); el.setSelectionRange?.(el.value.length, el.value.length); }
 scrollTo(0, y); save();
}

function copyText(text, msg) { navigator.clipboard?.writeText(text).then(() => toast(msg), () => toast('Copy was blocked. Select and copy it yourself.')); }
function loadoutText() {
 const p = plan; let s = `${buildName()} · ${E.STYLES[S.style][0]} · ${E.MODES[S.mode]}\n`;
 C.forEach((c, k) => { const ids = B.map((b, i) => i).filter(i => B[i].c === k && p.equip[i]); if (ids.length) s += `\n${c} (${p.spend[1][k]}/${p.total[1][k]} tokens)\n` + ids.map(i => `- ${B[i].n}: ${T[p.equip[i]]}${p.role[i] === 'F' ? ` (fuse, ${T[p.start[i]]} all game)` : p.role[i] === 'R' ? ` (react, ${T[p.end[i]]} after pops)` : ''}`).join('\n') + '\n'; });
 s += '\nPairs:\n' + p.pairs.filter(Boolean).map(pr => `- ${B[pr.f].n} → ${pr.t >= 0 ? B[pr.t].n : 'none'} (+${pr.b})`).join('\n');
 return s + '\n\nMade with Badge IQ 27';
}
function shareCode() { const { saves, tab, ...rest } = S; return 'BIQ1.' + btoa(unescape(encodeURIComponent(JSON.stringify(rest)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function shareLink() { return SITE + '#b=' + shareCode(); }
function shareSaved(st, label) {
 const { saves, tab, ...rest } = st;
 const url = SITE + '#b=BIQ1.' + btoa(unescape(encodeURIComponent(JSON.stringify(rest)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
 if (navigator.share) navigator.share({ title: label + ' · Badge IQ 27', url }).catch(() => { });
 else copyText(url, 'Share link copied');
}
function readCode(v) {
 v = String(v || '').trim(); const h = v.indexOf('#b='); if (h >= 0) v = v.slice(h + 3);
 if (!v.startsWith('BIQ1.')) throw 0;
 let b = v.slice(5).replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '=';
 const st = JSON.parse(decodeURIComponent(escape(atob(b)))); if (st.v !== 1 || !Array.isArray(st.r) || !Array.isArray(st.slots)) throw 0;
 if (!st.custom && !G[st.g]) throw 0; return st;
}
function reportLink() {
 const body = `What's wrong (badge, build or number, and what the game shows instead):\n\n\nBuild: ${S.chosen ? buildName() : 'none'} · ${E.MODES[S.mode]} · ${E.STYLES[S.style][0]}\nBadge IQ ${VERSION}`;
 return `${REPO}/issues/new?labels=data&title=${encodeURIComponent('Wrong data: ')}&body=${encodeURIComponent(body)}`;
}

document.addEventListener('click', e => {
 const t = e.target.closest('button'); if (!t) return;
 const d = t.dataset;
 if (d.help) { openHelp(d.help); return; }
 if (d.badge !== undefined) { openBadge(+d.badge); return; }
 if (t.id === 'stagebtn') { stageOpen = !stageOpen; drawStage(); return; }
 if (t.id === 'sumbtn') { ctrlOpen = !ctrlOpen; header(); return; }
 if (d.pinset) { const [i, v] = d.pinset.split(':'), n = B[+i].n; commit(() => { if (v === 'a') delete S.pins[n]; else S.pins[n] = +v; }); openBadge(+i); return; }
 if (d.improve) { commit(() => { S.setup = +d.improve; S.one = true; }); scrollTo(0, 0); return; }
 if (d.act === 'sone') { oneDone(); return; }
 if (d.act === 'sfinish') { S.asked = { ...(S.asked || {}), 1: 1 }; finishSetup(); return; }
 if (d.act === 'chgclose') { chg = null; render(); return; }
 if (d.act === 'checklist') { openChecklist(); return; }
 if (d.act === 'ckimg') { checklistImage(); return; }
 if (d.act === 'cktext') { copyText(loadoutText(), 'Loadout copied'); return; }
 if (d.act === 'ckclear') { ckSave({}); openChecklist(); return; }
 if (d.stage !== undefined) { goStage(+d.stage); return; }
 if (d.act === 'helpclose') { closeHelp(); return; }
 if (d.pop || d.unpop) { const k = B[+(d.pop || d.unpop)].n; pc[k] = Math.max(0, (pc[k] || 0) + (d.pop ? 1 : -1)); savePc(); render(); return; }
 if (t.id === 'pickbtn') { pickOpen = !pickOpen; render(); if (pickOpen) $('pq').focus(); return; }
 if (d.ppos) { ppos = d.ppos; render(); return; }
 if (d.act === 'closepick') { pickOpen = false; render(); $('pickbtn').focus(); return; }
 if (t.id === 'secbtn') { secOpen = !secOpen; render(); if (secOpen) $('secbtn').scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
 if (d.tab) { S.tab = d.tab; secOpen = false; render(); $('secbtn')?.scrollIntoView(); return; }
 if (d.mode) return commit(() => S.mode = +d.mode);
 if (d.quality) return commit(() => S.quality = d.quality === 'true');
 if (d.goat) { commit(() => { pickOpen = false; S = fromGoat(+d.goat, { ...S, tab: S.tab === 'build' ? 'loadout' : S.tab }); S.setup = firstStep(); }); document.querySelector('.setup')?.scrollIntoView(); return; }
 if (d.smode !== undefined) { S.mode = +d.smode; render(); return; }
 if (d.sstyle !== undefined) { S.style = +d.sstyle; if (S.style2 === S.style) S.style2 = -1; render(); return; }
 if (d.cbv) { const [i, n] = d.cbv.split(':').map(Number); S.done[i] = n; S.plan[i] = Math.min(S.plan[i], S.steps[i].length - n); render(); return; }
 if (d.scap) { S.capN = Math.max(0, Math.min(200, S.capN + +d.scap)); render(); return; }
 if (d.capadd) return commit(() => { S.capN = Math.max(0, Math.min(200, S.capN + +d.capadd)); if (S.capN < sum(S.plan)) S.plan = z(21); });
 if (d.sp1 !== undefined) { S.p1 = +d.sp1; S.pairs = []; render(); return; }
 if (d.sp2 !== undefined) { S.p2 = +d.sp2; S.pairs = []; render(); return; }
 if (d.sfoc !== undefined) { const [id, k] = d.sfoc.split(':'), f = S.focus = { ...(S.focus || {}) }; if (k === 'none') f[id] = f[id] === 'none' ? '' : 'none'; else { const on = new Set(f[id] && f[id] !== 'none' ? f[id].split(',') : []); on.has(k) ? on.delete(k) : on.add(k); f[id] = [...on].sort().join(','); } render(); return; }
 if (d.sspec !== undefined) { S.spec = +d.sspec; if (S.spec < 0) { S.specGoal = 0; S.specCap = 0; } render(); return; }
 if (d.sgoal !== undefined) { S.specGoal = +d.sgoal; S.specCap = S.specGoal >= 9 ? (S.specCap || 2) : 0; render(); return; }
 if (d.sscap !== undefined) { S.specCap = +d.sscap; render(); return; }
 if (d.sbs !== undefined) { S.bonusS = +d.sbs; render(); return; }
 if (d.sbt !== undefined) { S.bonusT = +d.sbt; render(); return; }
 if (d.capmode) { S.capMode = d.capmode; render(); return; }
 if (d.step) return commit(() => {
  const [i, k] = d.step.split(':').map(Number), n = k + 1;
  if (S.capMode === 'done') { S.done[i] = S.done[i] === n ? k : n; S.plan[i] = Math.min(S.plan[i], S.steps[i].length - S.done[i]); }
  else if (n > S.done[i]) { const want = n - S.done[i]; S.plan[i] = S.plan[i] === want ? want - 1 : want; }
 });
 if (d.editsteps) { const i = +d.editsteps; const box = t.closest('.caprow'); if (box.querySelector('input')) return; box.insertAdjacentHTML('beforeend', `<div class="flds" style="margin-top:6px"><label class="fld">Steps for ${esc(A[i])}<input id="st${i}" type="text" inputmode="numeric" value="${S.steps[i].join(',')}" data-steps="${i}"></label></div>`); $('st' + i).focus(); return; }
 if (d.load) { renaming = -1; return commit(() => { const s = S.saves[+d.load]; S = { ...JSON.parse(s.state), saves: S.saves, tab: 'loadout', chosen: true, setup: 0 }; toast(s.label + ' loaded'); }); }
 if (d.del) { renaming = -1; commit(() => S.saves.splice(+d.del, 1)); toast('Build deleted. Tap Undo to bring it back.'); return; }
 if (d.rn) { renaming = +d.rn; render(); $('rnname')?.focus(); $('rnname')?.select(); return; }
 if (d.rnok) { const k = +d.rnok, v = ($('rnname')?.value || '').trim(); renaming = -1; if (!v) { render(); return; } return commit(() => { const sv = S.saves[k]; sv.label = v; try { const st = JSON.parse(sv.state); if (st.custom) { st.name = v; sv.state = JSON.stringify(st); } } catch (e) { } }); }
 if (d.share) { const sv = S.saves[+d.share]; try { shareSaved(JSON.parse(sv.state), sv.label); } catch (e) { toast("That share link didn't work"); } return; }
 const a = d.act;
 if (a === 'copy') copyText(loadoutText(), 'Loadout copied');
 if (a === 'clearpins') commit(() => S.pins = {});
 if (a === 'autopairs') commit(() => S.pairs = []);
 if (a === 'applyadv') commit(() => { S.plan = cache.adv.plan.slice(); toast('Added to your plan'); });
 if (a === 'tipwhy') { tipWhy = true; try { localStorage.setItem(KEY + '-tipwhy', '1'); } catch (e) { } render(); return; }
 if (a === 'clearplan') commit(() => S.plan = z(21));
 if (a === 'resetbud') commit(() => { S.slots = G[S.g].slots.slice(); S.tokens = G[S.g].tokens.slice(); });
 if (a === 'custom') { commit(() => { pickOpen = false; S = { ...blankCustom(S), saves: S.saves }; S.tab = 'build'; S.setup = firstStep(); }); document.querySelector('.setup')?.scrollIntoView(); }
 if (a === 'snext') { S.asked = { ...(S.asked || {}), [S.setup]: 1 }; if (S.setup === 3) applySpec(); if (S.setup < 6) { S.setup = nextStep(S.setup); render(); document.querySelector('.setup')?.scrollIntoView(); } else finishSetup(); }
 if (a === 'sback') { S.setup = prevStep(S.setup); render(); document.querySelector('.setup')?.scrollIntoView(); }
 if (a === 'sskip') { S.asked = { ...(S.asked || {}), [S.setup]: 1 }; finishSetup(); }
 if (a === 'roletyp') { const g = G[S.g]; if (g && ROLE_POS[g.pos]) { S.focus = { ...ROLE_POS[g.pos] }; render(); } }
 if (a === 'roleclr') { S.focus = {}; render(); }
 if (a === 'cbnone') { S.done = z(21); render(); }
 if (a === 'resetup') { commit(() => { S.setup = firstStep(); }); document.querySelector('.setup')?.scrollIntoView(); }
 if (a === 'save') commit(() => { const label = ($('svname').value || buildName()).trim(); if (S.custom) S.name = label; const { saves, ...rest } = S; const had = (S.saves || []).some(x => x.label === label); S.saves = [{ label, t: Date.now(), state: JSON.stringify(rest) }, ...(S.saves || []).filter(x => x.label !== label)].slice(0, 50); toast(had ? 'Build updated' : 'Build saved'); });
 if (a === 'rncancel') { renaming = -1; render(); }
 if (a === 'resume' && last?.state) { renaming = -1; commit(() => { S = { ...last.state, saves: S.saves, chosen: true, setup: 0 }; }); toast('Welcome back'); }
 if (a === 'restart') { renaming = -1; pickOpen = false; secOpen = false; closeHelp(); commit(() => { S = fresh(S.saves); }); last = null; save(); scrollTo(0, 0); toast('Started over. Tap Undo to go back.'); }
 if (a === 'share') copyText(shareLink(), 'Share link copied: anyone who opens it gets this exact build');
 if (a === 'iosok') { try { localStorage.setItem(KEY + '-iostip', '1'); } catch (e) { } $('iostip')?.remove(); }
 if (a === 'newgame') { pc = {}; savePc(); render(); toast('Pop counts reset'); }
 if (a === 'import') { try { const st = readCode($('code').value); commit(() => { S = { ...st, saves: S.saves, tab: 'loadout' }; }); toast('Build loaded'); } catch (err) { toast("That code didn't work"); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && stageOpen) { stageOpen = false; drawStage(); $('stagebtn').focus(); return; } if (e.key === 'Escape' && helpSheet) { closeHelp(); return; } if (e.key === 'Escape' && secOpen) { secOpen = false; render(); $('secbtn').focus(); return; } if (e.key === 'Escape' && pickOpen) { pickOpen = false; render(); $('pickbtn').focus(); } });
$('undo').addEventListener('click', () => { if (!hist.length) return; const saves = S.saves || []; S = JSON.parse(hist.pop()); if (!((S.saves || []).length > saves.length)) S.saves = saves; renaming = -1; cache = {}; render(); });
document.addEventListener('change', e => {
 const t = e.target, d = t.dataset;
 if (t.id === 'style') return commit(() => { S.style = +t.value; if (S.style2 === S.style) S.style2 = -1; });
 if (t.id === 'style2') return commit(() => S.style2 = +t.value);
 if (t.id === 'sstyle2') { S.style2 = +t.value; render(); return; }
 if (d.pin) return commit(() => { const n = B[+d.pin].n; if (t.value === 'a') delete S.pins[n]; else S.pins[n] = +t.value; });
 if (d.fuse) return commit(() => { const k = +d.fuse; S.pairs = S.pairs || []; S.pairs[k] = t.value === 'a' ? null : [B[+t.value].n, null]; });
 if (d.react) return commit(() => { const k = +d.react, pr = plan.pairs[k]; S.pairs[k] = [B[pr.f].n, +t.value >= 0 ? B[+t.value].n : 'none']; });
 if (t.id === 'p1' || t.id === 'p2') return commit(() => { S[t.id] = +t.value; S.pairs = []; });
 if (t.id === 'capN') return commit(() => S.capN = Math.max(0, Math.min(100, +t.value | 0)));
 if (t.id === 'height') return commit(() => S.h = +t.value);
 if (d.rating) return commit(() => S.r[+d.rating] = Math.max(25, Math.min(99, +t.value | 0)));
 if (d.slot) return commit(() => S.slots[+d.slot] = Math.max(0, Math.min(12, +t.value | 0)));
 if (d.token) return commit(() => S.tokens[+d.token] = Math.max(0, Math.min(40, +t.value | 0)));
 if (d.bonus) return commit(() => S['bonus' + d.bonus] = Math.max(0, Math.min(30, +t.value | 0)));
 if (d.steps) return commit(() => { const i = +d.steps; S.steps[i] = t.value.split(/[^0-9]+/).filter(Boolean).map(Number).filter(x => x > 0 && x < 40).slice(0, 5); S.done[i] = Math.min(S.done[i], S.steps[i].length); S.plan[i] = Math.min(S.plan[i], S.steps[i].length - S.done[i]); });
 if (t.id === 'bcat') { bcat = +t.value; render(); }
 if (t.id === 'bstat') { bstat = t.value; render(); }
 if (t.id === 'bgrade') { bgrade = t.value; render(); }
});
document.addEventListener('input', e => {
 if (e.target.id === 'hq') { hq = e.target.value; filterGuide(); return; }
 if (e.target.id === 'bq') { bq = e.target.value; render(); }
 if (e.target.id === 'gq') { gq = e.target.value; render(); }
 if (e.target.id === 'pq') { pq = e.target.value; render(); }
});
addEventListener('claude:export', e => e.detail.setRows?.('#view', B.map((b, i) => ({ Badge: b.n, Category: C[b.c], Tier: plan ? T[plan.equip[i]] : '', Role: plan ? ({ F: 'Fuse', R: 'Reaction' })[plan.role[i]] || '' : '' }))));
(() => { let app = ''; try { app = window.BadgeIQApp ? window.BadgeIQApp.version() : ''; } catch (e) { } const p = document.createElement('p'); p.id = 'ver'; p.innerHTML = `Badge IQ 27 · version ${VERSION} (${RELEASED})${app ? ' · Android app ' + esc(app) : ''} · <a id="report" href="${REPO}/issues/new" target="_blank" rel="noopener">Report wrong data or a bug</a> · <a href="${REPO}" target="_blank" rel="noopener">Source code (MIT)</a>`; $('foot').appendChild(p); })();
document.addEventListener('click', e => { if (stageOpen && !e.target.closest('#stageslot,#stagepanelslot')) { stageOpen = false; drawStage(); } }, true);
document.addEventListener('click', e => { const a = e.target.closest('#report'); if (a) a.href = reportLink(); }, true);
if (/^#b=/.test(location.hash)) { try { const st = readCode(location.hash); hist.push(JSON.stringify(S)); S = { ...st, saves: S.saves, tab: 'loadout', chosen: true }; setTimeout(() => toast('Shared build loaded. Tap undo to go back.'), 300); } catch (e) { setTimeout(() => toast("That share link didn't work"), 300); } try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
render();
}
