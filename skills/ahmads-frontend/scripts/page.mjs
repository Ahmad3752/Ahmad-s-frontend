// Functions that run inside the page being checked. Each one must stand alone.

/** Runs before the page's own code: watches the opening for a flash and records form handlers. */
export function watch() {
  const h = window.__harness = { flash: [], submit: [], click: [] };
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, ...rest) {
    if (type === 'submit' || type === 'click') h[type].push(this || window);
    return add.call(this, type, ...rest);
  };
  // A flash is: seen, then gone, then back again, within the first seconds.
  const state = new Map();
  const start = performance.now();
  const look = () => {
    for (const el of [...document.querySelectorAll('h1,h2,p,a,button,[data-hero]')].slice(0, 80)) {
      const was = state.get(el);
      const r = el.getBoundingClientRect();
      if (!was && (!r.width || r.top > innerHeight || r.bottom < 0 || el.closest('nav,.mascot,[aria-live],[aria-hidden=true]'))) continue;
      const shown = el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      if (!was) state.set(el, shown ? 'seen' : 'waiting');
      else if (was === 'waiting' && shown) state.set(el, 'seen');
      else if (was === 'seen' && !shown) state.set(el, 'gone');
      else if (was === 'gone' && shown) { state.set(el, 'flashed'); h.flash.push(el); }
    }
    if (performance.now() - start < 5000) requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

/** Facts about the page as it stands after loading. */
export function collect() {
  const label = el => (el.innerText || el.ariaLabel || el.value || el.alt || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const where = el => el.id ? '#' + el.id : el.tagName.toLowerCase() + (label(el) ? ' "' + label(el) + '"' : '');
  const shown = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const h = window.__harness || { flash: [], submit: [], click: [] };

  // Live totals and marked samples are worked out by the page, so they are not claims.
  // They are taken out of the layout for a moment: cutting their text out of the page's text
  // could hit another number, and turn "Rs 220" into "Rs 22".
  const without = selector => {
    const off = [...document.querySelectorAll(selector)].map(e => [e, e.getAttribute('style')]);
    for (const [e] of off) e.style.setProperty('display', 'none', 'important');
    const text = document.body.innerText;
    for (const [e, style] of off) if (style === null) e.removeAttribute('style'); else e.setAttribute('style', style);
    return text;
  };
  const text = without('output,[aria-live],[data-sample]');
  const gapText = without('[data-missing]');

  const links = [...document.querySelectorAll('a[href]')].map(a => ({
    raw: a.getAttribute('href'), href: a.href, where: where(a), gap: !!a.closest('[data-missing]') || /\[[^\]]+\]/.test(label(a)),
    target: (() => {
      const id = a.getAttribute('href');
      if (!/^#[^/!:]/.test(id) || id === '#top') return true;
      let name = id.slice(1); try { name = decodeURIComponent(name); } catch { /* keep it as written */ }
      return !!(document.getElementById(name) || document.getElementsByName(name).length);
    })()
  }));

  const handles = (list, form) => list.some(t => t === window || t === document || (t instanceof Node && t.contains(form)));
  const forms = [...document.querySelectorAll('form')].map(f => ({
    where: where(f).slice(0, 80), action: f.getAttribute('action'), method: f.method, gap: !!f.closest('[data-missing]'),
    handler: !!f.onsubmit || handles(h.submit, f) || h.click.some(t => t instanceof Node && f.contains(t)) || !!f.querySelector('[onclick]')
  }));

  const hiddenText = [...document.querySelectorAll('body *')].filter(e => !e.children.length && e.textContent.trim() && !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(e.tagName) && !shown(e)).map(e => e.textContent.trim()).join('\n').slice(0, 20000);

  return {
    text, gapText, hiddenText, links, forms,
    missing: [...document.querySelectorAll('[data-missing]')].map(e => e.dataset.missing || label(e)).filter(Boolean),
    flash: h.flash.filter(e => !h.flash.some(o => o !== e && o.contains(e))).slice(0, 3).map(where),
    cards: [...document.querySelectorAll('input')].filter(i => /^cc-/.test(i.autocomplete) || /card.?num|cvv|cvc/i.test(i.name + ' ' + i.id)).map(where),
    assets: [...document.querySelectorAll('script[src],link[rel~=stylesheet][href],link[rel=modulepreload][href]')].map(e => e.src || e.href),
    inline: [...document.querySelectorAll('script:not([src])')].filter(s => !s.type || /javascript|module/.test(s.type)).map(s => s.textContent).join('\n'),
    scripts: [...document.querySelectorAll('script[src]')].map(s => s.src).filter(s => new URL(s).origin === location.origin),
    description: !!document.querySelector('meta[name=description]')?.content.trim(),
    viewport: /width=device-width/.test(document.querySelector('meta[name=viewport]')?.content || ''),
    icon: !!document.querySelector('link[rel~=icon]'),
    share: !!document.querySelector('meta[property="og:title"]'),
    h1: document.querySelectorAll('h1').length,
    heavy: performance.getEntriesByType('resource').filter(r => r.encodedBodySize > 600000 && /\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(r.name)).map(r => r.name.split('/').pop() + ' (' + Math.round(r.encodedBodySize / 1000) + ' KB)'),
    small: [...document.querySelectorAll('p,li')].filter(e => shown(e) && label(e).length >= 60 && parseFloat(getComputedStyle(e).fontSize) < 14).map(where).slice(0, 3)
  };
}

/** Scrolls like a visitor. Reports text that never appeared and text that is too pale to read. */
export async function opening() {
  // Before any scrolling: headings and text in the upper part of the first screen must show by themselves.
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const skip = '[hidden],[inert],dialog,[role=dialog],nav,[popover],details:not([open]),[role=tabpanel],[aria-live],[role=status],.mascot,template';
  const seen = el => {
    const nodes = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = nodes.nextNode());) {
      if (!n.data.trim()) continue;
      let o = 1, clipped = false;
      const range = document.createRange(); range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (!r.height || getComputedStyle(n.parentElement).visibility !== 'visible') continue;
      for (let p = n.parentElement; p; p = p.parentElement) {
        const s = getComputedStyle(p), b = p.getBoundingClientRect();
        o *= Number(s.opacity);
        if (p !== document.body && p !== document.documentElement && s.overflowY !== 'visible' && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) < r.height * 0.35) clipped = true;   // a tilted word may show a corner
      }
      if (o > 0.05 && !clipped) return true;
    }
    return false;
  };
  const fixed = el => { for (let p = el; p; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return true; return false; };
  const wanted = [...document.querySelectorAll('h1,h2,h3,p')].filter(el => {
    const r = el.getBoundingClientRect();
    return el.textContent.trim().length > 2 && r.width > 24 && r.height > 8 && r.bottom > 0 && r.top < innerHeight * 0.6 && r.right > 0 && r.left < innerWidth && !el.closest(skip) && !fixed(el);
  });
  let late = wanted;
  for (let i = 0; i < 50 && (late = late.filter(el => !seen(el))).length; i++) await sleep(100);
  return late.slice(0, 5).map(el => el.tagName.toLowerCase() + ' "' + el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) + '"');
}

