# GSAP 3.15.1 Plugins & Patterns

All plugins ship in `gsap` (`npm install gsap`) and can be imported as ESM modules from `gsap/<PluginName>`:

| Plugin | Import | Primary Use |
|---|---|---|
| `ScrollTrigger` | `import { ScrollTrigger } from 'gsap/ScrollTrigger'` | Scroll-linked timelines, pinning, scrubbing, batch reveals |
| `ScrollSmoother` | `import { ScrollSmoother } from 'gsap/ScrollSmoother'` | Smooth scrolling wrapper (requires `ScrollTrigger`) |
| `ScrollToPlugin` | `import { ScrollToPlugin } from 'gsap/ScrollToPlugin'` | Smooth programmatic scroll to selector/offset |
| `SplitText` | `import { SplitText } from 'gsap/SplitText'` | Split headings/paragraphs into chars, words, and lines |
| `Flip` | `import { Flip } from 'gsap/Flip'` | Seamless FLIP layout/DOM state transitions |
| `Observer` | `import { Observer } from 'gsap/Observer'` | Unified wheel, touch, pointer, and scroll intent detection |
| `Draggable` | `import { Draggable } from 'gsap/Draggable'` | Dragging, bounds, snapping, and spin interaction |
| `InertiaPlugin` | `import { InertiaPlugin } from 'gsap/InertiaPlugin'` | Momentum/velocity throw physics for `Draggable` |
| `MotionPathPlugin` | `import { MotionPathPlugin } from 'gsap/MotionPathPlugin'` | Animate elements along SVG paths or coordinate arrays |
| `MotionPathHelper` | `import { MotionPathHelper } from 'gsap/MotionPathHelper'` | Visual in-browser path editor during dev |
| `MorphSVGPlugin` | `import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin'` | Smooth SVG shape morphing |
| `DrawSVGPlugin` | `import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'` | Animate SVG stroke drawing (`drawSVG: '0% 100%'`) |
| `ScrambleTextPlugin` | `import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'` | Scrambled character text transitions |
| `TextPlugin` | `import { TextPlugin } from 'gsap/TextPlugin'` | Typewriter / text replacement |
| `CustomEase` | `import { CustomEase } from 'gsap/CustomEase'` | Custom SVG bezier easing curves |
| `CustomBounce` | `import { CustomBounce } from 'gsap/CustomBounce'` | Physics bounce eases with squash/stretch |
| `CustomWiggle` | `import { CustomWiggle } from 'gsap/CustomWiggle'` | Oscillating wiggle eases |
| `Physics2DPlugin` | `import { Physics2DPlugin } from 'gsap/Physics2DPlugin'` | Velocity, angle, gravity, friction particle motion |
| `PhysicsPropsPlugin` | `import { PhysicsPropsPlugin } from 'gsap/PhysicsPropsPlugin'` | Velocity/acceleration on any numeric property |
| `PixiPlugin` | `import { PixiPlugin } from 'gsap/PixiPlugin'` | PixiJS display object animation |
| `EaselPlugin` | `import { EaselPlugin } from 'gsap/EaselPlugin'` | CreateJS/EaselJS integration |
| `GSDevTools` | `import { GSDevTools } from 'gsap/GSDevTools'` | Interactive timeline scrubber UI for debugging |

---

## Next.js / React (`useGSAP` + `gsap.matchMedia`)

```jsx
'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function AnimatedSection() {
  const containerRef = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.reveal-item', {
        y: 32,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    });
  }, { scope: containerRef });

  return <section ref={containerRef}>...</section>;
}
```

*(Without `@gsap/react`, use `useEffect(() => { const ctx = gsap.context(() => { ... }, containerRef); return () => ctx.revert(); }, []);`.)*

## `ScrollTrigger` Scrubbed & Pinned Timeline

```js
const tl = gsap.timeline({
  scrollTrigger: {
    trigger: '.stage',
    start: 'top top',
    end: '+=150%',
    scrub: 0.6,
    pin: true,
    anticipatePin: 1,
  },
});

tl.from('.chart-line', { drawSVG: '0%', duration: 1 })
  .to('.panel', { scale: 1, opacity: 1, duration: 0.5 }, 0);
```

## `SplitText` Reveal

```js
const split = SplitText.create('.hero-title', {
  type: 'lines,words',
  mask: 'lines',
  autoSplit: true,
  onSplit(self) {
    return gsap.from(self.words, {
      yPercent: 100,
      opacity: 0,
      stagger: 0.04,
      duration: 0.6,
      ease: 'power3.out',
    });
  },
});
// In cleanup (automatic inside gsap.context / useGSAP): split.revert();
```

## `Flip` Layout Transition

```js
const state = Flip.getState('.card');
// Mutate DOM / toggle layout class / React state update
Flip.from(state, {
  duration: 0.5,
  ease: 'power2.inOut',
  absolute: true,
  stagger: 0.03,
});
```

## High-Frequency Pointer Tracking (`gsap.quickTo`)

```js
const xTo = gsap.quickTo(follower, 'x', { duration: 0.35, ease: 'power3' });
const yTo = gsap.quickTo(follower, 'y', { duration: 0.35, ease: 'power3' });

const onMove = (e) => {
  xTo(e.clientX);
  yTo(e.clientY);
};
window.addEventListener('pointermove', onMove, { passive: true });
```
