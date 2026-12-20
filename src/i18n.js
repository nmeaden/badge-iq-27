// Badge IQ languages. The app renders in English; this layer translates what's on screen into the chosen
// language. Text is matched as a template: numbers and proper names (badges, players, nicknames, teams) become {}
// and are put back afterwards; game terms (attributes, categories, tiers, playstyles) are translated on their own.
// Badge names stay in English. Translations live in src/lang.json.
const I18N = (() => {
 const LANGS = [['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch']];
 const KEY = 'badgeiq27-lang';
 const D = JSON.parse(document.getElementById('data').textContent);
 const L = JSON.parse(document.getElementById('lang').textContent);
 const STYLES = ['Three-level scorer', 'Catch-and-shoot sniper', 'Slasher', 'Playmaker', 'Lockdown defender', '3-and-D wing', 'Post scorer', 'Rim protector', 'Glass cleaner', 'Stretch big', 'Two-way slasher', 'All-rounder'];
 const NAMES = [...new Set([...D.badges.map(b => b.n), ...D.goats.flatMap(g => [g.name, g.nick, g.team]), ...D.attrs, ...D.cats, ...STYLES,
  'Bronze', 'Silver', 'Gold', 'Hall of Fame', 'Legend', 'HoF', 'Rec', '2KMyPLAYER', 'MyPLAYER', 'nba2klab', 'BuilderLab', '2K Film Room', 'Badge IQ 27', 'Badge IQ', 'GOAT', 'GitHub', 'MIT'])]
  .sort((a, b) => b.length - a.length);
 const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
 const RX = new RegExp(`(^|[^A-Za-z])(${NAMES.map(reEsc).join('|')})(?![A-Za-z])|(\\d+v\\d+|\\d+(?:[.,'’:/]\\d+)*"?)`, 'g');

 // English text -> template + values
 function norm(text) {
  const vals = [];
  const raw = text.replace(RX, (m, pre, name, num) => { if (name) { vals.push(name); return pre + '{}'; } vals.push(num); return '{}'; });
  // lists like "A, B, C" of names collapse into one {} so one template covers any length
  const parts = raw.split('{}'), outV = []; let tpl = parts[0];
  for (let i = 1; i < parts.length; i++) {
   if (i > 1 && parts[i - 1] === ', ' && outV.length) { outV[outV.length - 1] += ', ' + vals[i - 1]; tpl = tpl.slice(0, -2) + parts[i]; continue; }
   outV.push(vals[i - 1]); tpl += '{}' + parts[i];
  }
  return { tpl, vals: outV };
 }
 let lang = 'en';
 try { lang = localStorage.getItem(KEY) || ((navigator.language || 'en').slice(0, 2).toLowerCase()); } catch (e) { }
 if (!L[lang]) lang = 'en';

 function tr(text) {
  if (lang === 'en' || !text) return text;
  const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2];
  if (!core || !/[A-Za-z]/.test(core)) return text;
  const pack = L[lang], { tpl, vals } = norm(core);
  const term = v => pack.terms[v] ?? v;
  let out = pack.t[tpl];
  if (out === undefined) {
   if (/[A-Za-z]/.test(tpl.replace(/\{\}/g, ''))) return text;   // unknown sentence: leave English
   out = tpl;                                                       // only names/terms: translate the terms
  }
  let k = 0;
  out = out.replace(/\{(\d*)\}/g, (_, d) => { const i = d === '' ? k++ : +d; return vals[i] === undefined ? '' : term(vals[i]); });
  return m[1] + out + m[3];
 }

 const ATTRS = ['placeholder', 'aria-label', 'title'];
 function doText(n) {
  if (n.parentElement && n.parentElement.closest('script,style,textarea,[data-notr]')) return;
  if (n.__en === undefined || (n.nodeValue !== n.__tr)) n.__en = n.nodeValue;
  const v = tr(n.__en);
  n.__tr = v;
  if (n.nodeValue !== v) n.nodeValue = v;
 }
 function doEl(el) {
  if (el.closest && el.closest('[data-notr]')) return;
  for (const a of ATTRS) {
   if (!el.hasAttribute || !el.hasAttribute(a)) continue;
   el.__ena = el.__ena || {}; el.__tra = el.__tra || {};
   const cur = el.getAttribute(a);
   if (el.__ena[a] === undefined || cur !== el.__tra[a]) el.__ena[a] = cur;
   const v = tr(el.__ena[a]); el.__tra[a] = v;
   if (cur !== v) el.setAttribute(a, v);
  }
 }
 function walk(root) {
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1) return;
  doEl(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n; while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
 }
 let busy = false;
 const mo = new MutationObserver(list => {
  if (busy) return; busy = true;
  try { for (const r of list) { if (r.type === 'childList') r.addedNodes.forEach(walk); else if (r.type === 'characterData') doText(r.target); else doEl(r.target); } }
  finally { busy = false; }
 });

 // flag picker
 const FLAG = {
  en: '<svg viewBox="0 0 60 30" width="30" height="18" aria-hidden="true"><clipPath id="ukc{i}"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#ukc{i})" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></svg>',
  es: '<svg viewBox="0 0 60 30" width="30" height="18" aria-hidden="true"><path d="M0 0h60v30H0z" fill="#AA151B"/><path d="M0 7.5h60v15H0z" fill="#F1BF00"/></svg>',
  fr: '<svg viewBox="0 0 60 30" width="30" height="18" aria-hidden="true"><path d="M0 0h20v30H0z" fill="#002654"/><path d="M20 0h20v30H20z" fill="#fff"/><path d="M40 0h20v30H40z" fill="#CE1126"/></svg>',
  de: '<svg viewBox="0 0 60 30" width="30" height="18" aria-hidden="true"><path d="M0 0h60v10H0z" fill="#000"/><path d="M0 10h60v10H0z" fill="#DD0000"/><path d="M0 20h60v10H0z" fill="#FFCE00"/></svg>'
 };
 let fi = 0; const flag = c => FLAG[c].replace(/\{i\}/g, String(fi++));
 const box = document.createElement('div'); box.className = 'langbox'; box.setAttribute('data-notr', '');
 function drawBox(open) {
  const cur = LANGS.find(x => x[0] === lang);
  box.innerHTML = `<button type="button" class="langbtn" aria-haspopup="true" aria-expanded="${open}" aria-label="Language: ${cur[1]}">${flag(lang)}<span>${lang.toUpperCase()}</span></button>` +
   (open ? `<div class="langlist" role="menu">${LANGS.map(([c, n]) => `<button type="button" role="menuitemradio" aria-checked="${c === lang}" data-lang="${c}">${flag(c)}<span>${n}</span></button>`).join('')}</div>` : '');
 }
 function set(c) {
  lang = L[c] ? c : 'en';
  try { localStorage.setItem(KEY, lang); } catch (e) { }
  document.documentElement.lang = lang;
  busy = true; try { walk(document.body); } finally { busy = false; }
  drawBox(false);
 }
 box.addEventListener('click', e => {
  e.stopPropagation();
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.lang) { set(b.dataset.lang); box.querySelector('.langbtn').focus(); return; }
  drawBox(box.querySelector('.langlist') === null);
 });
 document.addEventListener('click', e => { if (!box.contains(e.target) && box.querySelector('.langlist')) drawBox(false); });
 document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.querySelector('.langlist')) { drawBox(false); box.querySelector('.langbtn').focus(); } });

 function start() {
  (document.getElementById('langslot') || document.body).appendChild(box); drawBox(false);
  document.documentElement.lang = lang;
  if (lang !== 'en') { busy = true; try { walk(document.body); } finally { busy = false; } }
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
 }
 return { start, tr, norm, get lang() { return lang; }, set, LANGS };
})();
I18N.start();
