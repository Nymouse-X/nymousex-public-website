import React, { useEffect, useRef } from 'react';
import { canUseFinePointer } from '../utils/interactiveMotion';

export const OrbitalStage: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageInnerRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const orbParallaxRef = useRef<HTMLDivElement | null>(null);
  const orbitOneParallaxRef = useRef<HTMLDivElement | null>(null);
  const orbitTwoParallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!canUseFinePointer()) return;

    const stageEl = stageRef.current;
    const heroEl = stageEl?.closest('section') ?? stageEl;
    if (!heroEl) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;

    const applyTransforms = () => {
      const lerp = 0.075;
      currentX += (targetX - currentX) * lerp;
      currentY += (targetY - currentY) * lerp;

      if (stageInnerRef.current) {
        stageInnerRef.current.style.transform = `rotateY(${(currentX * 13).toFixed(2)}deg) rotateX(${(-currentY * 11).toFixed(2)}deg)`;
      }
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${(currentX * 34).toFixed(2)}px, ${(currentY * 26).toFixed(2)}px, -40px) scale(${(1 + Math.hypot(currentX, currentY) * 0.08).toFixed(3)})`;
      }
      if (orbParallaxRef.current) {
        orbParallaxRef.current.style.transform = `translate3d(${(currentX * 18).toFixed(2)}px, ${(currentY * 15).toFixed(2)}px, 24px)`;
      }
      if (orbitOneParallaxRef.current) {
        orbitOneParallaxRef.current.style.transform = `translate3d(${(currentX * 10).toFixed(2)}px, ${(currentY * 8).toFixed(2)}px, 10px)`;
      }
      if (orbitTwoParallaxRef.current) {
        orbitTwoParallaxRef.current.style.transform = `translate3d(${(-currentX * 11).toFixed(2)}px, ${(-currentY * 9).toFixed(2)}px, -10px)`;
      }

      if (
        Math.abs(targetX - currentX) > 0.0008 ||
        Math.abs(targetY - currentY) > 0.0008
      ) {
        rafId = window.requestAnimationFrame(applyTransforms);
      } else {
        rafId = null;
      }
    };

    const scheduleFrame = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = heroEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      targetX = nx;
      targetY = ny;
      scheduleFrame();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      scheduleFrame();
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="visual-stage"
      aria-label="Visual interaktif NymouseX Digital Studio"
    >
      <div className="stage-inner" ref={stageInnerRef}>
        <div className="orb-glow-layer" ref={glowRef}>
          <div className="orb-solar-clip" aria-hidden="true">
            <div className="orb-solar-rays" />
          </div>
          <div className="orb-glow" />
        </div>

        <div className="orb-parallax-layer" ref={orbParallaxRef}>
          <div className="orb" />
        </div>

        <div className="orbit-parallax-layer" ref={orbitOneParallaxRef}>
          <div className="orbit" />
        </div>

        <div className="orbit-parallax-layer" ref={orbitTwoParallaxRef}>
          <div className="orbit two" />
        </div>

        <div className="stage-label">DIGITAL EXPERIENCES · BUILT FORWARD</div>
      </div>
    </div>
  );
};
