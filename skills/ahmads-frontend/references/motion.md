# Motion

Movement should explain or guide. Most sites need one main animation, a few sections that settle in once, and quick feedback on buttons, menus and forms.

Use CSS for small effects. Use GSAP, which is free, for sequences and scroll effects. Load it from `cdn.jsdelivr.net/npm/gsap@3/dist/`, or put the code inside the page if outside files are blocked.

## Starting pattern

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
