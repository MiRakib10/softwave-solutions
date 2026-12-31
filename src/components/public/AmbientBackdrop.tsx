"use client";

import { useEffect, useRef } from "react";

interface CircuitSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  len: number;
}

interface CircuitPath {
  segments: CircuitSegment[];
  totalLen: number;
  pulsePos: number;
  pulseSpeed: number;
  isBlue: boolean;
}

interface FloatingHex {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  isBlue: boolean;
  alpha: number;
}

interface TechNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  isBlue: boolean;
}

interface LightStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  horizontal: boolean;
  isBlue: boolean;
  alpha: number;
}

/**
 * Site-wide Futuristic Technology Digital Abstract Background.
 * Combines:
 * 1. Receding 3D perspective cyber-grid horizon
 * 2. Procedural 45°/90° digital circuit traces with racing luminous data pulses
 * 3. Counter-rotating holographic HUD tech rings
 * 4. Floating geometric hexagons + abstract neural-mesh nodes (pointer-reactive)
 * 5. Sleek fiber-optic light streaks
 * Automatically adapts colors for Dark (#18E0C0 / #22B8F6) & Light (#0A8A7D / #0284C7) themes.
 */
export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let isHidden = document.hidden;
    let width = 0;
    let height = 0;

    let circuits: CircuitPath[] = [];
    let hexes: FloatingHex[] = [];
    let nodes: TechNode[] = [];
    let streaks: LightStreak[] = [];

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: false };

    const buildCircuits = () => {
      const count = width < 768 ? 10 : 18;
      const paths: CircuitPath[] = [];

      for (let i = 0; i < count; i++) {
        // Start mostly near left/right/top/bottom edges so center content stays super clean
        const edge = i % 4;
        let cx =
          edge === 0
            ? Math.random() * width * 0.25
            : edge === 1
              ? width - Math.random() * width * 0.25
              : Math.random() * width;
        let cy =
          edge === 2
            ? Math.random() * height * 0.25
            : edge === 3
              ? height - Math.random() * height * 0.25
              : Math.random() * height;

        const segCount = 3 + (i % 3);
        const segments: CircuitSegment[] = [];
        let totalLen = 0;
        let angleIdx = Math.floor(Math.random() * 8);

        for (let s = 0; s < segCount; s++) {
          const angle = (angleIdx * Math.PI) / 4; // strict 45-degree PCB/circuit angles
          const len = 55 + Math.random() * 110;
          const nx = cx + Math.cos(angle) * len;
          const ny = cy + Math.sin(angle) * len;
          segments.push({ x1: cx, y1: cy, x2: nx, y2: ny, len });
          totalLen += len;
          cx = nx;
          cy = ny;
          // Turn by -45°, 0°, or +45°
          angleIdx = (angleIdx + (Math.random() > 0.5 ? 1 : 7)) % 8;
        }

        paths.push({
          segments,
          totalLen,
          pulsePos: Math.random() * totalLen,
          pulseSpeed: 0.9 + Math.random() * 1.15,
          isBlue: i % 2 === 1,
        });
      }

      circuits = paths;
    };

    const buildEntities = () => {
      buildCircuits();

      const hexCount = width < 768 ? 8 : 15;
      hexes = Array.from({ length: hexCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 14 + Math.random() * 26,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.08 - Math.random() * 0.2,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.004,
        isBlue: i % 2 === 0,
        alpha: 0.08 + Math.random() * 0.1,
      }));

      const nodeCount = width < 768 ? 22 : 40;
      nodes = Array.from({ length: nodeCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.26,
        r: 1.1 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        isBlue: i % 3 === 0,
      }));

      const streakCount = width < 768 ? 6 : 11;
      streaks = Array.from({ length: streakCount }, (_, i) => {
        const horizontal = i % 3 !== 0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          len: 75 + Math.random() * 130,
          speed: 1.2 + Math.random() * 1.8,
          horizontal,
          isBlue: i % 2 === 1,
          alpha: 0.18 + Math.random() * 0.18,
        };
      });
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildEntities();
    };

    const onMouseMove = (e: MouseEvent) => {
      pointer.tx = e.clientX / Math.max(1, width);
      pointer.ty = e.clientY / Math.max(1, height);
      pointer.active = true;
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (!isHidden && !reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const drawHexagon = (x: number, y: number, r: number, rot: number) => {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = rot + (i * Math.PI) / 3;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const drawHudRing = (
      cx: number,
      cy: number,
      radius: number,
      angle: number,
      rgbA: string,
      rgbB: string,
      alphaScale: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);

      // Outer dashed arc ring
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.setLineDash([28, 18, 8, 14]);
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgbA}, ${0.14 * alphaScale})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // Middle counter-rotating precision arc
      ctx.save();
      ctx.rotate(-angle * 1.35);
      ctx.beginPath();
      ctx.setLineDash([42, 26]);
      ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgbB}, ${0.13 * alphaScale})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // 12 radial telemetry ticks
      ctx.setLineDash([]);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const r1 = radius * 0.84;
        const r2 = radius * (i % 3 === 0 ? 0.93 : 0.89);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.strokeStyle = `rgba(${rgbA}, ${0.16 * alphaScale})`;
        ctx.lineWidth = i % 3 === 0 ? 1.4 : 0.8;
        ctx.stroke();
      }
      ctx.restore();

      // Inner glowing ring
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.56, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgbA}, ${0.07 * alphaScale})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.restore();
    };

    let t = 0;

    const render = () => {
      if (isHidden) return;

      t += 1;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const isLight = document.documentElement.classList.contains("light");
      const primaryRgb = isLight ? "10, 138, 125" : "24, 224, 192";
      const secondaryRgb = isLight ? "2, 132, 199" : "34, 184, 246";
      const alphaScale = isLight ? 0.9 : 1;

      const parallaxX = (pointer.x - 0.5) * 26;
      const parallaxY = (pointer.y - 0.5) * 18;

      // 1. 3D PERSPECTIVE DIGITAL CYBER-GRID FLOOR (Lower 38% of viewport)
      const horizonY = height * 0.64 + parallaxY * 0.35;
      const vanishX = width * 0.5 + parallaxX * 1.4;
      const gridBottom = height + 20;
      const gridSpan = gridBottom - horizonY;

      // Horizon atmospheric glow line
      const horizonGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      horizonGrad.addColorStop(0, `rgba(${primaryRgb}, 0)`);
      horizonGrad.addColorStop(0.3, `rgba(${primaryRgb}, ${0.14 * alphaScale})`);
      horizonGrad.addColorStop(0.5, `rgba(${secondaryRgb}, ${0.2 * alphaScale})`);
      horizonGrad.addColorStop(0.7, `rgba(${primaryRgb}, ${0.14 * alphaScale})`);
      horizonGrad.addColorStop(1, `rgba(${primaryRgb}, 0)`);
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.strokeStyle = horizonGrad;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Receding perspective rays
      const rayCount = width < 768 ? 10 : 18;
      for (let i = -rayCount; i <= rayCount; i++) {
        const bottomX = vanishX + (i / rayCount) * width * 1.45;
        const rayGrad = ctx.createLinearGradient(vanishX, horizonY, bottomX, gridBottom);
        rayGrad.addColorStop(0, `rgba(${secondaryRgb}, 0)`);
        rayGrad.addColorStop(0.35, `rgba(${secondaryRgb}, ${0.075 * alphaScale})`);
        rayGrad.addColorStop(1, `rgba(${primaryRgb}, ${0.13 * alphaScale})`);
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bottomX, gridBottom);
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Scrolling horizontal depth lines accelerating toward viewer
      const rowCount = 9;
      const scrollOffset = reducedMotion ? 0 : (t * 0.0045) % 1;
      for (let r = 0; r < rowCount; r++) {
        const linearDepth = (r + scrollOffset) / rowCount;
        const easedDepth = linearDepth * linearDepth; // quadratic perspective spacing
        const y = horizonY + easedDepth * gridSpan;
        const rowAlpha = easedDepth * 0.14 * alphaScale;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.strokeStyle = `rgba(${primaryRgb}, ${rowAlpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // 2. ROTATING HOLOGRAPHIC HUD RINGS
      drawHudRing(
        width * 0.86 - parallaxX * 0.7,
        height * 0.22 - parallaxY * 0.7,
        width < 768 ? 110 : 185,
        t * 0.0024,
        primaryRgb,
        secondaryRgb,
        alphaScale
      );
      drawHudRing(
        width * 0.12 + parallaxX * 0.6,
        height * 0.76 + parallaxY * 0.5,
        width < 768 ? 95 : 155,
        -t * 0.0019,
        secondaryRgb,
        primaryRgb,
        alphaScale * 0.85
      );

      // 3. PROCEDURAL CIRCUIT TRACES WITH RACING LUMINOUS PULSES
      for (let c = 0; c < circuits.length; c++) {
        const path = circuits[c];
        const rgb = path.isBlue ? secondaryRgb : primaryRgb;

        // Draw static etched trace
        ctx.beginPath();
        for (let s = 0; s < path.segments.length; s++) {
          const seg = path.segments[s];
          if (s === 0) ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
        }
        ctx.strokeStyle = `rgba(${rgb}, ${0.095 * alphaScale})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Solder-pad node terminals at start & end
        const first = path.segments[0];
        const last = path.segments[path.segments.length - 1];
        for (const pt of [
          { x: first.x1, y: first.y1 },
          { x: last.x2, y: last.y2 },
        ]) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${0.24 * alphaScale})`;
          ctx.fill();
        }

        // Advance luminous signal pulse along path
        if (!reducedMotion) {
          path.pulsePos += path.pulseSpeed;
          if (path.pulsePos > path.totalLen + 80) {
            path.pulsePos = -40;
          }
        }

        // Locate pulse coordinates on segments
        let rem = path.pulsePos;
        for (let s = 0; s < path.segments.length; s++) {
          const seg = path.segments[s];
          if (rem >= 0 && rem <= seg.len) {
            const ratio = rem / seg.len;
            const px = seg.x1 + (seg.x2 - seg.x1) * ratio;
            const py = seg.y1 + (seg.y2 - seg.y1) * ratio;

            // Glowing tail segment
            const tailRatio = Math.max(0, (rem - 28) / seg.len);
            const tx = seg.x1 + (seg.x2 - seg.x1) * tailRatio;
            const ty = seg.y1 + (seg.y2 - seg.y1) * tailRatio;

            const tailGrad = ctx.createLinearGradient(tx, ty, px, py);
            tailGrad.addColorStop(0, `rgba(${rgb}, 0)`);
            tailGrad.addColorStop(1, `rgba(${rgb}, ${0.65 * alphaScale})`);
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(px, py);
            ctx.strokeStyle = tailGrad;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Halo + crisp spark core
            const halo = ctx.createRadialGradient(px, py, 0, px, py, 12);
            halo.addColorStop(0, `rgba(${rgb}, ${0.6 * alphaScale})`);
            halo.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.beginPath();
            ctx.arc(px, py, 12, 0, Math.PI * 2);
            ctx.fillStyle = halo;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${0.95 * alphaScale})`;
            ctx.fill();
            break;
          }
          rem -= seg.len;
        }
      }

      // 4. FLOATING GEOMETRIC HEXAGONS
      for (let i = 0; i < hexes.length; i++) {
        const h = hexes[i];
        if (!reducedMotion) {
          h.x += h.vx;
          h.y += h.vy;
          h.rot += h.vRot;
          if (h.y < -h.r * 2) {
            h.y = height + h.r * 2;
            h.x = Math.random() * width;
          }
          if (h.x < -h.r * 2) h.x = width + h.r * 2;
          if (h.x > width + h.r * 2) h.x = -h.r * 2;
        }
        const rgb = h.isBlue ? secondaryRgb : primaryRgb;
        drawHexagon(h.x, h.y, h.r, h.rot);
        ctx.strokeStyle = `rgba(${rgb}, ${h.alpha * alphaScale})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 5. ABSTRACT DIGITAL MESH NODES & FILAMENTS
      const linkDist = width < 768 ? 115 : 155;
      const linkDistSq = linkDist * linkDist;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < -12) a.x = width + 12;
          if (a.x > width + 12) a.x = -12;
          if (a.y < -12) a.y = height + 12;
          if (a.y > height + 12) a.y = -12;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < linkDistSq) {
            const strength = 1 - Math.sqrt(dSq) / linkDist;
            const rgb = a.isBlue || b.isBlue ? secondaryRgb : primaryRgb;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${rgb}, ${strength * 0.13 * alphaScale})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.35 + 0.4 * Math.sin(t * 0.03 + n.phase);
        const rgb = n.isBlue ? secondaryRgb : primaryRgb;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${pulse * 0.65 * alphaScale})`;
        ctx.fill();
      }

      // 6. HIGH-SPEED DIGITAL LIGHT STREAKS
      for (let i = 0; i < streaks.length; i++) {
        const st = streaks[i];
        if (!reducedMotion) {
          if (st.horizontal) {
            st.x += st.speed;
            if (st.x - st.len > width) {
              st.x = -st.len;
              st.y = Math.random() * height;
            }
          } else {
            st.y += st.speed;
            if (st.y - st.len > height) {
              st.y = -st.len;
              st.x = Math.random() * width;
            }
          }
        }

        const rgb = st.isBlue ? secondaryRgb : primaryRgb;
        const x2 = st.horizontal ? st.x + st.len : st.x;
        const y2 = st.horizontal ? st.y : st.y + st.len;
        const grad = ctx.createLinearGradient(st.x, st.y, x2, y2);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.75, `rgba(${rgb}, ${st.alpha * alphaScale})`);
        grad.addColorStop(1, `rgba(${rgb}, ${st.alpha * 1.4 * alphaScale})`);

        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="sw-ambient-root pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Atmospheric Sea-Green & Ocean-Blue Aurora Halos */}
      <div className="sw-orb sw-orb-1" />
      <div className="sw-orb sw-orb-2" />
      <div className="sw-orb sw-orb-3" />

      {/* Futuristic Digital Abstract Canvas Engine */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full opacity-95"
      />
    </div>
  );
}
