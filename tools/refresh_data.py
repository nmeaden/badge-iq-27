#!/usr/bin/env python3
"""Re-pulls the badge and GOAT data after a game patch and shows what changed.

  python3 tools/refresh_data.py           # download, compare with src/data.json, print the changes
  python3 tools/refresh_data.py --write   # also save the new src/data.json and tests/goat_tiers.json

Sources (the same ones credited in the app):
  nba2klab.com     badge requirements, token costs, height caps, fuse/react pairings, GOAT ratings and cap steps
  2kmyplayer.com   GOAT slot and token budgets, and each GOAT's badge list (used to check the tier engine)
Pop counts come from BuilderLab's chart on 2kfilmroom.com, which blocks scripts, so they are kept from the
current data.json. A new badge gets zero pops and a warning; fill it in by hand.

After --write: run `node tests/run.mjs`, then `python3 tools/build.py --sign KEY`, and bump the version.
Uses only the Python standard library.
"""
import argparse, collections, datetime, html, json, os, re, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAB = 'https://www.nba2klab.com'
MYP = 'https://2kmyplayer.com'
UA = {'User-Agent': 'Mozilla/5.0 (badge-iq-27 data refresh)'}
ATTR = ["Close Shot", "Driving Layup", "Driving Dunk", "Standing Dunk", "Post Control", "Mid-Range Shot", "Three-Point Shot",
        "Free Throw", "Pass Accuracy", "Ball Handle", "Speed With Ball", "Interior Defense", "Perimeter Defense", "Steal", "Block",
        "Offensive Rebound", "Defensive Rebound", "Speed", "Agility", "Strength", "Vertical"]
KEY = ["closeShot", "drivingLayup", "drivingDunk", "standingDunk", "postControl", "midRange", "threePoint", "freeThrow",
       "passAccuracy", "ballHandle", "speedWithBall", "interiorDefense", "perimeterDefense", "steal", "block", "offensiveRebound",
       "defensiveRebound", "speed", "agility", "strength", "vertical"]
CATS = ["Finishing", "Shooting", "Playmaking", "Defense", "Rebounding", "Physicals"]
CATMAP = {'Finishing': 0, 'Shooting': 1, 'Playmaking': 2, 'Defense': 3, 'Rebounding': 4, 'Physical': 5, 'Physicals': 5}
HKEYS = ["five_nine", "five_ten", "five_eleven", "six", "six_one", "six_two", "six_three", "six_four", "six_five", "six_six",
         "six_seven", "six_eight", "six_nine", "six_ten", "six_eleven", "seven", "seven_one", "seven_two", "seven_three", "seven_four"]
CAPT = {'Unavailable': 0, 'Locked': 0, 'Bronze': 1, 'Silver': 2, 'Gold': 3, 'HoF': 4}
TIER = {'Bronze': 1, 'Silver': 2, 'Gold': 3, 'HOF': 4, 'HoF': 4}
_cache = {}


def get(url, tries=3):
    if url in _cache:
        return _cache[url]
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                _cache[url] = r.read().decode('utf-8', 'replace')
                return _cache[url]
        except Exception as e:
            if k == tries - 1:
                raise RuntimeError(f'could not download {url}: {e}')
            time.sleep(2 * (k + 1))


def next_data(page):
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', page, re.S)
    if not m:
        raise RuntimeError('page has no __NEXT_DATA__ (site layout changed?)')
    return json.loads(m.group(1))['props']['pageProps']


def js_object(src, start, open_ch='{', close_ch='}'):
    """Turn a JS object/array literal (unquoted keys) starting at src[start] into Python."""
    d = 0
    for n in range(start, len(src)):
        if src[n] == open_ch:
            d += 1
        elif src[n] == close_ch:
            d -= 1
            if not d:
                lit = src[start:n + 1]
                return json.loads(re.sub(r'([{,])([A-Za-z_$][\w$]*):', r'\1"\2":', lit))
    raise RuntimeError('unterminated literal')


