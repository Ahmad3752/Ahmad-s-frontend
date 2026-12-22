// Reads the notes file and checks the words on a page against it. No browser needed.

const DIGITS = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹';
/** Arabic and Urdu digits become 0-9, so prices match in every language. */
export const latin = s => s.replace(/[٠-٩۰-۹]/g, d => String(DIGITS.indexOf(d) % 10));

const FILLER = [
  /lorem ipsum|dolor sit amet/i,
  /\byour (company|business|brand|shop|restaurant) name\b/i,
  /\b(john|jane) doe\b/i,
  /\bexample\.(com|org|net)\b/i,
  /\b123 main st/i,
  /\((?:555)\)\s?\d{3}|\b555[-\s]\d{3,4}\b/,
  /\b(TODO|FIXME|TBD)\b/,
  /\binsert [\w ]{2,30} here\b/i
];

/** Marked gaps such as [Your phone number]. Allowed on the page, and listed for the person. */
export const gaps = text => [...new Set([...text.matchAll(/\[([^\[\]\n]*\p{L}{2}[^\[\]\n]*)\]/gu)].map(m => m[1].trim()).filter(s => s.length <= 80))];
const withoutGaps = text => text.replace(/\[[^\[\]\n]{0,80}\]/g, ' ');

export const filler = text => FILLER.map(r => withoutGaps(text).match(r)?.[0]).filter(Boolean);

const number = s => String(Number(s.replace(/,/g, '').replace(/\.$/, '')));
const minutes = (h, m, half) => (Number(h) % 12 + (/p/i.test(half) ? 12 : 0)) * 60 + Number(m || 0);

/** Prices, phones, emails, times and claims found in a text, each with a comparable key. */
export function claims(raw) {
  let text = latin(raw);
  const found = [];
  const take = (kind, regex, key) => {
    text = text.replace(regex, (...m) => {
      const k = key(m);
      if (k !== null) found.push({ kind, text: m[0].trim(), key: k });
      return ' ';   // a phone number is not also read as a price
    });
  };
  take('email', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, m => m[0].toLowerCase());
  // "4 in the morning" and "four in the morning" are the same as 4am.
  const words = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  take('time', /\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?::(\d{2}))?(?:\s+o['’]?clock)?\s+(?:in the (morning|afternoon|evening)|at (night))\b/gi, m => {
    const h = words.indexOf(m[1].toLowerCase()) + 1 || Number(m[1]);
    if (h < 1 || h > 12) return null;
    return 'time ' + minutes(h, m[2], m[3]?.toLowerCase() === 'morning' || (m[4] && (h === 12 || h < 5)) ? 'a' : 'p');
  });
  take('time', /\b(\d{1,2})(?:[:.](\d{2}))?\s?([ap])\.?m\b\.?/gi, m => 'time ' + minutes(m[1], m[2], m[3]));
  take('time', /\b([01]?\d|2[0-3]):([0-5]\d)\b/g, m => 'time ' + (Number(m[1]) * 60 + Number(m[2])));
  take('price', /(?:\b(?:Rs\.?|PKR|USD|AED|SAR|INR|GBP|EUR)|[$£€₹₨])\s?(\d[\d,]*(?:\.\d+)?)/gi, m => (Number(number(m[1])) ? number(m[1]) : null));
  take('price', /\b(\d[\d,]*(?:\.\d+)?)\s?(?:(?:PKR|USD|AED|SAR|INR|GBP|EUR|rupees|dollars)\b|[€£]|\/-)/gi, m => (Number(number(m[1])) ? number(m[1]) : null));
  take('date', /\b\d{4}-\d{2}-\d{2}\b/g, () => null);
  take('phone', /\+?\(?\d[\d\s().-]{7,}\d/g, m => { const d = m[0].replace(/\D/g, ''); return d.length >= 9 && d.length <= 15 ? 'phone ' + d.slice(-9) : null; });
  take('rating', /\b(\d(?:\.\d)?)\s?(?:\/\s?5\b|(?:out of 5|stars?)\b|★)/gi, m => number(m[1]));
  take('percent', /\b(\d+(?:\.\d+)?)\s?%/g, m => number(m[1]));
  take('since', /\b(?:since|est\.?|established|founded)(?:\s+in)?\s+(\d{4})\b/gi, m => m[1]);
  take('count', /\b(\d[\d,]*)(?:\s?\+|(?=\s+(?:happy |satisfied )?(?:years|customers|clients|reviews|awards|projects|branches|orders|members|students|patients|users|downloads)\b))/gi, m => number(m[1]));
  return found;
}

/** Claims on the page that the notes do not contain. */
export function unproven(pageText, factsText) {
  const known = new Set(claims(factsText).map(c => c.key));
  const plain = new Set([...latin(factsText).matchAll(/\d[\d,]*(?:\.\d+)?/g)].map(m => number(m[0])));
  const seen = new Set();
  return claims(withoutGaps(pageText)).filter(c => {
    if (known.has(c.key) || (/^[\d.]+$/.test(c.key) && plain.has(c.key)) || seen.has(c.key)) return false;
    seen.add(c.key);
    return true;
  });
}

/** Splits notes.md into its "## " sections and reads the accepted findings. */
export function readNotes(markdown) {
  const sections = {};
  let name = '';
  for (const line of markdown.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) sections[name = heading[1].toLowerCase()] = '';
    else if (name) sections[name] += line + '\n';
  }
  const accepted = [...(sections.accepted || '').matchAll(/^\s*[-*]\s*([\w-]+)\s*\|\s*([^|\n]+?)\s*\|\s*(\S[^\n]*)$/gm)]
    .map(m => ({ code: m[1], match: m[2], why: m[3].trim() }));
  const facts = (sections.facts || '').split('\n').filter(l => /^\s*[-*]\s*(?:[^:\n]+:\s*)?\S/.test(l) && !/:\s*$/.test(l)).join('\n');
  return { sections, facts, accepted };
}

/** CDN addresses without a full version number change by themselves later. */
export const unpinned = urls => urls.filter(u => {
  const m = /(?:cdn\.jsdelivr\.net\/npm|unpkg\.com|esm\.sh)\/((?:@[^/]+\/)?[^/@?]+)(?:@([^/?]+))?/.exec(u);
  return m && !/^\d+\.\d+\.\d+/.test(m[2] || '');
});

/** What is wrong with a link, judged from its address alone. */
export function linkProblem(href) {
  const h = href.trim();
  if (/^tel:/i.test(h) || /^sms:/i.test(h)) return h.replace(/\D/g, '').length < 3 ? 'has no phone number' : null;
  if (/^mailto:/i.test(h)) return /^mailto:[^@?\s]+@[^@?\s]+\.[^@?\s]+/i.test(h) || /^mailto:\?.*(subject|body)=/i.test(h) ? null : 'has no email address';
  if (/^https?:\/\/(www\.)?wa\.me(\/|$)/i.test(h)) return /wa\.me\/\+?\d{7,15}([/?#]|$)/i.test(h) || /wa\.me\/(message\/\w|\?text=\S)/i.test(h) ? null : 'has no WhatsApp number';
  if (/^https?:\/\/api\.whatsapp\.com\/send/i.test(h)) return /phone=(\+|%2B)?\d{7,15}/i.test(h) || !/phone=/i.test(h) && /text=\S/i.test(h) ? null : 'has no WhatsApp number';
  return null;
}
