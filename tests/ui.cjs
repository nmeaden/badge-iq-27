// Browser smoke test. Run after tools/build.py: node tests/ui.cjs  (needs Playwright + Chromium)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const url = 'file://' + path.resolve(__dirname, '..', 'index.html');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 400, height: 860 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  await page.goto(url);
  ok(await page.isVisible('text=Pick a build to start'), 'opens on the pick-a-build screen');
  await page.click('button.goat >> nth=0');
  for (const [id, label] of await page.$$eval('#tabs button', bs => bs.map(b => [b.dataset.tab, b.textContent]))) {
    await page.click(`#tabs button[data-tab="${id}"]`);
    ok((await page.textContent('#view')).length > 100, `tab ${label} renders`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `tab ${label} fits a 400px phone`);
  }
  await page.click('#tabs button[data-tab="pops"]');
  const pop = page.locator('[data-pop]').first();
  if (await pop.count()) {
    await pop.click(); await pop.click();
    ok(/^2 \//.test(await page.locator('.popc .num').first().textContent()), 'pop counter counts taps');
    await page.click('[data-act="newgame"]');
    ok(/^0 \//.test(await page.locator('.popc .num').first().textContent()), 'new game resets counts');
  } else ok(false, 'pop counter has pairs to count');
  await page.click('#tabs button[data-tab="build"]');
  await page.evaluate(() => { window.__copied = null; navigator.clipboard.writeText = t => { window.__copied = t; return Promise.resolve(); }; });
  await page.click('[data-act="share"]');
  const link = await page.evaluate(() => window.__copied);
  ok(/^https:\/\/nmeaden\.github\.io\/badge-iq-27\/#b=BIQ1\.[A-Za-z0-9_-]+$/.test(link || ''), 'share button copies a link');
  const p2 = await browser.newPage({ viewport: { width: 400, height: 860 } });
  p2.on('pageerror', e => errors.push(e.message));
  await p2.goto(url + link.slice(link.indexOf('#')));
  ok(await p2.isVisible('#tabs'), 'opening a share link loads the build');
  ok((await p2.textContent('#who')) === (await page.textContent('#who')), 'shared build matches the original');
  await p2.click('#tabs button[data-tab="build"]');
  await p2.fill('#code', link); await p2.click('[data-act="import"]');
  ok(!(await p2.textContent('#toast')).includes("didn't"), 'pasting a link into Load code works');
  const href = await page.evaluate(() => { const a = document.getElementById('report'); a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return a.href; });
  ok(href.startsWith('https://github.com/nmeaden/badge-iq-27/issues/new?') && href.includes('Badge%20IQ'), 'report link prefills version and build');
  await page.click('[data-act="custom"]');
  ok(await page.isVisible('text=Custom build: you enter the numbers.'), 'custom build shows the notice');
  ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all UI checks passed');
  process.exit(fails ? 1 : 0);
})();
