import React, { useRef, useState } from 'react';

/**
 * Mouse-reactive 3D perspective card with dynamic specular spotlight.
 */
export default function Tilt3D({ children, className = '', intensity = 8 }) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    setStyle({
      transform: `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(4px)`,
      '--mx': `${(px * 100).toFixed(1)}%`,
      '--my': `${(py * 100).toFixed(1)}%`,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(950px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
    });
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-3d-wrap ${className}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </div>
  );
}
