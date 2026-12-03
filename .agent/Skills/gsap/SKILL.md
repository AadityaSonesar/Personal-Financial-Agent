---
name: gsap
description: >-
  Use this skill when building, debugging, or optimizing web animations with GSAP
  (GreenSock Animation Platform, https://github.com/greensock/GSAP) in vanilla JS,
  React, or Next.js — including timelines, ScrollTrigger, ScrollSmoother, SplitText,
  Flip, Observer, Draggable, DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin, and
  gsap.matchMedia() accessibility/responsive setups.
---

# GSAP (GreenSock Animation Platform)

Reference repository: `https://github.com/greensock/GSAP` (v3.15.1+).
All GSAP core features and bonus plugins (`SplitText`, `MorphSVGPlugin`, `DrawSVGPlugin`, `ScrollSmoother`, `Flip`, `InertiaPlugin`, etc.) are **100% free** for commercial and personal use.

## Installation & Imports

- Core + all plugins: `npm install gsap`
- React / Next.js helper hook (`useGSAP`): `npm install @gsap/react`
- Always import from `gsap` and `gsap/<PluginName>` and register every used plugin once before animating:

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
```

See [plugins-and-patterns.md](./references/plugins-and-patterns.md) for the complete ESM plugin import list and recipes.

## React & Next.js Rules

1. **Client-only execution:** In Next.js App Router, any component using GSAP must include `'use client';` at the top. Never access `window`, `document`, or `gsap` during SSR render — run animations inside `useGSAP()` or `useEffect()`.
2. **StrictMode-safe cleanup:** Always wrap animations in `useGSAP(..., { scope: containerRef })` or `gsap.context(() => { ... }, containerRef)` and return `() => ctx.revert()` in `useEffect`. Unreverted tweens/ScrollTriggers leak across hot reloads and double-mount in React 19 StrictMode.
3. **ScrollTrigger layout sync:** Call `ScrollTrigger.refresh()` after webfont loading (`document.fonts.ready`) or dynamic layout/height changes.
4. **No CSS transition conflicts:** Never leave CSS `transition: transform ...` or `transition: all ...` on properties actively animated by GSAP.

## Accessibility & Performance

- **Reduced motion & breakpoints:** Wrap motion in `gsap.matchMedia()`:
  ```js
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // animations here automatically revert when reduced-motion is enabled
  });
  ```
- **GPU-friendly properties:** Prefer `x`, `y`, `scale`, `rotation`, `opacity`, and `clipPath` over `top`, `left`, `width`, or `height`.
- **High-frequency input:** Use `gsap.quickTo(el, 'x', { duration: 0.3, ease: 'power3' })` for pointer/cursor tracking instead of creating a new tween per event.
- **Avoid overlap glitches:** Use `overwrite: 'auto'` when hover/scroll/click tweens can target the same element concurrently.

## Verification Checklist

1. Confirm `gsap.registerPlugin(...)` includes every imported plugin.
2. Confirm all tweens, timelines, `ScrollTrigger`s, and `SplitText` instances are scoped to a container ref and reverted on unmount.
3. Confirm `(prefers-reduced-motion: reduce)` leaves content visible and usable.
4. Run the project's build (`npm run build`) to verify zero SSR/bundling errors.