export async function walk() {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const label = el => el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60);
  const skip = '[hidden],[inert],dialog,[role=dialog],[aria-hidden=true],nav,[popover],details:not([open]),[role=tabpanel],[aria-live],.mascot,template';
  const controlled = new Set([...document.querySelectorAll('[aria-controls]')].flatMap(e => e.getAttribute('aria-controls').split(/\s+/)));
  const opacity = el => { let o = 1; for (let p = el; p; p = p.parentElement) o *= Number(getComputedStyle(p).opacity); return o; };
  const folded = el => { for (let p = el; p; p = p.parentElement) if (p.id && controlled.has(p.id)) return true; return !!el.closest(skip); };
  const content = [...document.querySelectorAll('h1,h2,h3,h4,p,li,figure,img')].filter(el => {
    const r = el.getBoundingClientRect();
    return r.width > 24 && r.height > 8 && getComputedStyle(el).display !== 'none' && !folded(el) && (el.matches('figure,img') || label(el).length > 2);
  });
  const waiting = new Set(content);

  const paint = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  paint.canvas.width = paint.canvas.height = 1;
  const rgba = color => { paint.clearRect(0, 0, 1, 1); paint.fillStyle = color; paint.fillRect(0, 0, 1, 1); const d = paint.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3]));
  const lum = c => c.slice(0, 3).reduce((s, v, i) => { v /= 255; return s + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);
  let unmeasured = 0, example = '';
  const pale = new Map();
  const measured = new Set();
  const contrast = () => {
    const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = nodes.nextNode());) {
      const el = n.parentElement;
      if (measured.has(el) || !/[\p{L}\p{N}]{2}/u.test(n.data) || el.closest('script,style,noscript,svg,:disabled,[aria-disabled=true],[aria-hidden=true],.mascot')) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const r = range.getClientRects()[0];
      if (!r || r.width < 4 || r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.left + 2 > innerWidth) continue;
      const style = getComputedStyle(el);
      if (style.visibility !== 'visible' || opacity(el) < 0.99) continue;
      const stack = document.elementsFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), r.top + r.height / 2);
      const from = stack.indexOf(el);
      if (from < 0) continue;
      measured.add(el);
      const layers = [];
      let known = style.textShadow === 'none' && !/text/.test(style.webkitBackgroundClip);
      for (const under of stack.slice(from)) {
        const s = getComputedStyle(under);
        const painted = ['::before', '::after'].some(p => { const x = getComputedStyle(under, p); return x.content !== 'none' && x.position === 'absolute' && (x.backgroundImage !== 'none' || rgba(x.backgroundColor)[3] > 0) && parseFloat(x.width) > 40 && parseFloat(x.height) > 12; });
        if (under.matches('img,video,canvas,svg,picture,iframe') || s.backgroundImage !== 'none' || s.filter !== 'none' || s.mixBlendMode !== 'normal' || painted) { known = false; break; }
        const c = rgba(s.backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      if (!known) { unmeasured++; example ||= label(el); continue; }
      let back = [255, 255, 255];
      for (const c of layers.reverse()) back = over(c, back);
      const text = over(rgba(style.webkitTextFillColor || style.color), back);
      const [a, b] = [lum(text), lum(back)];
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const size = parseFloat(style.fontSize);
      const need = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      const key = text.map(Math.round) + '/' + back.map(Math.round) + '/' + need;
      if (ratio < need && !pale.has(key)) pale.set(key, { text: label(el), ratio: ratio.toFixed(1), need });
    }
  };

  const step = Math.max(200, innerHeight * 0.5);
  for (let y = 0, i = 0; i < 44; i++, y += step) {
    scrollTo({ top: y, behavior: 'instant' });
    await sleep(110);
    for (const el of waiting) {
      const r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight && getComputedStyle(el).visibility === 'visible' && opacity(el) > 0.05) waiting.delete(el);
    }
    contrast();
    if (y >= document.documentElement.scrollHeight - innerHeight) {
      if (i && !waiting.size) break;
      await sleep(700);   // the last section may still be arriving
      for (const el of waiting) if (getComputedStyle(el).visibility === 'visible' && opacity(el) > 0.05) waiting.delete(el);
      contrast();
      break;
    }
  }
  // On a slow computer an entrance can start late, so go back to each one and give it time.
  const until = Date.now() + 9000;
  for (const el of [...waiting]) {
    if (Date.now() > until) break;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    for (let i = 0; i < 20 && waiting.has(el); i++) {
      await sleep(100);
      if (getComputedStyle(el).visibility === 'visible' && opacity(el) > 0.05) waiting.delete(el);
    }
  }
  // Name the outermost hidden things only.
  const stuck = [...waiting].filter(el => ![...waiting].some(o => o !== el && o.contains(el)));
  const height = document.documentElement.scrollHeight;
  scrollTo({ top: 0, behavior: 'instant' });
  await sleep(150);
  return { stuck: stuck.slice(0, 5).map(el => el.tagName.toLowerCase() + ' "' + (label(el) || el.alt || '') + '"'), pale: [...pale.values()].slice(0, 8), unmeasured, example, height, unscrolled: height > step * 45 };
}

