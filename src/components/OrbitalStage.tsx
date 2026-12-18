import React, { useRef } from 'react';

export const OrbitalStage: React.FC = () => {
  const stageInnerRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageInnerRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    stageInnerRef.current.style.transform = `rotateY(${dx * 14}deg) rotateX(${-dy * 14}deg)`;
  };

  const handlePointerLeave = () => {
    if (!stageInnerRef.current) return;
    stageInnerRef.current.style.transform = 'rotateY(0deg) rotateX(0deg)';
  };

  return (
    <div
      className="visual-stage"
      aria-label="Visual interaktif NymouseX Digital Studio"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="stage-inner" ref={stageInnerRef}>
        <div className="orb-glow" />
        <div className="orb" />
        <div className="orbit" />
        <div className="orbit two" />

        <div className="stage-label">DIGITAL EXPERIENCES · BUILT FORWARD</div>
      </div>
    </div>
  );
};
