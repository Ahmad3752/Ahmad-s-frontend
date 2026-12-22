# Motion

Build the level the person chose. If they didn't say, use medium.

| Level | What to build |
|---|---|
| **A little** | Quick feedback on buttons, menus and forms, plus one short opening of a second or less. Nothing moves on scroll. |
| **Medium** | One main animation tied to the business, two or three sections that settle in once, and quick feedback. One scroll effect if it helps. |
| **Maximum** | Movement in every section: at least 8 different effects from the kit below, one big main animation, and playful feedback on every button. |

"Short animations" means the chosen level with every step under 400 ms. If they want one kind only, such as "just scroll effects", do that.

## Maximum

Open `assets/motion-max.html`. It is a tested page showing every effect. Copy the marked `<head>` part, styles and script, then add the attributes to the site's own content:

| Attribute | Effect |
|---|---|
| `data-hero` | Put it on everything in the opening that also has `title`, `rise`, `pop` or `wipe`, so it doesn't flash while loading |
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
- `data-burst` and the other touches decorate a button that already does something. A button must never exist only to animate.
- Scrolling stays normal, and visitors who ask their device for less motion get a still, complete page.
- If it stutters on a phone, load `gsap-performance` and fix it. Cut mouse effects first.

## Tools

Use CSS for small effects. Use GSAP, which is free, for sequences and scroll effects. Load it from `cdn.jsdelivr.net/npm/gsap@3.15.1/dist/`, or put the code inside the page if outside files are blocked. Always write the full version number. A short one such as `gsap@3` changes by itself later and can break a site that was already delivered.

## Starting pattern for a little and medium

For a little, use only the opening part and leave out `data-reveal`.

Put `data-hero` on the parts of the opening, and `data-reveal` only on the few sections that deserve it.

The opening has to be hidden **before** the page is first drawn. If it is hidden later, visitors see it appear, vanish and fade back in. So this pattern has two parts, and both are needed.

**Part 1, inside `<head>`.** It hides the opening only when the visitor allows motion. If the animation hasn't started after 2.5 seconds, the opening simply appears.

```html
<style>.wait-hero [data-hero]{visibility:hidden}</style>
<script>
if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  document.documentElement.classList.add("wait-hero");
  setTimeout(() => document.documentElement.classList.remove("wait-hero"), 2500);
}
</script>
```

**Part 2, at the end of the body.**

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script>
(() => {
  const root = document.documentElement;
  const waiting = root.classList.contains("wait-hero");
  root.classList.remove("wait-hero");
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    // Skip the opening if it is already on screen, so it never vanishes and comes back.
    if (waiting) gsap.timeline({ defaults: { duration: 0.7, ease: "power3.out" } })
      .from("[data-hero]", { y: 28, autoAlpha: 0, stagger: 0.09, lazy: false }); // lazy: false stops a one-frame flash

    const below = gsap.utils.toArray("[data-reveal]")
      .filter(el => el.getBoundingClientRect().top > innerHeight);
    if (below.length) {
      gsap.set(below, { y: 24, autoAlpha: 0 });
      ScrollTrigger.batch(below, {
        start: "clamp(top 88%)", once: true,
        onEnter: els => gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.6,
          stagger: 0.07, ease: "power3.out", overwrite: true })
      });
    }
  });
  addEventListener("load", () => ScrollTrigger.refresh());
})();
</script>
```

The page stays fully readable if GSAP fails to load, if it loads late, or if the visitor prefers less motion. 
**Your own opening, tied to the business.** Keep the same two parts. In part 1, use CSS under `.wait-hero` to hold the first frame, such as a closed shutter. In part 2, replace the `.from("[data-hero]", …)` line with your own timeline that starts from exactly that frame. Start it when the page opens, never with a scroll trigger, or it stays hidden until someone scrolls. Never put the words or the main button behind it for more than a second, and keep the whole opening under 2.5 seconds.

## Rules

- Move with `x`, `y`, `scale`, `rotation` and opacity, not width, height, top or left.
- Feedback takes 100 to 150 ms, layout changes 300 to 500 ms, the main animation 500 to 800 ms per step.
- On a sequence, put the scroll trigger on the timeline, never on a step inside it.
- When pinning a section, animate what is inside it, not the section itself. Pin at most one section, and usually none on phones.
- On hover, move something inside the box, not the box itself, or it flickers at the edges.
- In React use `useGSAP()` so animations are cleaned up.
- No endless pulsing, custom cursors or scrolling that takes control from the visitor.
