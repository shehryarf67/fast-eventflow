const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const app = path.join(root, 'index.html');
const output = path.join(root, 'deliverables/D6/evidence');
const axe = require.resolve('axe-core/axe.min.js');

async function verify() {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  });
  const result = { browser: browser.version(), sha256: createHash('sha256').update(fs.readFileSync(app)).digest('hex'), states: [] };
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const titles = new Set();
    async function open(route, heading) {
      await page.goto(pathToFileURL(app).href + '#' + route);
      await page.reload();
      await page.getByRole('heading', { level: 1, name: heading, exact: true }).waitFor();
      await page.locator('main[aria-busy=false]').waitFor();
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.className), 'skip');
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'main');
    }
    async function scan(name) {
      titles.add(await page.title());
      await page.keyboard.press('Tab');
      const tabbable = page.locator('a[href],button,input,select,textarea,summary').filter({ visible: true });
      const focusChecks = await tabbable.evaluateAll(elements => elements.filter(el => !el.disabled).map(el => {
        el.focus({ preventScroll: true });
        const style = getComputedStyle(el);
        return { label: el.id || el.textContent.trim(), focused: document.activeElement === el, width: style.outlineWidth, offset: style.outlineOffset };
      }));
      assert.ok(focusChecks.every(check => check.focused && check.width === '3px' && check.offset === '4px'), JSON.stringify(focusChecks));
      await page.addScriptTag({ path: axe });
      const audit = await page.evaluate(async () => {
        const wcag = await axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
        const region = await axe.run({ runOnly: ['region'] });
        return { wcag: wcag.violations.map(v => v.id), region: region.violations.flatMap(v => v.nodes.map(n => n.target)), incomplete: wcag.incomplete.map(v => ({ rule: v.id, targets: v.nodes.map(n => n.target) })) };
      });
      await page.setViewportSize({ width: 320, height: 900 });
      await page.locator('#demo-tools').evaluate(el => { el.open = true; });
      const layout = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        smallTargets: [...document.querySelectorAll('a[href],button,input,select,textarea,summary')].filter(el => {
          if (el.closest('.skip') || el.closest('p,li') && el.matches('a')) return false;
          const { width, height } = el.getBoundingClientRect();
          return width > 0 && height > 0 && (width < 24 || height < 24);
        }).map(el => el.id || el.textContent.trim()),
      }));
      await page.locator('#demo-tools').evaluate(el => { el.open = false; });
      await page.setViewportSize({ width: 1280, height: 900 });
      result.states.push({ name, ...audit, ...layout, focusChecks: focusChecks.length });
      console.log(name, JSON.stringify({ ...audit, ...layout }));
    }
    await open('requests', 'My Requests');
    assert.equal(await page.locator('header .demo-banner').count(), 1);
    assert.equal(await page.locator('.card-meta strong').count(), 4);
    const badges = page.locator('article .badge');
    assert.deepEqual(await badges.allTextContents(), ['Overdue · 2 days', 'On time', 'Refused', 'Changes needed']);
    const colors = await badges.evaluateAll(elements => elements.map(el => {
      const style = getComputedStyle(el);
      return [el.textContent, style.color, style.backgroundColor];
    }));
    function luminance(color) {
      return color.match(/\d+/g).slice(0, 3).map(Number).map(x => x / 255)
        .map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)
        .reduce((total, x, i) => total + x * [.2126, .7152, .0722][i], 0);
    }
    function contrast(a, b) {
      const [x, y] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (x + .05) / (y + .05);
    }
    result.badgeContrast = Object.fromEntries(colors.map(([name, a, b]) => [name, contrast(a, b)]));
    const line = await page.locator('.steps li:not(.done):not(.current)').first().evaluate(el => getComputedStyle(el).borderTopColor);
    result.lineContrast = { paper: contrast(line, 'rgb(255,255,255)'), page: contrast(line, 'rgb(245,246,248)') };
    assert.ok(Object.values(result.badgeContrast).every(value => value >= 4.5));
    assert.ok(Object.values(result.lineContrast).every(value => value >= 3));
    assert.notEqual(colors[0][2], colors[3][2]);
    await page.screenshot({ path: path.join(output, 'dashboard-grayscale.png'), fullPage: true, style: 'body{filter:grayscale(1)}' });
    await scan('Dashboard');
    await open('request/E-024', 'Annual TechFest');
    assert.equal(await page.locator('.kv dd strong').first().textContent(), 'Department Office');
    await scan('Overdue detail');
    await open('request/E-018', 'Inter-campus Showcase');
    await scan('Refused detail');
    await open('request/E-020', 'Design Workshop');
    await scan('Changes-needed detail');
    await open('edit/E-020', 'Edit & resubmit');
    for (const id of ['eventDate', 'venue']) {
      assert.match(await page.locator('#' + id).getAttribute('aria-describedby'), new RegExp(id + '-hint ' + id + '-conflict'));
      assert.equal(await page.locator('#' + id + '-conflict').isVisible(), true);
    }
    await page.screenshot({ path: path.join(output, 'edit-guidance.png'), fullPage: true });
    await scan('Edit form');
    await page.locator('button[type=submit]').click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'errors');
    assert.match(await page.locator('[role=status]').first().textContent(), /Not submitted/);
    assert.equal(await page.locator('#eventDate').getAttribute('aria-describedby'), 'eventDate-hint eventDate-conflict eventDate-error');
    await scan('Edit with errors');
    await page.fill('#eventDate', '2026-11-24');
    await page.locator('button[type=submit]').click();
    await page.waitForURL('**#confirmation/E-020/resubmitted');
    await scan('Confirmation');
    await open('new', 'New Request');
    assert.match(await page.locator('#description-hint').textContent(), /no file upload.*here as text/);
    await scan('New Request');
    await open('help', 'Help');
    await scan('Help');
    result.distinctTitles = titles.size;
    result.titles = [...titles];
    assert.equal(titles.size, 8);
    assert.ok(result.states.every(state => !state.wcag.length && !state.region.length && state.width === 320 && !state.smallTargets.length));
  } finally {
    fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(result, null, 2) + '\n');
    await browser.close();
  }
}

verify().catch(error => { console.error(error); process.exitCode = 1; });