/** Lists every line of text that should be visible, and stops movement so two pictures can be compared. */
export function freeze() {
  const css = document.createElement('style');
  css.textContent = '*,*::before,*::after{animation-play-state:paused!important;transition:none!important;caret-color:transparent!important}.mascot{visibility:hidden!important}.mascot *{visibility:hidden!important}';
  document.head.append(css);
  // Bars that stay on screen would cover the text behind them in a full-page picture.
  for (const e of document.querySelectorAll('body *')) if (/fixed|sticky/.test(getComputedStyle(e).position)) e.style.setProperty('visibility', 'hidden', 'important');
  const tucked = el => {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.position === 'fixed' || (s.clip !== 'auto' && s.position === 'absolute')) return true;
      if (s.display !== 'inline' && (p.offsetWidth <= 2 || p.offsetHeight <= 2)) return true;       // words for screen readers only
      if (s.overflowX !== 'visible' && p.scrollWidth > p.clientWidth + 8) return true;              // a row that slides
      if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 8) return true;
    }
    return false;
  };
  const lines = [];
  const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = nodes.nextNode()) && lines.length < 600;) {
    const el = n.parentElement, text = n.data.trim().replace(/\s+/g, ' ');
    if (!/[\p{L}\p{N}]{2}/u.test(text) || el.closest('script,style,noscript,template,svg,[aria-hidden=true],[inert],.mascot')) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || /text/.test(getComputedStyle(el).webkitBackgroundClip) || tucked(el)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const boxes = [...range.getClientRects()].filter(r => r.width > 4 && r.height > 4).map(r => [r.left + scrollX, r.top + scrollY, r.width, r.height].map(Math.round));
    if (boxes.length && boxes.every(b => b[0] >= 0 && b[1] >= 0 && b[0] < innerWidth)) lines.push({ text: text.slice(0, 60), boxes });
  }
  return lines;
}

