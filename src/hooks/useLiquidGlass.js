'use client';

import { useEffect, useRef } from 'react';
import { isDarkScheme, subscribeTheme } from '../utils/theme.js';

export const PANEL_RADIUS = 16;

export const getGlassConfig = (cornerRadius, dark) => ({
  blurAmount: 0.05,
  refraction: 0.69,
  chromAberration: 0.04,
  edgeHighlight: 0.06,
  specular: 0.02,
  fresnel: 1.0,
  tintStrength: 0,
  cornerRadius,
  zRadius: 14,
  brightness: dark ? 0.04 : -0.1,
  shadowOpacity: dark ? 0.3 : 0.22,
  shadowSpread: 12,
  shadowOffsetY: 3,
  opacity: 1.0,
});

export function useLiquidGlass(options) {
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const root = optionsRef.current.getRoot();
    const initialEls = optionsRef.current.getElements();
    if (!root || !initialEls.length) return undefined;

    let cancelled = false;
    let gen = 0;
    let instance = null;
    let readyCleanup = null;
    let lastRadius = -1;
    let lastDark = isDarkScheme();
    let pointerFrame = 0;
    let fadeUntil = 0;
    let themeFrame = 0;

    const getEls = () => optionsRef.current.getElements();

    const syncConfig = () => {
      const r = optionsRef.current.getRadius ? optionsRef.current.getRadius() : PANEL_RADIUS;
      const dark = isDarkScheme();
      if (r !== lastRadius || dark !== lastDark) {
        lastRadius = r;
        lastDark = dark;
        const cfg = JSON.stringify(getGlassConfig(r, dark));
        for (const el of getEls()) el.dataset.config = cfg;
        return true;
      }
      return false;
    };

    const cleanupReady = () => {
      if (typeof readyCleanup === 'function') {
        readyCleanup();
        readyCleanup = null;
      }
    };

    const initGlass = async () => {
      const myGen = ++gen;
      if (document.fonts?.ready) await document.fonts.ready;
      if (cancelled || myGen !== gen) return;

      const { LiquidGlass } = await import('@ybouane/liquidglass');
      if (cancelled || myGen !== gen) return;

      const els = getEls();
      if (!els.length) return;

      syncConfig();
      const inst = await LiquidGlass.init({
        root,
        glassElements: els,
        defaults: getGlassConfig(lastRadius, lastDark),
      });
      if (cancelled || myGen !== gen) {
        inst.destroy();
        return;
      }

      if (optionsRef.current.backdropFromPage) {
        let activeSample = null;
        let activeRoot = null;
        let activeDpr = 1;
        inst._prepareSceneCanvas = (w, h) => {
          if (inst._sceneCanvas.width !== w || inst._sceneCanvas.height !== h) {
            inst._sceneCanvas.width = w;
            inst._sceneCanvas.height = h;
          } else {
            inst._sceneCtx.clearRect(0, 0, w, h);
          }
          inst._sceneCtx.fillStyle = getComputedStyle(document.body).backgroundColor;
          inst._sceneCtx.fillRect(0, 0, w, h);
          const fluid = document.querySelector('.fluid-canvas');
          if (fluid && fluid.width > 0 && fluid.height > 0 && activeSample && activeRoot) {
            const fRect = fluid.getBoundingClientRect();
            const dx = Math.round((fRect.left - activeRoot.left) * activeDpr) - activeSample.x;
            const dy = Math.round((fRect.top - activeRoot.top) * activeDpr) - activeSample.y;
            const dw = Math.round(fRect.width * activeDpr);
            const dh = Math.round(fRect.height * activeDpr);
            if (dw > 0 && dh > 0) {
              inst._sceneCtx.drawImage(fluid, dx, dy, dw, dh);
            }
          }
        };
        const origCompose = inst._composeSceneForGlass.bind(inst);
        inst._composeSceneForGlass = (currentGlass, sampleRect, rootRect, dpr) => {
          activeSample = sampleRect;
          activeRoot = rootRect;
          activeDpr = dpr;
          origCompose(currentGlass, sampleRect, rootRect, dpr);
        };
        inst.markChanged();
      }

      instance = inst;
      root.style.removeProperty('user-select');
      root.style.removeProperty('-webkit-user-select');
      for (const el of els) el.classList.add('lg-ready');

      cleanupReady();
      if (optionsRef.current.onReady) {
        readyCleanup = optionsRef.current.onReady(inst, root, () => cancelled || myGen !== gen) || null;
      }
    };

    initGlass();

    const resizeObserver = new ResizeObserver(() => {
      syncConfig();
      instance?.markChanged();
    });
    for (const el of initialEls) resizeObserver.observe(el);

    const handleScroll = () => {
      syncConfig();
      if (optionsRef.current.onScroll) {
        optionsRef.current.onScroll(instance, root);
      } else {
        instance?.markChanged();
      }
    };

    const tickFade = () => {
      pointerFrame = 0;
      if (cancelled || !instance) return;
      instance.markChanged();
      if (performance.now() < fadeUntil) {
        pointerFrame = requestAnimationFrame(tickFade);
      }
    };

    const handlePointerMove = (e) => {
      const zone = optionsRef.current.pointerZone;
      if (!instance || (zone && !zone(e, root))) return;
      fadeUntil = performance.now() + 1600;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(tickFade);
    };

    const unsubTheme = subscribeTheme(() => {
      cancelAnimationFrame(themeFrame);
      themeFrame = requestAnimationFrame(() => {
        if (cancelled) return;
        cleanupReady();
        for (const el of getEls()) el.classList.remove('lg-ready');
        instance?.destroy();
        instance = null;
        initGlass();
      });
    });

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    handleScroll();

    return () => {
      cancelled = true;
      gen++;
      cleanupReady();
      resizeObserver.disconnect();
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(themeFrame);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      unsubTheme();
      for (const el of getEls()) el.classList.remove('lg-ready');
      instance?.destroy();
    };
  }, []);
}

export function useGlassCards(containerRef, selector) {
  useLiquidGlass({
    getRoot: () => containerRef.current,
    getElements: () => Array.from(containerRef.current?.querySelectorAll(selector) || []),
    getRadius: () => PANEL_RADIUS,
    backdropFromPage: true,
    pointerZone: (e, root) => {
      const r = root.getBoundingClientRect();
      return e.clientY >= r.top - 120 && e.clientY <= r.bottom + 120;
    },
    onScroll: (inst, root) => {
      const r = root.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) inst?.markChanged();
    },
  });
}
