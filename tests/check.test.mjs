// Run with: node --test tests/
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { fileURLToPath } from 'node:url';
import { claims, filler, gaps, linkProblem, readNotes, unpinned, unproven } from '../skills/ahmads-frontend/scripts/text.mjs';

const tests = path.dirname(fileURLToPath(import.meta.url));
const skill = path.join(tests, '../skills/ahmads-frontend');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'ahmads-frontend-test-'));
after(() => fs.rmSync(work, { recursive: true, force: true }));

const copy = name => { const to = path.join(work, name + Math.random().toString(36).slice(2, 7)); fs.cpSync(path.join(tests, 'fixtures', name), to, { recursive: true }); return to; };
const check = (target, { cwd = work, env = {}, args = [] } = {}) => new Promise((resolve, reject) => {
  execFile(process.execPath, [path.join(skill, 'scripts/check.mjs'), target, '--json', ...args], { cwd, env: { ...process.env, ...env }, timeout: 90000, maxBuffer: 1e7 },
    (error, stdout, stderr) => (stdout || /Only a local/.test(stderr) ? resolve : reject)(!stdout && !/Only a local/.test(stderr) ? Error('The checker gave no report. ' + 'Exit ' + error?.code + ' ' + (error?.signal || '') + '. ' + stderr) : { exit: error ? error.code : 0, stderr, report: stdout ? JSON.parse(stdout) : null }));
});
const codes = list => new Set(list.map(f => f.code));
const on = (report, page) => report.fix.filter(f => f.pages.includes(page));

/** Fills the good site with the real snippets, so a mistake in those files fails here. */
function buildGood() {
  const dir = copy('good'), file = path.join(dir, 'site/index.html');
  const read = f => fs.readFileSync(path.join(skill, f), 'utf8').replace(/\r\n/g, '\n');
  const [head, body] = [...read('references/motion.md').matchAll(/```html\n([\s\S]*?)```/g)].map(m => m[1]);
  const mascot = read('assets/mascots.html');
  const part = (from, to) => mascot.slice(mascot.indexOf(from) + from.length, mascot.indexOf(to));
  let html = fs.readFileSync(file, 'utf8');
  for (const [mark, text] of [['<!-- motion.md part 1 -->', head], ['<!-- motion.md part 2 -->', body], ['/* mascot styles */', part('/* ===== COPY FROM HERE: styles ===== */', '/* ===== END styles')],
    ['<!-- mascot character -->', mascot.match(/<template id="mascot-chai">[\s\S]*?<\/template>/)[0]], ['<!-- mascot script -->', part('<!-- ===== COPY FROM HERE: script ===== -->', '<!-- ===== END script')]]) {
    assert.ok(html.includes(mark) && text, 'missing ' + mark);
    html = html.replace(mark, () => text);
  }
  fs.writeFileSync(file, html);
  return dir;
}