/** Makes all text see-through for the second picture. */
export function blank() {
  const css = document.createElement('style');
  css.textContent = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important}';
  document.head.append(css);
  return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));
}

/** Runs in an empty tab: text is invisible when both pictures are the same in all of its boxes. */
export async function compare({ before, after, lines }) {
  const read = async data => {
    const image = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob());
    const c = new OffscreenCanvas(image.width, image.height).getContext('2d', { willReadFrequently: true });
    c.drawImage(image, 0, 0);
    return c;
  };
  const [a, b] = await Promise.all([read(before), read(after)]);
  const seen = ([x, y, w, h]) => {
    if (y + h > a.canvas.height) return true;   // below the picture, so not judged
    const p = a.getImageData(x, y, w, h).data, q = b.getImageData(x, y, w, h).data;
    let changed = 0;
    for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 24 && ++changed > 3) return true;
    return false;
  };
  return lines.filter(l => !l.boxes.some(seen)).map(l => l.text);
}

/** Gets ready to press things: anything that would open, ask or send is noted and goes no further. */
export async function prepare() {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const label = el => (el.innerText || el.ariaLabel || el.title || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  let acts = 0;
  const act = () => { acts++; };
  const swap = (owner, name, value) => { try { owner[name] = value; } catch { /* read only here */ } };
  window.open = () => { act(); return null; };
  window.alert = act; window.print = act; window.confirm = () => { act(); return false; }; window.prompt = () => { act(); return null; };
  const load = window.fetch, send = XMLHttpRequest.prototype.send;
  window.fetch = (...a) => { act(); return load(...a); };
  XMLHttpRequest.prototype.send = function (...a) { act(); return send.apply(this, a); };
  swap(navigator, 'sendBeacon', () => { act(); return true; });
  WebSocket.prototype.send = act;
  if (navigator.clipboard) swap(navigator.clipboard, 'writeText', async () => act());
  swap(navigator, 'share', async () => act());
  for (const type of ['submit', 'invalid', 'toggle', 'beforetoggle', 'play', 'pause']) document.addEventListener(type, act, true);

  const noisy = new Map();   // how often each part changed by itself
  let idle = true, changed = false;
  new MutationObserver(list => {
    for (const m of list) {
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (!el || el.closest('.mascot')) continue;
      if (idle) noisy.set(el, (noisy.get(el) || 0) + 1); else if (!(noisy.get(el) > 2)) changed = true;
    }
  }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  await sleep(450);   // what moves by itself doesn't count as an answer to a press
  idle = false;

  const done = new Set();
  const next = () => [...document.querySelectorAll('button,[role=button],input[type=button],input[type=submit],a[href=""],a[href="#"],a[href^="javascript:" i]')].find(el =>
    !done.has(el) && !el.matches(':disabled,[aria-disabled=true],[aria-selected=true],[aria-pressed=true],[aria-current]:not([aria-current=false])') &&
    !el.closest('.mascot,[data-missing]') && !/\[[^\]]+\]/.test(label(el)) && el.checkVisibility({ visibilityProperty: true }));
  window.__harness.press = async () => {
    const el = next();
    if (!el) return null;
    done.add(el);
    const link = el.matches('a');
    const name = label(el) || el.id || String(el.className) || 'no label';
    const before = { acts, x: scrollX, y: scrollY, focus: document.activeElement, moving: document.getAnimations().length };
    changed = false;
    const o = { bubbles: true, cancelable: true, composed: true, view: window };
    el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new MouseEvent('mousedown', o));
    el.dispatchEvent(new PointerEvent('pointerup', o)); el.dispatchEvent(new MouseEvent('mouseup', o));
    el.click();
    const answered = () => changed || acts > before.acts || document.activeElement !== before.focus ||
      document.getAnimations().length > before.moving || (!link && (scrollX !== before.x || scrollY !== before.y));
    for (let i = 0; i < 8 && !answered(); i++) await sleep(40);
    return { answered: answered(), what: link ? 'link' : 'button', text: name };
  };
  return !!document.querySelector('canvas');
}

/** Presses the next button or empty link. Returns null when all have been pressed. */
export const pressNext = () => window.__harness.press();
