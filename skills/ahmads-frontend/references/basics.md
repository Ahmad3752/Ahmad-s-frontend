# Basics

Short rules that work without any other skill. "Build" applies to every site. The other parts are the backup when a helper isn't available.

## Look

- **Idea.** One real object, place or habit from this business that shapes the look: a bakery's price tags, a tailor's pattern paper, a clinic's appointment card. Don't start from what sites in that category usually look like.
- **Colours.** 4 to 6, each with a job: background, text, main action, support. Take them from the idea. Cream with a serif font and a terracotta accent is the most common AI default; choose it only for a real reason.
- **Fonts.** One with character for headings and one easy to read for text. Check that they support the site's language. Urdu and Arabic need a suitable font and a right-to-left layout.
- **Memorable part.** One thing people will remember. Keep everything else calm.

## Words

- Use plain words and short sentences. Cut slogans such as "elevate your experience".
- Buttons say what happens, in 2 to 4 words: "Book a table", not "Submit". Use the same name for the same action everywhere.
- Each section adds one new fact or helps with one decision. Remove sections that only fill space.
- Error messages say what went wrong and how to fix it.

## Build

**Page basics**
- Design the phone version (390 px) as carefully as the desktop version (1440 px).
- Text contrast at least 4.5:1, body text at least 16 px, touch targets at least 44 px.
- Real headings, labels on form fields, alt text on photos, visible keyboard focus.
- Page title, description, language, small tab icon and share preview text.
- Compress photos, set their width and height, and lazy-load those below the first screen.
- Write full version numbers for anything loaded from a public server, such as `gsap@3.15.1`.
- Fonts need sensible fallbacks so the page still looks right if they don't load. Where outside files are blocked, put the font files inside the page.

**Everything must really work**
- Mark example figures in a demo or dashboard with `data-sample`, and label them as examples for visitors too. Use `<output>` for totals the page works out.
- For "back to top", link to `#top`. An empty `#` link counts as broken.
- Every link and button goes somewhere real. Remove any that don't.
- Anything that looks tappable must respond, including small words such as "Add". A quantity needs both a minus and a plus.
- Text drawn inside a picture, sign or label must stay inside its edges at every size.
- If the person hasn't given a phone number or link yet, keep the button visible, say clearly on it or beside it what is missing, put `data-missing="phone number"` on it so the checker lists it as a gap, and keep every such value in one marked place at the top of the script so it is changed once.
- A plain web page can't receive form messages by itself. Use a WhatsApp, phone or email link, or a form service they already have. Never show "Message sent" when nothing was sent.
- Use tap-to-call, tap-to-message and a map link when they gave those details.
- Don't put passwords, private keys or payment card fields in the page. For payments, link to a payment page they already have.

**Pictures**
- Use their photos first.
- With no photos, build the look from type, colour, pattern and simple drawings made for this site. Leave a marked space where a real photo matters.
- Never pass off stock or generated pictures as their shop, staff, food or work.

## Sweep

Replace any of these unless the person asked for it:

- Rows of identical rounded cards with an icon, heading and two lines
- Big number with a small label, especially an invented number
- Gradient text, purple-blue glows, glass panels
- Small label above every heading, or 01 / 02 / 03 numbering that means nothing
- Coloured stripe down one side of a box
- Emoji used as icons
- Fonts chosen by habit: Inter, Space Grotesk, DM Sans, Playfair, Fraunces
- Navy, teal and soft shadows as the automatic "professional" look