// One at a time: each check already runs several browser tabs.
test('page and site checks', { concurrency: 1 }, async t => {
  await Promise.all([
    t.test('a good site passes, with the real motion pattern and mascot', async () => {
      const dir = buildGood();
      const { exit, report } = await check(path.join(dir, 'site'));
      assert.deepEqual(report.fix, []);
      assert.deepEqual(report.troubles, []);
      assert.equal(report.status, 'PASS');
      assert.equal(exit, 0);
      assert.deepEqual(report.gaps.sort(), ['Your street address', 'map link']);
      assert.equal(report.accepted.length, 1);
      assert.ok(fs.statSync(path.join(dir, '.harness/phone.jpg')).size > 5000);
      assert.deepEqual(fs.readdirSync(path.join(dir, 'site')).sort(), ['index.html', 'menu.html'], 'nothing is written into the folder that goes online');
    }),
    t.test('a broken site fails with every fault named', async () => {
      const { exit, report } = await check(copy('broken'));
      assert.equal(exit, 1);
      const got = codes(report.fix);
      for (const c of ['title', 'language', 'description', 'image', 'alt', 'name', 'exception', 'overflow', 'filler', 'empty-contact', 'broken-link', 'form-nowhere', 'contrast', 'dead-button', 'dead-link']) assert.ok(got.has(c), 'missed ' + c);
    }),
    t.test('tricky faults are caught and working parts are left alone', async () => {
      const { report } = await check(path.join(copy('tricky'), 'site'));
      const got = codes(on(report, 'faults.html'));
      for (const c of ['flash', 'stuck-hidden', 'fake-form', 'card-field', 'unpinned', 'contrast', 'unproven', 'invisible-text', 'waits-for-scroll']) assert.ok(got.has(c), 'missed ' + c);
      const claimsFound = on(report, 'faults.html').filter(f => f.code === 'unproven').map(f => f.what).join('\n');
      for (const c of ['4.9/5', '2,000+', 'since 1998', 'Rs 3,999', '11 pm']) assert.ok(claimsFound.includes(c), 'missed ' + c);
      const late = report.fix.filter(f => f.code === 'waits-for-scroll').map(f => f.what).join();
      assert.match(late, /Faded until you scroll/);
      assert.match(late, /Masked until you scroll/);
      const unseen = report.fix.filter(f => f.code === 'invisible-text').map(f => f.what).join();
      assert.match(unseen, /Masked order slip/);
      assert.match(unseen, /White words on white/);
      assert.deepEqual(report.gaps, ['Shop address'], 'one gap is listed once');
      assert.deepEqual(on(report, 'fine.html'), [], 'a counter at 0 does not change Rs 4500');
    }),
    t.test('pressing buttons sends nothing', async () => {
      const got = [];
      const server = http.createServer((q, r) => {
        got.push(q.method + ' ' + q.url);
        r.setHeader('content-type', 'text/html');
        r.end(`<!DOCTYPE html><html lang="en"><title>Send</title><h1>Send</h1><button onclick="fetch('/buy',{method:'POST'})">Buy</button><button onclick="navigator.sendBeacon('/beacon','x')">Track</button><form method="post" action="/order"><button>Order</button></form>`);
      });
      await new Promise(r => server.listen(0, '127.0.0.1', r));
      try {
        // Twice, because a form that slips out does not do so every time.
        for (let i = 0; i < 2; i++) {
          const { report } = await check('http://127.0.0.1:' + server.address().port + '/');
          assert.ok(got.some(g => g === 'GET /'));
          assert.deepEqual(got.filter(g => /buy|beacon|POST/.test(g)), []);
          assert.ok(!codes(report.fix).has('dead-button'));
        }
      } finally { server.close(); server.closeAllConnections(); }
    }),
    t.test('without a browser it says so instead of passing', async () => {
      const env = { CHROME_PATH: process.execPath };   // a program that is not a browser
      const good = await check(path.join(buildGood(), 'site'), { env });
      assert.equal(good.report.status, 'INCOMPLETE');
      assert.equal(good.exit, 2);
      assert.match(good.report.troubles.join(), /browser did not start/);
      assert.equal((await check(copy('broken'), { env })).exit, 1);
    }),
    t.test('the maximum animation kit shows everything, without a flash', async () => {
      const dir = path.join(work, 'max');
      fs.mkdirSync(dir);
      fs.copyFileSync(path.join(skill, 'assets/motion-max.html'), path.join(dir, 'index.html'));
      const { report } = await check(dir);
      assert.deepEqual(report.troubles, []);
      assert.deepEqual(report.fix.filter(f => f.code !== 'description'), []);   // a starter page has no description
    }),
    t.test('a live site is refused', async () => {
      const { exit, stderr } = await check('https://example.com');
      assert.equal(exit, 2);
      assert.match(stderr, /Only a local address/);
    })
  ]);
});

test('facts are compared by value, not by spelling', () => {
  const facts = '- Phone: 0300 1234567\n- Hours: 7am to 10pm\n- Price: Rs 1,200\n- Email: a@b.pk';
  assert.deepEqual(unproven('Call +92 300 123 4567. Open 7:00 AM to 22:00. Rs. 1200/- or ₨۱۲۰۰. A@B.pk', facts), []);
  assert.deepEqual(unproven('Rs 1,300, call 0301 7654321, 98% happy, 11 pm', facts).map(c => c.kind).sort(), ['percent', 'phone', 'price', 'time']);
  assert.deepEqual(unproven('We bake at 4am, rest at 2 pm, close at 9pm', 'We bake at four in the morning, rest at 2 in the afternoon and close at 9 at night'), []);
  assert.deepEqual(unproven('[Rs 999 or your price]', facts), []);
  assert.deepEqual(claims('Total Rs 0, updated 2026-12-22, room 12'), []);
});

