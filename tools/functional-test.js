/* Functional persistence test: create content in each app, save, reload, verify. */
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://127.0.0.1:8123';
let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (detail ? ' — ' + detail : '')); }
}

(async () => {
  const browser = await chromium.launch();

  // ---------------- Excel ----------------
  console.log('\n== Excel functional ==');
  {
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + '/excel/', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof X === 'object' && typeof X.commitCell === 'function', { timeout: 10000 });
    const r1 = await page.evaluate(() => {
      X.commitCell(0, 0, '=1+2');
      X.commitCell(1, 0, 10);
      X.commitCell(2, 0, '=A1*A2');
      X.recalcAll();
      return { v1: X.cellDisplay(0, 0).text, v3: X.cellDisplay(2, 0).text };
    });
    check('excel formula evaluates', r1.v1 === '3', JSON.stringify(r1));
    check('excel formula chain evaluates', r1.v3 === '30', JSON.stringify(r1));
    await page.evaluate(() => X.saveDoc(true));
    await page.waitForTimeout(500);
    check('excel no page errors', errs.length === 0, errs.join('; '));
    // reload and wait for session restore to finish
    await page.reload({ waitUntil: 'load' });
    const restored = await page.waitForFunction(() => {
      if (typeof X === 'object' && X.cellDisplay) {
        const d = X.cellDisplay(2, 0);
        if (d && d.text) return d.text;
      }
      return false;
    }, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
    check('excel persists after reload', restored === '30', String(restored));
    await page.close();
  }

  // ---------------- Word ----------------
  console.log('\n== Word functional ==');
  {
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + '/word/', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof W === 'object' && typeof W.state === 'object' && typeof W.saveDoc === 'function', { timeout: 10000 });
    // type real content into the contenteditable page (proper .page structure)
    await page.click('#pages');
    await page.keyboard.type('Hello from the smoke test.');
    await page.waitForTimeout(150);
    await page.evaluate(() => W.saveDoc(true));
    check('word edits + saves', errs.length === 0, errs.join('; '));
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: 'load' });
    const restored = await page.waitForFunction(() => {
      const el = document.getElementById('pages');
      return el && el.textContent.includes('Hello from the smoke test') ? el.textContent : false;
    }, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
    check('word persists after reload', !!restored && /Hello from the smoke test/.test(restored), String(restored));
    await page.close();
  }

  // ---------------- PowerPoint ----------------
  console.log('\n== PowerPoint functional ==');
  {
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + '/powerpoint/', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof P === 'object' && P.state && P.state.slides, { timeout: 10000 });
    const before = await page.evaluate(() => P.state.slides.length);
    await page.evaluate(() => P.addSlide());
    const after = await page.evaluate(() => P.state.slides.length);
    check('powerpoint addSlide', after === before + 1, `${before} → ${after}`);
    await page.evaluate(() => P.saveDoc && P.saveDoc(true));
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: 'load' });
    const slides = await page.waitForFunction(() => {
      if (typeof P === 'object' && P.state && P.state.slides) return P.state.slides.length;
      return false;
    }, { timeout: 8000 }).then(h => h.jsonValue()).catch(() => null);
    check('powerpoint persists after reload', slides === after, `${after} → ${slides}`);
    check('powerpoint no page errors', errs.length === 0, errs.join('; '));
    await page.close();
  }

  // ---------------- OneNote ----------------
  console.log('\n== OneNote functional ==');
  {
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(BASE + '/onenote/', { waitUntil: 'load' });
    await page.waitForFunction(() => typeof ON === 'object' && typeof ON.lib === 'function', { timeout: 10000 });
    const lib = await page.evaluate(() => Object.keys(ON.lib()));
    check('onenote seeded notebook exists', lib.length > 0, JSON.stringify(lib));
    check('onenote transcribe dialog API', await page.evaluate(() => typeof ON.openTranscribe === 'function'));
    check('onenote no page errors', errs.length === 0, errs.join('; '));
    await page.close();
  }

  await browser.close();
  console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(2); });