def lab():
    pages = {p: get(f'{LAB}/{p}') for p in ['badge-requirements', 'badge-tokens', 'badge-max-level-by-height', 'fuse-react-badges', 'goat-builds']}
    srcs = sorted({s for pg in pages.values() for s in re.findall(r'(/_next/static/chunks/[^"\']+\.js)', pg)})
    chunks = {s: get(LAB + s) for s in srcs if '/npm.' not in s and 'polyfills' not in s and 'webpack' not in s}
    every = '\n'.join(chunks.values())

    tok = {m.group(1): [0] + [int(m.group(i)) for i in (2, 3, 4, 5)]
           for m in re.finditer(r'badge:"([^"]+)",id:"[^"]+",bronze:(\d+),silver:(\d+),gold:(\d+),hof:(\d+)\}', every)}
    best = max(chunks.values(), key=lambda s: len(re.findall(r'badge:"[^"]+",category:"', s)))
    desc = {}
    for m in re.finditer(r'badge:"([^"]+)",category:"([^"]+)",description:"((?:[^"\\]|\\.)*)"', best):
        desc.setdefault(m.group(1), (m.group(2), json.loads('"' + m.group(3) + '"')))

    caps = None
    for s in chunks.values():
        i = s.find('five_nine:"')
        if i < 0:
            continue
        st = s.rfind('[', 0, s.rfind('{', 0, i))
        rows = js_object(s, st, '[', ']')
        caps = {r['badge']: [CAPT[r[k]] for k in HKEYS] for r in rows}
        break
    fuse = next(v for k, v in chunks.items() if 'pages/fuse-react-badges' in k)
    fi = fuse.find(',F={') + 3
    ranges = js_object(fuse, fi)
    pairs = js_object(fuse, fuse.find('A={', fi) + 2)

    unlocks = next_data(pages['badge-requirements'])['badgeUnlocks']
    builds = next_data(pages['goat-builds'])['builds']
    for name, v in [('token costs', tok), ('descriptions', desc), ('height caps', caps), ('pairings', pairs), ('requirements', unlocks), ('GOAT builds', builds)]:
        if not v:
            raise RuntimeError(f'found no {name} on nba2klab (site layout changed?)')
    return tok, desc, caps, ranges, pairs, unlocks, builds


def myplayer():
    listing = get(f'{MYP}/goat-builds')
    slugs = sorted(set(re.findall(r'/goat-builds/([a-z0-9\-]+-2k27-s\d+)', listing)))
    out = {}
    for slug in slugs:
        s = get(f'{MYP}/goat-builds/{slug}')
        t = re.sub(r'<script.*?</script>|<style.*?</style>', '', s, flags=re.S)
        t = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', t)))
        bud = {}
        for c in CATS:
            mm = re.search(c + r' (\d+) SLOTS? (\d+)', t)
            bud[c] = [int(mm.group(1)), int(mm.group(2))] if mm else None
        bm = re.search(r'Badges \d+ earned.*?(?=Animations|Signature|$)', t)
        badges = {b.strip(): tier for b, tier in re.findall(r"([A-Z][A-Za-z'\- ]+?) (HOF|Gold|Silver|Bronze)\b", bm.group(0) if bm else '')}
        out[slug] = {'budget': bud, 'badges': badges}
    if not out:
        raise RuntimeError('found no GOAT pages on 2kmyplayer (site layout changed?)')
    return out


def inch(s):
    m = re.match(r"(\d+)'(\d+)", s)
    return int(m.group(1)) * 12 + int(m.group(2))


def tier_of(b, r, h):
    if h < b['lo'] or h > b['hi']:
        return 0
    for t in (4, 3, 2, 1):
        ok = [r[q[0]] >= q[t] for q in b['req']]
        if all(ok) if b['all'] else any(ok):
            return t
    return 0


def build(old):
    tok, desc, caps, ranges, pairs, unlocks, builds = lab()
    myp = myplayer()
    warn = []
    req = collections.defaultdict(list)
    for r in unlocks:
        vals = [r[k] if isinstance(r[k], int) else 100 for k in ('Bronze', 'Silver', 'Gold', 'HoF')]
        req[r['Badge']].append([ATTR.index(r['Attribute']), *vals, 1 if r['Type'] == 'Primary' else 0])
    oldpops = {b['n']: b['pops'] for b in old['badges']}
    badges = []
    for n in sorted(pairs):
        rr = req[n]
        if n not in desc or n not in tok or n not in caps or not rr:
            warn.append(f'{n}: missing ' + ', '.join(k for k, v in [('category', desc), ('tokens', tok), ('height caps', caps)] if n not in v) + ('' if rr else ' requirements'))
            continue
        lo, hi = ranges[n]
        pops = oldpops.get(n)
        if pops is None:
            warn.append(f'{n}: new badge, pop counts set to 0, add them from the BuilderLab chart')
            pops = [0, 0, 0, 0, 0]
        badges.append({'n': n, 'c': CATMAP[desc[n][0]], 'd': desc[n][1], 'cost': tok[n], 'req': [x[:5] for x in rr],
                       'all': bool(rr[0][5]) if len(rr) > 1 else True, 'lo': 69 + lo, 'hi': 69 + hi, 'cap': caps[n], 'pops': pops})
    idx = {b['n']: i for i, b in enumerate(badges)}
    for b in badges:
        b['to'] = sorted(idx[x] for x in pairs[b['n']] if x in idx)
    order = ['n', 'c', 'd', 'cost', 'req', 'all', 'lo', 'hi', 'cap', 'to', 'pops']
    badges = [{k: b[k] for k in order} for b in badges]

    goats, expected = [], {}
    for g in sorted(builds, key=lambda g: (["PG", "SG", "SF", "PF", "C"].index(g['position']), g['name'])):
        r = {}
        for grp in ['finishing', 'shooting', 'playmaking', 'defense', 'rebounding', 'physicals']:
            r.update(g[grp])
        slug = [k for k in myp if k.split('-2k27')[0] == g['slug'].replace("'", '')]
        m = myp[slug[0]] if slug else None
        if not m or not all(m['budget'].values()):
            prev = next((x for x in old['goats'] if x['name'] == g['name']), None)
            warn.append(f"{g['name']}: no 2KMyPLAYER budget found" + (', kept the old one' if prev else ', slots/tokens unknown'))
            slots, tokens = (prev['slots'], prev['tokens']) if prev else ([0] * 6, [0] * 6)
        else:
            slots, tokens = [m['budget'][c][0] for c in CATS], [m['budget'][c][1] for c in CATS]
        goat = {'name': g['name'], 'nick': g['buildName'], 'pos': g['position'], 'h': inch(g['height']), 'w': int(g['weight'].split()[0]),
                'ws': inch(g['wingspan']), 'season': int(re.sub(r'\D', '', g['season']) or 0), 'team': g['team'], 'unlock': g['unlock'],
                'r': [r[k] for k in KEY], 'steps': [g['capBreakers'].get(k, []) for k in KEY], 'lim': [g['limits'][k] for k in KEY],
                'slots': slots, 'tokens': tokens}
        goats.append(goat)
        if m and m['badges']:
            have = {k.lower(): TIER[v] for k, v in m['badges'].items()}
            expected[g['name']] = {b['n']: have.get(b['n'].lower(), 0) for b in badges}
    new = {'attrs': ATTR, 'cats': CATS, 'badges': badges, 'goats': goats, 'checked': datetime.date.today().strftime('%-d %b %Y')}
    if old.get('tests'):
        new['tests'] = old['tests']  # badge test results: refresh with tools/fetch_tests.py
    if old.get('community'):
        new['community'] = old['community']  # community ratings from 2K27 badge guides (edited by hand)
    return new, expected, warn


