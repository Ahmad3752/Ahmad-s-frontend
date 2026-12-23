#!/usr/bin/env node
// Checks a finished site before it is handed over. Runs the bundled design-taste-frontend
// browser check, then adds what it doesn't cover. Nothing pressed here is ever sent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { claims, filler, gaps, linkProblem, readNotes, unpinned, unproven } from './text.mjs';
import { blank, collect, compare, freeze, opening, prepare, pressNext, walk, watch } from './page.mjs';

const HELP = `Usage: node check.mjs <site folder | page.html | http://localhost:PORT> [--notes file] [--json]

Opens every page at phone (390 px) and desktop (1440 px) size and prints:
  FIX    must be corrected, then run this again
  LOOK   judge it yourself
  GAP    marked spaces the person still has to fill in; these don't fail the check
Reads .harness/notes.md from this folder or beside the site. Saves report.json and full-page
pictures in the same .harness folder. Needs Node 22+ and Chrome, Edge or Chromium.
Exit code: 0 pass, 1 something to fix, 2 the browser part could not run.`;

const here = path.dirname(fileURLToPath(import.meta.url));
const taste = path.resolve(here, '../../design-taste-frontend/scripts');
const NEVER_ACCEPT = new Set(['form-nowhere', 'fake-form', 'card-field', 'filler']);
// Codes from the bundled check: some matter more here, and some are covered better below.
const RAISE = new Set(['title', 'language', 'name', 'alt', 'covered']);
const DROP = new Set(['placeholder', 'fragment', 'contrast']);
const SENT = /(message|request|booking|order|enquiry|inquiry|form|details)\s+(has been |have been |was |were |is )?(successfully )?(sent|received|confirmed|booked|placed|submitted)|thank(s| you)\b[^.\n]{0,60}(touch|soon|contact|shortly|message|order|booking)|we(['’]|\s*wi)ll (get back|be in touch|contact you|call you)/i;
const SENDS = /\bfetch\s*\(|XMLHttpRequest|sendBeacon|\baxios\b|wa\.me|whatsapp|mailto:|sms:|tel:|window\.open|\.submit\s*\(|\blocation\b\s*(\.href)?\s*=|location\.assign/i;

function options(argv) {
  const o = { target: null, notes: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--json') o.json = true;
    else if (argv[i] === '--notes') o.notes = argv[++i];
    else if (argv[i] === '--help' || argv[i] === '-h') { console.log(HELP); answered = true; process.exit(0); }
    else if (argv[i].startsWith('--') || o.target) throw Error('Unknown option: ' + argv[i] + '\n\n' + HELP);
    else o.target = argv[i];
  }
  if (!o.target) throw Error(HELP);
  return o;
}

function pagesOf(target) {
  if (/^https?:\/\//i.test(target)) {
    const { hostname } = new URL(target);
    if (!['localhost', '127.0.0.1', '[::1]'].includes(hostname) && !hostname.endsWith('.localhost')) throw Error('Only a local address can be checked, because every button is pressed. Open a live site with the browser tool instead.');
    return { urls: [target] };
  }
  const full = path.resolve(target);
  if (!fs.existsSync(full)) throw Error('Not found: ' + full);
  if (fs.statSync(full).isFile()) return { root: path.dirname(full), files: [full] };
  const files = [];
  const find = (dir, depth) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.') || e.name === 'node_modules') continue;
      if (e.isDirectory() && depth < 3) find(path.join(dir, e.name), depth + 1);
      else if (/\.html?$/i.test(e.name)) files.push(path.join(dir, e.name));
    }
  };
  find(full, 0);
  if (!files.length) throw Error('No .html page in ' + full + '. Build the site first, or give its localhost address.');
  files.sort((a, b) => a.split(path.sep).length - b.split(path.sep).length || (/index\.html?$/i.test(b) - /index\.html?$/i.test(a)) || a.localeCompare(b));
  return { root: full, files };
}

function findNotes(given, root) {
  if (given) { if (!fs.existsSync(given)) throw Error('Notes not found: ' + given); return path.resolve(given); }
  const spots = [process.cwd(), ...(root ? [root, path.dirname(root)] : [])];
  return spots.map(d => path.join(d, '.harness', 'notes.md')).find(f => fs.existsSync(f)) || null;
}

/** Points the bundled browser code at a Playwright copy, and allows Chrome to start in a root-only sandbox. */
function prepareBrowser(findBrowser) {
  let exe = findBrowser();
  if (!exe) {
    const home = os.homedir();
    const stores = [process.env.PLAYWRIGHT_BROWSERS_PATH, path.join(home, '.cache/ms-playwright'), path.join(home, 'Library/Caches/ms-playwright'),
      process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'ms-playwright'), '/opt/pw-browsers', '/ms-playwright'].filter(d => d && fs.existsSync(d));
    const inside = ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-win/chrome.exe', 'chrome-win64/chrome.exe', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
      'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing', 'chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'];
    exe = stores.flatMap(d => fs.readdirSync(d).filter(n => /^chromium-\d+$/.test(n)).sort().reverse().flatMap(n => inside.map(f => path.join(d, n, f)))).find(f => fs.existsSync(f)) || null;
  }
  if (!exe) return null;
  if (process.platform === 'linux' && process.getuid?.() === 0) {
    const wrapper = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'harness-')), 'chrome');
    fs.writeFileSync(wrapper, `#!/bin/sh\nexec '${exe.replace(/'/g, `'\\''`)}' --no-sandbox "$@"\n`, { mode: 0o755 });
    exe = wrapper;
  }
  process.env.CHROME_PATH = exe;
  return exe;
}

/** Runs the bundled design-taste-frontend check on one page. */
function look(target, name, root, cwd) {
  return new Promise(resolve => {
    const args = [path.join(taste, 'look.mjs'), target, '--json', '--name', name, ...(root ? ['--root', root] : [])];
    const child = spawn(process.execPath, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    child.stdout.on('data', d => { out += d; }); child.stderr.on('data', d => { err += d; });
    const timer = setTimeout(() => child.kill(), 90000);
    child.on('error', e => resolve({ error: e.message }));
    child.on('close', () => {
      clearTimeout(timer);
      try {
        const report = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
        resolve({ findings: report.views.flatMap(v => v.findings.map(f => ({ ...f, width: v.width }))) });
      } catch { resolve({ error: (err || out || 'no answer').trim().split('\n')[0].slice(0, 200) }); }
    });
  });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Opens one page at one size and gathers everything the page functions report. */
async function visit({ browser, openTab, url, width, height, reduced, shot, pressing }) {
  const dress = tab => [tab.call('Page.enable'), tab.call('Emulation.setFocusEmulationEnabled', { enabled: true }),
    tab.call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 }),
    tab.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })];
  const tab = await openTab(browser);
  let left = 0;   // times the page tried to go somewhere else
  const stop = browser.on(({ method, params, sessionId }) => {
    if (sessionId !== tab.sessionId) return;
    // Going to the page we are already on is not an answer to a press.
    const elsewhere = to => to.split('#')[0] !== url.split('#')[0];
    if (method === 'Page.frameRequestedNavigation' && elsewhere(params.url)) left++;
    if (method === 'Page.javascriptDialogOpening') tab.call('Page.handleJavaScriptDialog', { accept: false }).catch(() => {});
    if (method === 'Fetch.requestPaused') {
      tab.call('Fetch.failRequest', { requestId: params.requestId, errorReason: 'Aborted' }).catch(() => {});
    }
  });
  try {
    await Promise.all([...dress(tab),
      tab.call('Page.addScriptToEvaluateOnNewDocument', { source: '(' + watch + ')()' })]);
    const { errorText } = await tab.call('Page.navigate', { url });
    if (errorText) throw Error('The page did not open: ' + errorText);
    const end = Date.now() + 12000;
    while (Date.now() < end && !(await tab.evaluate(() => document.readyState === 'complete' && location.href !== 'about:blank').catch(() => false))) await sleep(60);
    await tab.evaluate(() => Promise.race([document.fonts.ready.then(() => 0), new Promise(r => setTimeout(r, 1500))]));
    await sleep(reduced ? 300 : 1500);
    const late = await tab.evaluate(opening);
    const page = await tab.evaluate(collect);
    const walked = await tab.evaluate(walk);
    const whole = (kind, from = tab) => from.call('Page.captureScreenshot', { ...kind, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(walked.height, 14000), scale: 1 } }).then(r => r.data);
    // Pictures are taken with less motion, so everything is in its final place.
    if (shot) fs.writeFileSync(shot, Buffer.from(await whole({ format: 'jpeg', quality: 72 }), 'base64'));
    // From here on every request is stopped, so pressing "Send" sends nothing.
    await tab.call('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
    const dead = [];
    let canvas = false, pressed = true, unseen = [];
    if (pressing) try {
      canvas = await tab.evaluate(prepare);
      for (let i = 0; i < 80; i++) {
        const before = left, one = await tab.evaluate(pressNext);
        if (!one) break;
        if (!one.answered && left === before) dead.push(one);
      }
    } catch { pressed = false; }
    if (shot) {   // last, because it changes the page
      // Never lift the block on a page where buttons were pressed: a form may still be on its way out.
      const clean = pressing ? await openTab(browser) : tab;
      let desk;
      try {
        if (pressing) { await Promise.all(dress(clean)); await clean.call('Page.navigate', { url }); await sleep(1500); }
        await clean.call('Page.bringToFront');   // a tab in the background takes pictures very slowly
        const lines = await clean.evaluate(freeze);
        const before = await whole({ format: 'png' }, clean);
        await clean.evaluate(blank);
        const after = await whole({ format: 'png' }, clean);
        desk = await openTab(browser);
        unseen = await desk.evaluate(compare, { before, after, lines });
      } finally { await desk?.close().catch(() => {}); if (pressing) await clean.close().catch(() => {}); }
    }
    return { page, late, walked, dead, pressed, canvas, unseen };
  } finally {
    // Leave the page while requests are still blocked, so nothing gets out as the tab closes.
    if (pressing) { await tab.call('Page.navigate', { url: 'about:blank' }).catch(() => {}); await sleep(100); }
    await tab.close().catch(() => {}); stop();
  }
}

/** Links to other sites. Only a clear "not found" counts, since many sites refuse automatic visits. */
async function reach(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(6000) });
      r.body?.cancel().catch(() => {});
      if (r.status !== 404 && r.status !== 410) return 'ok';
    } catch (e) { return e.cause?.code === 'ENOTFOUND' ? 'unknown address' : 'ok'; }
  }
  return 'not found';
}

function wordsAndBasics({ add, text, hrefs, assets, notes, basics }) {
  for (const f of filler(text)) add('fix', 'filler', '"' + f + '" is filler text. Replace it with real words or a marked gap.');
  for (const u of unpinned(assets)) add('fix', 'unpinned', u + ' has no full version number, so it can change by itself. Use one such as gsap@3.15.1.');
  for (const [href, where] of hrefs) { const p = linkProblem(href); if (p) add('fix', 'empty-contact', where + ' ' + p + '. Add it, or mark the gap with data-missing.'); }
  const contacts = hrefs.map(([h]) => h).filter(h => /^(tel|sms|mailto):|wa\.me\/|whatsapp\.com\/send/i.test(h)).map(h => decodeURIComponent(h.replace(/%(?![0-9a-f]{2})/gi, '%25')).replace(/^\w+:/, '').replace(/^\/\/(www\.)?wa\.me\//, '')).join('\n');
  if (notes) for (const c of unproven(text + '\n' + contacts, notes.facts)) add('fix', 'unproven', '"' + c.text + '" (' + c.kind + ') is not in the notes. Remove it, or add it to Facts if the person gave it.');
  else for (const c of claims(text).filter(c => ['rating', 'percent', 'since', 'count'].includes(c.kind)).slice(0, 5)) add('look', 'unproven', '"' + c.text + '" could not be checked, because there are no notes. Did the person give it?');
  if (!basics.description) add('fix', 'description', 'Add a page description, used by search results.');
  if (!basics.viewport) add('fix', 'viewport', 'Add the viewport tag, or phones show a tiny desktop page.');
  if (!basics.icon) add('look', 'icon', 'Add a small tab icon.');
  if (!basics.share) add('look', 'share', 'Add share preview text (og:title, og:description).');
}

/** Used only when no browser is available. Reads the file as text, so it sees less. */
function readFileOnly(file, root, add, notes) {
  const html = fs.readFileSync(file, 'utf8');
  const bare = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, ' ');
  const text = bare.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  const attr = (tag, name) => [...bare.matchAll(new RegExp('<' + tag + '\\b[^>]*?\\s' + name + '\\s*=\\s*(["\'])(.*?)\\1', 'gis'))].map(m => m[2]);
  const hrefs = attr('a', 'href');
  for (const h of hrefs) {
    if (!h || h === '#') add('look', 'dead-link', 'A link has the address "' + h + '". Check that it does something.');
    else if (/^#[\w-]+$/.test(h) && h !== '#top' && !new RegExp('\\b(id|name)\\s*=\\s*["\']' + h.slice(1) + '["\']').test(html)) add('fix', 'broken-link', h + ' points to a part of the page that does not exist.');
    else if (!/^([a-z][\w+.-]*:|\/\/|#)/i.test(h)) {
      const to = path.join(h.startsWith('/') ? root : path.dirname(file), decodeURIComponent(h.split(/[?#]/)[0]));
      if (!fs.existsSync(to) && !fs.existsSync(to + '.html')) add('fix', 'broken-link', h + ' does not exist.');
    }
  }
  wordsAndBasics({ add, text, notes, hrefs: hrefs.map(h => [h, h]), assets: [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*["']([^"']+)/gi)].map(m => m[1]),
    basics: { description: /<meta[^>]+name=["']description["']/i.test(html), viewport: /width=device-width/.test(html), icon: /<link[^>]+rel=["'][^"']*icon/i.test(html), share: /og:title/.test(html) } });
  return gaps(text);
}

async function main() {
  const opts = options(process.argv.slice(2));
  const { root, files, urls } = pagesOf(opts.target);
  const notesFile = findNotes(opts.notes, root);
  const notes = notesFile && readNotes(fs.readFileSync(notesFile, 'utf8'));
  const out = notesFile ? path.dirname(notesFile) : path.join(process.cwd(), '.harness');
  fs.mkdirSync(out, { recursive: true });

  const found = [], holes = new Set(), pictures = [], troubles = [];
  const adder = page => (level, code, what) => {
    const same = found.find(f => f.code === code && f.what === what);
    if (same) { if (!same.pages.includes(page)) same.pages.push(page); } else found.push({ level, code, what, pages: [page] });
  };
  if (notes && !notes.facts.trim()) adder('notes')('fix', 'notes', 'The Facts part of notes.md is empty. Write down what the person told you.');
  if (!notes) adder('notes')('look', 'notes', 'No .harness/notes.md found, so prices, numbers and contacts were not compared with what the person gave.');

  let browserKit = null, server = null, browser = null;
  try {
    const [b, s] = await Promise.all(['browser.mjs', 'serve.mjs'].map(f => import(pathToFileURL(path.join(taste, 'lib', f)).href)));
    if (prepareBrowser(b.findBrowser)) browserKit = { ...b, ...s }; else troubles.push('No Chrome, Edge or Chromium was found.');
  } catch (e) { troubles.push('The browser part did not load: ' + e.message.split('\n')[0]); }

  const list = (files || urls).slice(0, 8);
  if ((files || urls).length > 8) troubles.push('Only the first 8 of ' + files.length + ' pages were checked. Check the others one by one.');
  const nameOf = t => files ? path.relative(root, t).split(path.sep).join('/') : new URL(t).pathname;

  if (browserKit) try {
    if (files) server = await browserKit.serveFolder(root, { from: 0 });
    browser = browserKit.startChrome({ startMs: 25000 });
    await browser.ready;
  } catch (e) { troubles.push('The browser did not start: ' + e.message.split('\n')[0]); browser = null; }

  const outside = new Map();
  const one = async (target, i) => {
    const page = nameOf(target), add = adder(page);
    if (!browser) { if (files) for (const g of readFileOnly(target, root, add, notes)) holes.add(g); return; }
    const url = files ? server.url(target) : target;
    const shot = kind => { const f = path.join(out, (i ? page.replace(/\W+/g, '-') + '-' : '') + kind + '.jpg'); pictures.push(f); return f; };
    const common = { browser, openTab: browserKit.openTab, url };
    // One after the other: two browsers drawing at once slow each other down many times over.
    const bundled = await look(target, 'page' + (i + 1), files && root, out);
    const [phone, desk, phoneStill, deskMoving] = await Promise.all([
      visit({ ...common, width: 390, height: 844, reduced: false, pressing: true }),
      visit({ ...common, width: 1440, height: 900, reduced: true, pressing: true, shot: shot('desktop') }),
      visit({ ...common, width: 390, height: 844, reduced: true, shot: shot('phone') }),
      visit({ ...common, width: 1440, height: 900, reduced: false })
    ]);
    if (bundled.error) troubles.push(page + ': the bundled design check did not run (' + bundled.error + ').');
    const merged = new Map();   // the same fault at five widths is one fault
    for (const f of bundled.findings || []) if (!DROP.has(f.code)) {
      const key = f.code + f.where, m = merged.get(key);
      if (m) m.widths.add(f.width); else merged.set(key, { ...f, widths: new Set([f.width]) });
    }
    for (const f of merged.values()) add(f.level === 'fix' || RAISE.has(f.code) ? 'fix' : 'look', f.code, f.where + ' (' + [...f.widths].join(', ') + ' px): ' + f.what);

    const p = phone.page;
    for (const g of [...gaps(p.gapText), ...gaps(desk.page.gapText), ...p.missing, ...desk.page.missing]) if (![...holes].some(h => h.toLowerCase() === g.toLowerCase())) holes.add(g);
    const links = [...new Map([...p.links, ...desk.page.links].map(l => [l.raw + l.where, l])).values()].filter(l => !l.gap);
    wordsAndBasics({ add, text: p.text + '\n' + desk.page.text, notes, assets: p.assets, basics: p, hrefs: links.map(l => [l.raw, l.where]) });
    if (!p.h1) add('fix', 'heading', 'The page has no main heading (h1).');
    if (p.h1 > 1) add('look', 'heading', 'The page has ' + p.h1 + ' main headings. One is usually enough.');
    for (const c of p.cards) add('fix', 'card-field', c + ' asks for payment card details. Link to a payment page instead.');
    for (const h of p.heavy) add('look', 'heavy-image', h + ' is large. Compress it.');
    for (const s of p.small) add('look', 'small-text', s + ' is smaller than 14 px.');

    for (const l of links) {
      if (!l.target) add('fix', 'broken-link', l.where + ' points to ' + l.raw + ', which is not on the page.');
      if (!/^https?:/.test(l.href) || /^(#|$|javascript:)/i.test(l.raw)) continue;
      const u = new URL(l.href); u.hash = '';
      if (u.origin === new URL(url).origin) {
        const status = await fetch(u, { signal: AbortSignal.timeout(8000) }).then(r => { r.body?.cancel().catch(() => {}); return r.status; }, () => 0);
        if (status >= 400) add('fix', 'broken-link', l.where + ' points to ' + l.raw + ', which does not exist.');
      } else if (!/(^|\.)(wa\.me|whatsapp\.com)$/.test(u.hostname)) outside.set(u.href, [...(outside.get(u.href) || []), [add, l.where]]);
    }

    const code = [p.inline, ...await Promise.all(p.scripts.map(s => fetch(s).then(r => r.text(), () => '')))].join('\n');
    for (const f of [...new Map([...p.forms, ...desk.page.forms].map(f => [f.where, f])).values()]) {
      if (f.action || f.method === 'dialog' || f.gap) continue;
      if (!f.handler) add('fix', 'form-nowhere', f.where + ' sends nowhere. Use WhatsApp, phone, email or a form service.');
      else if (SENT.test(code + '\n' + p.hiddenText) && !SENDS.test(code)) add('fix', 'fake-form', f.where + ' tells visitors it was sent, but nothing leaves the page.');
    }

    const unseen = new Set([...phoneStill.unseen, ...desk.unseen]);
    for (const t of [...unseen].slice(0, 6)) add('fix', 'invisible-text', '"' + t + '" is on the page but nobody can see it (' + [[phoneStill, 'phone'], [desk, 'desktop']].filter(([v]) => v.unseen.includes(t)).map(([, s]) => s).join(', ') + '). Look for a mask, a clip, something on top of it, or text in the background colour.');
    const hard = Math.max(phoneStill.walked.unmeasured, desk.walked.unmeasured);
    if (hard) add('look', 'contrast-by-eye', 'Contrast could not be measured for ' + hard + ' text(s) on a picture, gradient or shadow. Check them in the pictures, starting with "' + (desk.walked.example || phoneStill.walked.example) + '".');

    for (const [view, size] of [[phone, 'phone'], [phoneStill, 'phone, less motion'], [desk, 'desktop, less motion'], [deskMoving, 'desktop']]) {
      for (const w of view.page.flash) add('fix', 'flash', w + ' appears, vanishes and comes back while loading. See references/motion.md.');
      for (const s of view.late) add('fix', 'waits-for-scroll', s + ' is on the first screen but stays invisible until someone scrolls (' + size + '). Start it when the page opens, without a scroll trigger.');
      for (const s of view.walked.stuck) add('fix', 'stuck-hidden', s + ' never appears when scrolling (' + size + ').');
      for (const c of view.walked.pale) add('fix', 'contrast', '"' + c.text + '" is too pale: ' + c.ratio + ':1, needs ' + c.need + ':1.');
      if (view.walked.unscrolled) add('look', 'long-page', 'The page is very long. The end was not checked at ' + size + ' size.');
      if (!view.pressed) add('look', 'press', 'The buttons could not all be pressed at ' + size + ' size. Test them by hand.');
      const both = d => phone.dead.some(x => x.text === d.text) && desk.dead.some(x => x.text === d.text);
      for (const d of view.dead) add(view.canvas ? 'look' : 'fix', d.what === 'link' ? 'dead-link' : 'dead-button', 'The ' + d.what + ' "' + d.text + '" does nothing when pressed' + (both(d) ? '' : size === 'phone' ? ' (phone)' : ' (desktop, less motion)') + '.' + (d.what === 'link' ? ' Use a real address, or #top for back to top.' : ''));
    }
  };
  try {
    for (const [i, t] of list.entries()) await one(t, i).catch(e => troubles.push(nameOf(t) + ': ' + e.message.split('\n')[0]));
    await Promise.all([...outside].slice(0, 25).map(async ([u, uses]) => {
      const answer = await reach(u);
      if (answer !== 'ok') for (const [add, where] of uses) add(answer === 'not found' ? 'fix' : 'look', 'broken-link', where + ' points to ' + u + ' (' + answer + ').');
    }));
  } finally { await browser?.close(); await server?.close(); }

  for (const f of found) {
    const ok = !NEVER_ACCEPT.has(f.code) && f.level === 'fix' && notes?.accepted.find(a => a.code === f.code && (a.match === '*' || f.what.includes(a.match)));
    if (ok) { f.level = 'accepted'; f.why = ok.why; }
  }
  const by = level => found.filter(f => f.level === level);
  const status = by('fix').length ? 'FAIL' : !browser || troubles.length ? 'INCOMPLETE' : 'PASS';
  const report = { status, checked: new Date().toISOString(), pages: list.map(nameOf), fix: by('fix'), look: by('look'), accepted: by('accepted'), gaps: [...holes], troubles, pictures: browser ? pictures : [] };
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1));

  if (opts.json) console.log(JSON.stringify(report, null, 1));
  else {
    const tail = f => list.length > 1 ? '  [' + f.pages.join(', ') + ']' : '';
    console.log(status + ': ' + list.length + (list.length === 1 ? ' page' : ' pages') + ', ' + by('fix').length + ' to fix, ' + by('look').length + ' to look at, ' + holes.size + ' marked gaps.');
    for (const f of by('fix')) console.log('FIX   ' + f.code + ': ' + f.what + tail(f));
    for (const [code, all] of Map.groupBy(by('look'), f => f.code)) console.log('LOOK  ' + code + ': ' + all[0].what + tail(all[0]) + (all.length > 1 ? ' (+' + (all.length - 1) + ' more in report.json)' : ''));
    for (const f of by('accepted')) console.log('OK    ' + f.code + ': accepted, ' + f.why);
    for (const g of holes) console.log('GAP   ' + g);
    for (const t of troubles) console.log('NOTE  ' + t);
    if (!browser) console.log('NOTE  Only the words and links in the file were read. Look at the page yourself at 390 px and 1440 px.');
    else console.log('Pictures to look at: ' + pictures.join('  '));
  }
  process.exitCode = { PASS: 0, FAIL: 1, INCOMPLETE: 2 }[status];
}

// Never end without an answer: silence could be taken for a pass.
let answered = false;
process.on('exit', code => { if (!answered) { console.error('INCOMPLETE: the check stopped before it finished (code ' + code + '). Run it again.'); process.exitCode = 2; } });
const alive = setInterval(() => {}, 1000);
main().catch(e => { console.error(e.message); process.exitCode = 2; }).finally(() => { answered = true; clearInterval(alive); });