test('notes, gaps, filler, links and versions', () => {
  const template = readNotes(fs.readFileSync(path.join(skill, 'assets/notes.md'), 'utf8'));
  assert.equal(template.facts, '', 'an unfilled template has no facts');
  assert.deepEqual(template.accepted, []);
  const n = readNotes('## Facts\n- Name: Noor\n- Hours:\n## Accepted\n- contrast | pale | brand colour\n- contrast | no reason |\n');
  assert.equal(n.facts, '- Name: Noor');
  assert.deepEqual(n.accepted, [{ code: 'contrast', match: 'pale', why: 'brand colour' }]);
  assert.deepEqual(gaps('Call [Your phone number] or see [1] and [آپ کا پتہ]'), ['Your phone number', 'آپ کا پتہ']);
  assert.deepEqual(filler('Fresh bread every day at [Your Company Name]'), []);
  assert.equal(filler('Lorem ipsum').length, 1);
  for (const bad of ['tel:', 'mailto:', 'https://wa.me/', 'https://api.whatsapp.com/send?phone=']) assert.ok(linkProblem(bad), bad);
  for (const ok of ['tel:1122', 'tel:+92 300 1234567', 'mailto:a@b.pk?subject=Hi', 'https://wa.me/923001234567?text=Hi', 'https://wa.me/?text=Look', '/menu']) assert.equal(linkProblem(ok), null, ok);
  assert.deepEqual(unpinned(['https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js', 'https://unpkg.com/three', 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js', 'https://cdn.jsdelivr.net/npm/@scope/a@1.2.3/x.js', '/app.js']).length, 2);
});

test('everything the plugin names is there', () => {
  const root = path.join(tests, '..'), skills = fs.readdirSync(path.join(root, 'skills'));
  const read = f => fs.readFileSync(path.join(root, f), 'utf8');
  const lead = read('skills/ahmads-frontend/SKILL.md');
  const table = lead.slice(lead.indexOf('| Job | Helper | When |'), lead.indexOf('A simple business site'));
  const helpers = [...table.matchAll(/^\|[^|]+\|([^|]+)\|/gm)].flatMap(m => [...m[1].matchAll(/`([\w-]+)`/g)].map(x => x[1]));
  assert.deepEqual([...new Set([...helpers, 'ahmads-frontend'])].sort(), skills.sort(), 'the lead skill knows every helper');
  for (const s of skills) if (s !== 'ahmads-frontend') assert.ok(read('CREDITS.md').includes('`' + s + '`'), s + ' has no credit');
  for (const file of ['SKILL.md', 'references/jobs.md', 'references/motion.md', 'references/mascot.md', 'references/basics.md'])
    for (const [, name] of read('skills/ahmads-frontend/' + file).matchAll(/`((?:references|assets|scripts)\/[\w.-]+)`/g)) assert.ok(fs.existsSync(path.join(skill, name)), file + ' names ' + name);
  for (const [, name] of (lead + read('skills/ahmads-frontend/references/jobs.md')).matchAll(/`(reference\/[\w.-]+)`/g)) assert.ok(fs.existsSync(path.join(root, 'skills/impeccable', name)), name);
  const plugin = JSON.parse(read('.claude-plugin/plugin.json')), market = JSON.parse(read('.claude-plugin/marketplace.json'));
  assert.equal(plugin.name, market.plugins[0].name);
  assert.ok(plugin.description.includes(' ' + (skills.length - 1) + ' '), 'the number of skills in the description');
  assert.ok(read('CHANGELOG.md').includes('## ' + plugin.version));
  assert.ok(lead.match(/^description: (.*)$/m)[1].length <= 1024);
});
