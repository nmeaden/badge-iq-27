#!/usr/bin/env python3
"""Pulls nba2klab's 2K27 badge test results into src/data.json ("tests").

  python3 tools/fetch_tests.py           # download and print what each test measured, per tier
  python3 tools/fetch_tests.py --write   # also save them into src/data.json

nba2klab tests a badge by repeating the same play hundreds of times at every badge level (for example 200 shots
every 5 milliseconds through the green window) and publishes the results on https://www.nba2klab.com/badges/<badge>.
Badge IQ stores one headline number per tier (None, Bronze, Silver, Gold, HoF, Legend): the average across the
chart, or the figure their write-up gives. Badges without a 2K27 test, or whose test isn't a per-tier number
(Brick Wall and Pick Dodger are a matchup grid), are skipped and the app links to nba2klab instead.
Uses only the Python standard library.
"""
import argparse, json, os, re, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAB = 'https://www.nba2klab.com/badges/'
UA = {'User-Agent': 'Mozilla/5.0 (badge-iq-27 data refresh)'}
TIERS = ['noBadgeData', 'bronzeBadgeData', 'silverBadgeData', 'goldBadgeData', 'hofBadgeData', 'legendBadgeData']
NAMES = ['None', 'Bronze', 'Silver', 'Gold', 'HoF', 'Legend']

# What each test measures, in plain words. lower=True when a smaller number is better for the badge owner.
META = {
 'Arc Cadence': ('Make % on moving threes', '%', 'Shots every 5 ms through the green window at each badge level'),
 'Bail Out': ('Catch % on bail-out passes', '%', 'Passes out of a jump shot or layup at each badge level'),
 'Break Starter': ('Clean outlet passes', '%', 'Deep outlet passes after a defensive rebound, counting clean catches'),
 'Challenger': ('Shooter make % when you contest', '%', 'Lightly contested shots every 5 ms through the green window', True),
 'Deadeye': ('Make % when bothered', '%', 'Contested shots every 5 ms through the green window'),
 'Dimer': ("Teammate's catch-and-shoot make %", '%', 'Same shooter catching passes from passers with each badge level'),
 'Float Game': ('Floater green window', '% bigger', 'Floater green window size compared with no badge'),
 'Handles For Days': ('Time until stamina runs out', 's', 'Chained dribble moves until the energy bar runs out'),
 'Lightning Launch': ('Launch speed', '% faster', 'First-step speed attacking from the perimeter'),
 'Limitless Range': ('Make % from 27 ft', '%', 'Shots every 5 ms through the green window from 27 and 30 ft'),
 'Mini Marksman': ('Make % over taller defenders', '%', 'Shots every 5 ms through the green window over a longer defender'),
 'Pace': ('Sprint speed with the ball', '% faster', 'Sprint speed of the ball handler at each badge level'),
 'Post Fade Phenom': ('Make % on post fades', '%', 'Post fades every 5 ms through the green window'),
 'Quick Trigger': ('Make % on no-dip shots', '%', 'No-dip jump shots every 5 ms through the green window'),
 'Set And Fire': ('Make % on set threes', '%', '200 shots every 5 ms through the green window at each badge level'),
 'Smooth Operator': ('Make % on moving mid-range shots', '%', 'Moving mid-range shots every 5 ms through the green window'),
 'Static Middy': ('Make % on set mid-range shots', '%', 'Set mid-range shots every 5 ms through the green window'),
}


def get(url):
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception:
            if k == 2:
                raise
            time.sleep(2)


def post(slug):
    page = get(LAB + slug)
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', page, re.S)
    pd = json.loads(m.group(1))['props']['pageProps'].get('postData') or []
    return pd[0] if pd and pd[0].get('gameYear') == '2k27' else None


def text(blocks):
    return '\n'.join(''.join(c.get('text', '') for c in b.get('children', [])) for b in (blocks or []) if b.get('_type') == 'block')


def series(txt, after=None):
    """Numbers for None..Legend from lines like 'No Badge - 60.5%' (optionally after a heading)."""
    if after:
        i = txt.find(after)
        if i < 0:
            return None
        txt = txt[i + len(after):]
    out = []
    for name in ['(?:None|No Badge)', 'Bronze', 'Silver', 'Gold', '(?:HoF|HOF)', 'Legend']:
        m = re.search(name + r'\s*[-=:]\s*([\d.]+)\s*%', txt)
        if not m:
            return None
        out.append(float(m.group(1)))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--write', action='store_true')
    a = ap.parse_args()
    path = os.path.join(ROOT, 'src', 'data.json')
    data = json.load(open(path))
    tests = {}
    for b in data['badges']:
        slug = re.sub(r'[^a-z0-9]+', '-', b['n'].lower()).strip('-')
        p = post(slug)
        if not p:
            continue
        key = next((k for k in META if k.lower() == b['n'].lower()), None)
        if not key:
            print(f'  {b["n"]}: tested on nba2klab but not a per-tier number, linked only')
            tests[b['n']] = {'slug': slug}
            continue
        label, unit, method, *lower = META[key]
        res = text(p.get('testResults'))
        v, v2 = None, None
        if p.get('goldBadgeData') and all(p.get(t) for t in TIERS):
            v = [round(sum(float(x) for x in p[t]) / len(p[t]), 1) for t in TIERS]
        elif key == 'Deadeye':
            v, v2 = series(res, 'Bothered'), ['Make % when semi-open', series(res, 'Semi Open')]
        elif key == 'Limitless Range':
            v, v2 = series(res, '27FT'), ['Make % from 30 ft', series(res, '30FT')]
        else:
            v = series(res)
        if not v:
            print(f'  {b["n"]}: could not read the numbers, linked only')
            tests[b['n']] = {'slug': slug}
            continue
        e = {'slug': slug, 'm': label, 'u': unit, 'how': method, 'v': v}
        if lower:
            e['lower'] = True
        if v2 and v2[1]:
            e['v2'] = v2
        tests[b['n']] = e
        print(f'  {b["n"]}: {label}: ' + ', '.join(f'{n} {x}' for n, x in zip(NAMES, v)))
    print(f'{len(tests)} badges tested on nba2klab for 2K27')
    if a.write:
        data['tests'] = tests
        json.dump(data, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
        print('saved src/data.json')


if __name__ == '__main__':
    sys.exit(main())