def diff(old, new):
    out = []
    ob, nb = {b['n']: b for b in old['badges']}, {b['n']: b for b in new['badges']}
    oname = [b['n'] for b in old['badges']]
    nname = [b['n'] for b in new['badges']]
    for n in sorted(set(ob) - set(nb)):
        out.append(f'badge removed: {n}')
    for n in sorted(set(nb) - set(ob)):
        out.append(f'badge added: {n}')
    for n in sorted(set(ob) & set(nb)):
        a, b = ob[n], nb[n]
        for k in b:
            if k == 'to':
                ta, tb = {oname[i] for i in a['to']}, {nname[i] for i in b['to']}
                if ta != tb:
                    out.append(f'{n} reactions: +{sorted(tb - ta)} -{sorted(ta - tb)}')
            elif a.get(k) != b[k] and k != 'd':
                out.append(f'{n} {k}: {a.get(k)} -> {b[k]}')
    og, ng = {g['name']: g for g in old['goats']}, {g['name']: g for g in new['goats']}
    for n in sorted(set(og) ^ set(ng)):
        out.append(('GOAT added: ' if n in ng else 'GOAT removed: ') + n)
    for n in sorted(set(og) & set(ng)):
        a, b = og[n], ng[n]
        for k in b:
            if k in ('r', 'steps', 'lim'):
                for i, (x, y) in enumerate(zip(a[k], b[k])):
                    if x != y:
                        out.append(f'{n} {ATTR[i]} {k}: {x} -> {y}')
            elif a.get(k) != b[k]:
                out.append(f'{n} {k}: {a.get(k)} -> {b[k]}')
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true', help='save src/data.json and tests/goat_tiers.json')
    a = ap.parse_args()
    path = os.path.join(ROOT, 'src', 'data.json')
    old = json.load(open(path, encoding='utf-8'))
    new, expected, warn = build(old)
    bad = [(g['name'], b['n'], tier_of(b, g['r'], g['h']), expected[g['name']][b['n']])
           for g in new['goats'] if g['name'] in expected for b in new['badges'] if tier_of(b, g['r'], g['h']) != expected[g['name']][b['n']]]
    changes = diff(old, new)
    print(f"{len(new['badges'])} badges, {len(new['goats'])} GOAT builds, {sum(len(v) for v in expected.values())} GOAT badge tiers to check")
    print(f'\n{len(changes)} change(s) since {old.get("checked", "last check")}:' if changes else '\nNo data changes.')
    for c in changes:
        print('  ' + c)
    for w in warn:
        print('WARNING ' + w)
    if bad:
        print(f'\nTier engine disagrees with 2KMyPLAYER on {len(bad)} tiers (first 20):')
        for x in bad[:20]:
            print(f'  {x[0]} {x[1]}: engine {x[2]}, 2KMyPLAYER {x[3]}')
    if a.write:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(json.dumps(new, separators=(',', ':'), ensure_ascii=False))
        with open(os.path.join(ROOT, 'tests', 'goat_tiers.json'), 'w', encoding='utf-8') as f:
            json.dump({'source': '2KMyPLAYER GOAT build pages, checked ' + new['checked'], 'builds': expected}, f, indent=0)
        print('\nSaved src/data.json and tests/goat_tiers.json. Next: node tests/run.mjs, update the "Data checked" date in src/head.html, rebuild.')
    elif changes:
        print('\nRun again with --write to save these changes.')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
