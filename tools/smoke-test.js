/* Production smoke test for Office by bittuhere.
 * Serves nothing itself — expects the suite at BASE. Run:
 *   node tools/smoke-test.js [baseUrl]
 */
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:8123';
let pass = 0, fail = 0;
const errs = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (detail ? ' — ' + detail : '')); }
}

(async () => {
  const browser = await chromium.launch();
  const pageErrors = new Map();
  const collect = p => {
    const arr = [];
    pageErrors.set(p, arr);
    p.on('pageerror', e => { arr.push(e.message); console.log('  PAGEERROR on ' + p.url() + ': ' + e.message); });
  };

  // ---------------- dashboard ----------------
  console.log('\n== Dashboard ==');
  {
    const page = await browser.newPage();
    collect(page);
    await page.goto(BASE + '/', { waitUntil: 'load' });
    await page.waitForTimeout(400);
    check('dashboard title', /Office by bittuhere/i.test(await page.title()));
    check('canonical', (await page.getAttribute('link[rel=canonical]', 'href')) === 'https://msoffice-bittuhere.pages.dev/');
    check('og:url', (await page.getAttribute('meta[property="og:url"]', 'content')) === 'https://msoffice-bittuhere.pages.dev/');
    check('og:image', (await page.getAttribute('meta[property="og:image"]', 'content')) === 'https://msoffice-bittuhere.pages.dev/assets/og-image.png');
    check('twitter card', (await page.getAttribute('meta[name="twitter:card"]', 'content')) === 'summary_large_image');
    check('JSON-LD present', await page.evaluate(() => !!document.querySelector('script[type="application/ld+json"]')));
    check('4 app tiles', await page.locator('#tiles .tile').count() === 4);
    check('wordmark', (await page.textContent('#wordmark')).includes('Office'));
    // search filter
    await page.fill('#q', 'word');
    await page.waitForTimeout(100);
    check('search filters tiles', await page.locator('#tiles .tile:visible').count() === 1);
    await page.fill('#q', '');
    // theme toggle
    await page.click('#themeBtn');
    await page.waitForTimeout(100);
    check('dark mode toggles', await page.evaluate(() => document.body.classList.contains('dark')));
    // username edit
    await page.click('#username');
    await page.waitForTimeout(100);
    check('username editor opens', await page.locator('#userchip input[type=text]').count() === 1);
    await page.keyboard.press('Escape');
    check('no page errors on dashboard', (pageErrors.get(page) || []).length === 0, (pageErrors.get(page) || []).join('; '));
    await page.close();
  }

  // ---------------- apps ----------------
  const apps = [
    ['excel', 'X', 'Excel'],
    ['word', 'W', 'Word'],
    ['powerpoint', 'P', 'PowerPoint'],
    ['onenote', 'ON', 'OneNote'],
  ];
  console.log('\n== Apps ==');
  for (const [id, ns, label] of apps) {
    const page = await browser.newPage();
    collect(page);
    await page.goto(`${BASE}/${id}/`, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    check(`${label}: namespace ${ns} exposed`, await page.evaluate(n => typeof window[n] === 'object' && window[n] !== null, ns));
    check(`${label}: title has brand`, /Office by bittuhere/i.test(await page.title()));
    check(`${label}: canonical`, (await page.getAttribute('link[rel=canonical]', 'href')) === `https://msoffice-bittuhere.pages.dev/${id}/`);
    check(`${label}: og tags`, (await page.getAttribute('meta[property="og:type"]', 'content')) === 'website');
    check(`${label}: back-home link`, await page.locator('#back-home').count() === 1);
    const href = await page.getAttribute('#back-home', 'href');
    check(`${label}: back-home href resolved`, typeof href === 'string' && (href === '../index.html' || href === 'https://msoffice-bittuhere.pages.dev/'), href);
    // transcribe base override hook exists on onenote
    if (id === 'onenote') {
      check('onenote: transcribe API', await page.evaluate(() => typeof window.ON.openTranscribe === 'function'));
    }
    check(`${label}: no page errors`, (pageErrors.get(page) || []).length === 0, (pageErrors.get(page) || []).join('; '));
    await page.close();
  }

  // ---------------- misc pages ----------------
  console.log('\n== Docs & infra ==');
  {
    const page = await browser.newPage();
    collect(page);
    for (const doc of ['getting-started', 'architecture', 'deployment', 'seo', 'testing', 'faq', 'privacy']) {
      await page.goto(`${BASE}/docs/${doc}.html`, { waitUntil: 'load' });
      check(`docs/${doc} loads`, (await page.title()).length > 0 && !(await page.title()).includes('404'));
    }
    await page.goto(BASE + '/404.html', { waitUntil: 'load' });
    check('404 page', /not found/i.test(await page.title()));
    const r = await page.request.get(BASE + '/robots.txt');
    check('robots.txt', r.status() === 200 && (await r.text()).includes('Sitemap'));
    const s = await page.request.get(BASE + '/sitemap.xml');
    check('sitemap.xml', s.status() === 200 && (await s.text()).includes('msoffice-bittuhere.pages.dev'));
    const m = await page.request.get(BASE + '/manifest.json');
    check('manifest.json', m.status() === 200);
    await page.close();
  }

  await browser.close();
  console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(2); });
