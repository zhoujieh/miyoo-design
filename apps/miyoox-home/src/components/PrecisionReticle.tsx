// Copyright (c) Meta Platforms, Inc. and affiliates.

import {useEffect, useRef} from 'react';

/**
 * Desktop-only precision optical reticle (pointer: fine, non-reduced-motion).
 * Never hides or blocks the system pointer; smoothly morphs when hovering
 * elements annotated with data-cursor="↗" | "DRAG" | "TRY".
 */
export function PrecisionReticle() {
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!ring || !label) {
      return;
    }

    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      ring.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;

      if (Math.abs(targetX - curX) > 0.15 || Math.abs(targetY - curY) > 0.15) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const syncModeAtTarget = (target: Element | null) => {
      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      const hint = cursorEl?.dataset.cursor ?? '';

      if (hint) {
        ring.dataset.mode = 'active';
        if (label.textContent !== hint) {
          label.textContent = hint;
        }
      } else {
        ring.dataset.mode = 'idle';
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        curX = targetX;
        curY = targetY;
        visible = true;
        ring.dataset.visible = 'true';
      }

      const target = event.target instanceof Element ? event.target : null;
      syncModeAtTarget(target);
      ensureLoop();
    };

    const onScroll = () => {
      if (!visible) {
        return;
      }
      const el = document.elementFromPoint(targetX, targetY);
      syncModeAtTarget(el);
    };

    const onPointerDown = () => {
      ring.dataset.pressed = 'true';
    };

    const onPointerUp = () => {
      ring.dataset.pressed = 'false';
    };

    const onPointerLeave = () => {
      visible = false;
      ring.dataset.visible = 'false';
      ring.dataset.mode = 'idle';
      ring.dataset.pressed = 'false';
    };

    window.addEventListener('pointermove', onPointerMove, {passive: true});
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('pointerdown', onPointerDown, {passive: true});
    window.addEventListener('pointerup', onPointerUp, {passive: true});
    document.addEventListener('pointerleave', onPointerLeave, {passive: true});

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={ringRef}
      className="precision-reticle"
      aria-hidden="true"
      data-mode="idle">
      <span ref={labelRef} className="precision-reticle-label" />
    </div>
  );
}
