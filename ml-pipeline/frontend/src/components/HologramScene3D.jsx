import React, { useEffect, useRef, useState } from 'react';

/**
 * Interactive 3D botanical & neural hologram rendered via real-time 3D perspective projection.
 * Steers smoothly with mouse movement across the container or viewport.
 */
export default function HologramScene3D() {
  const canvasRef = useRef(null);
  const modeRef = useRef('bio');
  const [mode, setMode] = useState('bio');

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    // Build 3D geodesic/fibonacci sphere vertices + edges
    const N_NODES = 42;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const sphereNodes = Array.from({ length: N_NODES }, (_, i) => {
      const y = 1 - (i / (N_NODES - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      return {
        x: Math.cos(theta) * radius * 92,
        y: y * 92,
        z: Math.sin(theta) * radius * 92,
        kind: i % 4 === 0 ? 'accent' : 'base',
      };
    });

    const sphereEdges = [];
    for (let i = 0; i < sphereNodes.length; i += 1) {
      for (let j = i + 1; j < sphereNodes.length; j += 1) {
        const a = sphereNodes[i];
        const b = sphereNodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        if (d < 68) sphereEdges.push([i, j]);
      }
    }

    // 3D Botanical Leaf skeleton curves
    const leafRings = [];
    for (let t = 0; t <= 24; t += 1) {
      const u = t / 24;
      const y = (u - 0.5) * 185;
      const w = Math.sin(u * Math.PI) * 66;
      const zCurve = Math.sin(u * Math.PI * 1.4) * 24;
      leafRings.push({ x: -w, y, z: zCurve });
      leafRings.push({ x: w, y, z: -zCurve });
      leafRings.push({ x: 0, y, z: zCurve * 0.5 });
    }

    // Orbiting nutrient/feature nodes
    const nutrients = [
      { label: 'N', angle: 0, rad: 132, tilt: 0.45, color: '#a7f46b' },
      { label: 'P', angle: 1.05, rad: 136, tilt: -0.4, color: '#3df2b4' },
      { label: 'K', angle: 2.1, rad: 128, tilt: 0.3, color: '#6ee7ff' },
      { label: 'pH', angle: 3.15, rad: 138, tilt: -0.5, color: '#f6c453' },
      { label: 'RH', angle: 4.2, rad: 130, tilt: 0.55, color: '#a7f46b' },
      { label: 'AI', angle: 5.25, rad: 134, tilt: -0.25, color: '#3df2b4' },
    ];

    let rotX = 0.25;
    let rotY = 0.4;
    let targetX = 0.25;
    let targetY = 0.4;
    let autoSpin = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(260, rect.width * dpr);
      canvas.height = Math.max(220, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMouseMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetY = nx * 1.15;
      targetX = -ny * 0.85;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const project = (x, y, z, rx, ry, cx, cy) => {
      // Rotate around Y
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate around X
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const fov = 420;
      const scale = fov / (fov + z2 + 120);
      return {
        px: cx + x1 * scale,
        py: cy + y2 * scale,
        z: z2,
        scale,
      };
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      autoSpin += 0.006;
      rotX += (targetX - rotX) * 0.06;
      rotY += (targetY + autoSpin - rotY) * 0.06;

      // Ambient holographic core glow
      const coreGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(w, h) * 0.45);
      coreGlow.addColorStop(0, 'rgba(61, 242, 180, 0.22)');
      coreGlow.addColorStop(0.45, 'rgba(167, 244, 107, 0.08)');
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, w, h);

      // Project lattice/sphere
      const activeMode = modeRef.current;
      const projected = sphereNodes.map((n, i) => {
        const pulse = activeMode === 'neural' ? 1 + Math.sin(autoSpin * 3 + i * 0.4) * 0.1 : 1;
        return {
          ...project(n.x * pulse, n.y * pulse, n.z * pulse, rotX, rotY, cx, cy),
          kind: n.kind,
        };
      });

      // Draw edges
      for (let e = 0; e < sphereEdges.length; e += 1) {
        const [i, j] = sphereEdges[e];
        const a = projected[i];
        const b = projected[j];
        const depthAlpha = Math.max(0.06, Math.min(0.48, ((a.scale + b.scale) * 0.5 - 0.55) * 0.9));
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.strokeStyle =
          activeMode === 'neural'
            ? `rgba(61, 242, 180, ${depthAlpha})`
            : `rgba(167, 244, 107, ${depthAlpha * 0.85})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw 3D double orbital rings
      for (let ring = 0; ring < 2; ring += 1) {
        const ringTilt = ring === 0 ? 0.48 : -0.52;
        const rRadius = ring === 0 ? 128 : 142;
        ctx.beginPath();
        for (let s = 0; s <= 64; s += 1) {
          const ang = (s / 64) * Math.PI * 2;
          const ox = Math.cos(ang) * rRadius;
          const oy = Math.sin(ang) * rRadius * Math.sin(ringTilt);
          const oz = Math.sin(ang) * rRadius * Math.cos(ringTilt);
          const pt = project(ox, oy, oz, rotX, rotY, cx, cy);
          if (s === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        }
        ctx.strokeStyle = ring === 0 ? 'rgba(167, 244, 107, 0.25)' : 'rgba(61, 242, 180, 0.2)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // If botanical mode, overlay 3D leaf wireframe silhouette
      if (activeMode === 'bio') {
        ctx.beginPath();
        for (let i = 0; i < 25; i += 1) {
          const left = leafRings[i * 3];
          const pt = project(left.x, left.y, left.z, rotX, rotY, cx, cy);
          if (i === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        }
        for (let i = 24; i >= 0; i -= 1) {
          const right = leafRings[i * 3 + 1];
          const pt = project(right.x, right.y, right.z, rotX, rotY, cx, cy);
          ctx.lineTo(pt.px, pt.py);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(167, 244, 107, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Central vein
        ctx.beginPath();
        for (let i = 0; i < 25; i += 1) {
          const mid = leafRings[i * 3 + 2];
          const pt = project(mid.x, mid.y, mid.z, rotX, rotY, cx, cy);
          if (i === 0) ctx.moveTo(pt.px, pt.py);
          else ctx.lineTo(pt.px, pt.py);
        }
        ctx.strokeStyle = 'rgba(61, 242, 180, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // Depth-sorted nodes + orbiting nutrient markers
      const renderables = projected.map((p) => ({ type: 'node', ...p }));

      nutrients.forEach((nu, idx) => {
        const ang = nu.angle + autoSpin * (idx % 2 === 0 ? 1.15 : -0.9);
        const nx = Math.cos(ang) * nu.rad;
        const ny = Math.sin(ang) * nu.rad * Math.sin(nu.tilt);
        const nz = Math.sin(ang) * nu.rad * Math.cos(nu.tilt);
        const p = project(nx, ny, nz, rotX, rotY, cx, cy);
        renderables.push({ type: 'badge', label: nu.label, color: nu.color, ...p });
      });

      renderables.sort((a, b) => b.z - a.z);

      for (const item of renderables) {
        if (item.type === 'node') {
          const r = (item.kind === 'accent' ? 3.1 : 1.9) * item.scale;
          ctx.beginPath();
          ctx.arc(item.px, item.py, Math.max(0.8, r), 0, Math.PI * 2);
          ctx.fillStyle = item.kind === 'accent' ? '#a7f46b' : '#3df2b4';
          ctx.globalAlpha = Math.max(0.25, Math.min(1, item.scale));
          ctx.fill();
          ctx.globalAlpha = 1;
        } else {
          const r = 12 * item.scale;
          ctx.save();
          ctx.globalAlpha = Math.max(0.45, Math.min(1, item.scale));
          ctx.beginPath();
          ctx.arc(item.px, item.py, r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(8, 22, 16, 0.92)';
          ctx.fill();
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = item.color;
          ctx.font = `700 ${Math.round(9.5 * item.scale)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(item.label, item.px, item.py + 0.5);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="hologram-3d-box">
      <div className="hologram-hud-top">
        <span className="hud-pill">
          <i /> 3D INTERACTIVE ENGINE
        </span>
        <div className="hud-mode-switch">
          <button
            type="button"
            className={mode === 'bio' ? 'active' : ''}
            onClick={() => setMode('bio')}
          >
            Bio-Leaf
          </button>
          <button
            type="button"
            className={mode === 'neural' ? 'active' : ''}
            onClick={() => setMode('neural')}
          >
            Neural Mesh
          </button>
        </div>
      </div>

      <canvas ref={canvasRef} className="hologram-canvas" />

      <div className="hologram-hud-bottom">
        <span>MOVE CURSOR TO STEER 3D MODEL</span>
        <b>GNB + EFFICIENTNET-B0</b>
      </div>
    </div>
  );
}
