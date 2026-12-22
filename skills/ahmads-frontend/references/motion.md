# Motion

Build the level the person chose. If they didn't say, use medium.

| Level | What to build |
|---|---|
| **A little** | Quick feedback on buttons, menus and forms, plus one short opening of a second or less. Nothing moves on scroll. |
| **Medium** | One main animation tied to the business, two or three sections that settle in once, and quick feedback. One scroll effect if it helps. |
| **Maximum** | Movement in every section: at least 8 different effects from the kit below, one big main animation, and playful feedback on every button. |

"Short animations" means the chosen level with every step under 400 ms. If they want one kind only, such as "just scroll effects", do that.

## Maximum

Open `assets/motion-max.html`. It is a tested page showing every effect. Copy the marked styles and script, then add the attributes to the site's own content:

| Attribute | Effect |
|---|---|
| `data-move="title"` | Heading rises word by word |
| `data-move="rise"` | Block slides up |
| `data-move="pop"` | Children pop in one after another |
| `data-move="wipe"` | Picture wipes open and settles |
| `data-move="float"` + `data-depth` | Layer moves at its own speed on scroll |
| `data-move="words"` | Text lights up as you scroll |
| `data-move="draw"` | A line draws itself |
| `data-move="count"` | A real number counts up |
| `data-move="track"` | A row slides sideways on computers and stacks on phones |
| `data-move="belt"` | A moving strip of words with a pause button |
| `data-spin`, `data-mouse`, `data-magnet`, `data-tilt`, `data-burst` | Turning shape, layers that follow the mouse, pull, tilt, and a burst on tap |

The kit is a base, not the design. Replace its colours, shapes and words with the site's own idea, and build the one big animation yourself: steam rising and cups filling for a chai cafe, a string tying a box for a bakery. Load `gsap-timeline` for that, and `gsap-plugins` or `gsap-scrolltrigger` only for something the kit doesn't have.

Keep these limits even at maximum, because without them the site stops working for customers:
- Phone, WhatsApp, order and menu buttons work from the first second. Nothing makes people wait.
- Text is still and readable once it arrives, and shapes never pass behind text in a way that makes it hard to read.
- Use neighbouring sections for different effects, so it feels rich and not repetitive.
- One sideways row and one moving strip per page at most.
- Anything that moves for more than 5 seconds by itself has a pause button. Nothing flashes more than 3 times a second.
- Split headings by word, not by letter, in Urdu or Arabic, because the letters join.
- Scrolling stays normal, and visitors who ask their device for less motion get a still, complete page.
- If it stutters on a phone, load `gsap-performance` and fix it. Cut mouse effects first.

## Tools

Use CSS for small effects. Use GSAP, which is free, for sequences and scroll effects. Load it from `cdn.jsdelivr.net/npm/gsap@3/dist/`, or put the code inside the page if outside files are blocked.

## Starting pattern for a little and medium

For a little, use only the opening part and leave out `data-reveal`.

Put `data-hero` on the parts of the opening, and `data-reveal` only on the few sections that deserve it. The page stays fully readable if GSAP fails to load or the visitor prefers less motion. Put this at the end of the body:

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js"></script>
<script>
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    gsap.timeline({ defaults: { duration: 0.7, ease: "power3.out" } })
      .from("[data-hero]", { y: 28, autoAlpha: 0, stagger: 0.09 });

    const below = gsap.utils.toArray("[data-reveal]")
      .filter(el => el.getBoundingClientRect().top > innerHeight);
    if (below.length) {
      gsap.set(below, { y: 24, autoAlpha: 0 });
      ScrollTrigger.batch(below, {
        start: "top 88%", once: true,
        onEnter: els => gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.6,
          stagger: 0.07, ease: "power3.out", overwrite: true })
      });
    }
  });
  addEventListener("load", () => ScrollTrigger.refresh());
}
</script>
```

## Rules

- Move with `x`, `y`, `scale`, `rotation` and opacity, not width, height, top or left.
- Feedback takes 100 to 150 ms, layout changes 300 to 500 ms, the main animation 500 to 800 ms per step.
- On a sequence, put the scroll trigger on the timeline, never on a step inside it.
- When pinning a section, animate what is inside it, not the section itself. Pin at most one section, and usually none on phones.
- On hover, move something inside the box, not the box itself, or it flickers at the edges.
- In React use `useGSAP()` so animations are cleaned up.
- No endless pulsing, custom cursors or scrolling that takes control from the visitor.
