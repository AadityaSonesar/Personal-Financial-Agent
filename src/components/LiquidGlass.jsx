'use client';

import { forwardRef, useEffect, useId, useMemo, useRef, useState } from 'react';
import { generateLiquidGlassMap, supportsSvgBackdropRefraction } from '../lib/liquidGlassMap.js';

function mergeRefs(userRef, internalRef) {
  return (node) => {
    internalRef.current = node;
    if (typeof userRef === 'function') {
      userRef(node);
    } else if (userRef && typeof userRef === 'object') {
      userRef.current = node;
    }
  };
}

const LiquidGlass = forwardRef(function LiquidGlass(
  {
    as: Component = 'div',
    variant = 'regular',
    refractive = false,
    interactive = false,
    radius = 18,
    bezelWidth = 22,
    blur = 1.2,
    saturation = 1.3,
    refractionScale = 48,
    dispersion = 0.055,
    className = '',
    style,
    children,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
    ...rest
  },
  forwardedRef,
) {
  const hostRef = useRef(null);
  const rectRef = useRef(null);
  const pointerRafRef = useRef(0);
  const pendingCoordsRef = useRef(null);

  const rawId = useId();
  const filterId = useMemo(
    () => `lg-filter-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`,
    [rawId],
  );

  const [canRefract, setCanRefract] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    if (!refractive) {
      setCanRefract(false);
      return undefined;
    }
    setCanRefract(supportsSvgBackdropRefraction());
    return undefined;
  }, [refractive]);

  useEffect(() => {
    if (!refractive || !canRefract) return undefined;
    const el = hostRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    let timer = 0;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w >= 16 && h >= 16) {
        setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };

    measure();
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(measure, 60);
    });
    ro.observe(el);

    return () => {
      clearTimeout(timer);
      ro.disconnect();
    };
  }, [refractive, canRefract]);

  useEffect(() => {
    return () => {
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const dispMap = useMemo(() => {
    if (!refractive || !canRefract || size.w < 16 || size.h < 16) return null;
    return generateLiquidGlassMap({
      width: size.w,
      height: size.h,
      radius,
      bezelWidth,
    });
  }, [refractive, canRefract, size.w, size.h, radius, bezelWidth]);

  const hasRefraction = Boolean(refractive && canRefract && dispMap && size.w >= 16 && size.h >= 16);

  const handlePointerEnter = (e) => {
    if (interactive && hostRef.current) {
      rectRef.current = hostRef.current.getBoundingClientRect();
    }
    onPointerEnter?.(e);
  };

  const handlePointerMove = (e) => {
    if (interactive && hostRef.current) {
      if (!rectRef.current) {
        rectRef.current = hostRef.current.getBoundingClientRect();
      }
      const r = rectRef.current;
      if (r.width > 0 && r.height > 0) {
        const mx = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
        const my = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
        pendingCoordsRef.current = { mx, my };
        if (!pointerRafRef.current) {
          pointerRafRef.current = requestAnimationFrame(() => {
            pointerRafRef.current = 0;
            const host = hostRef.current;
            const coords = pendingCoordsRef.current;
            if (host && coords) {
              host.style.setProperty('--lg-mx', `${coords.mx.toFixed(1)}%`);
              host.style.setProperty('--lg-my', `${coords.my.toFixed(1)}%`);
            }
          });
        }
      }
    }
    onPointerMove?.(e);
  };

  const handlePointerLeave = (e) => {
    rectRef.current = null;
    onPointerLeave?.(e);
  };

  const hostClassName = [
    'lg-surface',
    variant === 'clear' ? 'lg-clear' : 'lg-regular',
    hasRefraction ? 'lg-has-refraction' : '',
    interactive ? 'lg-interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const mergedStyle = {
    '--lg-radius': `${radius}px`,
    ...style,
  };

  const useDispersion = dispersion > 0;
  const rScale = refractionScale * (1 + dispersion);
  const gScale = refractionScale;
  const bScale = refractionScale * (1 - dispersion);

  return (
    <Component
      ref={mergeRefs(forwardedRef, hostRef)}
      className={hostClassName}
      style={mergedStyle}
      onPointerEnter={interactive || onPointerEnter ? handlePointerEnter : undefined}
      onPointerMove={interactive || onPointerMove ? handlePointerMove : undefined}
      onPointerLeave={interactive || onPointerLeave ? handlePointerLeave : undefined}
      {...rest}
    >
      {hasRefraction && (
        <svg
          className="lg-layer lg-svg-defs"
          aria-hidden="true"
          width={size.w}
          height={size.h}
        >
          <defs>
            <filter
              id={filterId}
              x="0"
              y="0"
              width={size.w}
              height={size.h}
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={blur}
                edgeMode="duplicate"
                result="blurred"
              />
              <feImage
                href={dispMap.dataUrl}
                x="0"
                y="0"
                width={size.w}
                height={size.h}
                preserveAspectRatio="none"
                result="dispMap"
              />
              {useDispersion ? (
                <>
                  <feDisplacementMap
                    in="blurred"
                    in2="dispMap"
                    scale={rScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="dispR"
                  />
                  <feColorMatrix
                    in="dispR"
                    type="matrix"
                    values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="chanR"
                  />
                  <feDisplacementMap
                    in="blurred"
                    in2="dispMap"
                    scale={gScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="dispG"
                  />
                  <feColorMatrix
                    in="dispG"
                    type="matrix"
                    values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="chanG"
                  />
                  <feDisplacementMap
                    in="blurred"
                    in2="dispMap"
                    scale={bScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="dispB"
                  />
                  <feColorMatrix
                    in="dispB"
                    type="matrix"
                    values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                    result="chanB"
                  />
                  <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
                  <feBlend in="rg" in2="chanB" mode="screen" result="refracted" />
                </>
              ) : (
                <feDisplacementMap
                  in="blurred"
                  in2="dispMap"
                  scale={refractionScale}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="refracted"
                />
              )}
              <feColorMatrix
                in="refracted"
                type="saturate"
                values={String(saturation)}
              />
            </filter>
          </defs>
        </svg>
      )}

      <span
        className="lg-layer lg-backdrop"
        aria-hidden="true"
        style={
          hasRefraction
            ? {
                backdropFilter: `url(#${filterId})`,
                WebkitBackdropFilter: `url(#${filterId})`,
              }
            : undefined
        }
      />
      <span className="lg-layer lg-tint" aria-hidden="true" />
      <span className="lg-layer lg-specular" aria-hidden="true" />
      {interactive && <span className="lg-layer lg-sheen" aria-hidden="true" />}
      {children}
    </Component>
  );
});

export default LiquidGlass;
