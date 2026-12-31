"use client";

import { useEffect, useRef } from "react";

interface SignalDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  isBlue: boolean;
}

interface WavePacket {
  waveIndex: number;
  progress: number;
  speed: number;
  size: number;
  isBlue: boolean;
}

interface SonarRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  isBlue: boolean;
}

/**
 * Flowing multi-layered kinetic "Softwave" signal ribbons + neural constellation nodes
 * + traveling wave packets + subtle sonar ripples that react to the pointer and adapt
 * cleanly to both Dark and Light themes.
 */
export function SoftwaveWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dots: SignalDot[] = [];
    let packets: WavePacket[] = [];
    let rings: SonarRing[] = [];
    const pointer = {
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5,
      px: 0,
      py: 0,
      active: false,
    };

    const waves = [
      { yRatio: 0.3, amp: 34, freq: 0.0042, speed: 0.014, width: 1.6, alphaDark: 0.26, alphaLight: 0.24 },
      { yRatio: 0.43, amp: 46, freq: 0.0031, speed: -0.011, width: 1.3, alphaDark: 0.19, alphaLight: 0.18 },
      { yRatio: 0.57, amp: 30, freq: 0.0052, speed: 0.018, width: 1.15, alphaDark: 0.16, alphaLight: 0.15 },
      { yRatio: 0.71, amp: 42, freq: 0.0026, speed: -0.009, width: 1.05, alphaDark: 0.12, alphaLight: 0.12 },
    ];

    const initEntities = () => {
      const count = Math.min(44, Math.max(20, Math.floor(width / 34)));
      dots = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.7 + 1.0,
        phase: Math.random() * Math.PI * 2,
        isBlue: idx % 3 === 0,
      }));

      packets = Array.from({ length: 8 }, (_, idx) => ({
        waveIndex: idx % waves.length,
        progress: Math.random(),
        speed: 0.0014 + Math.random() * 0.0016,
        size: 2.2 + Math.random() * 1.4,
        isBlue: idx % 2 === 1,
      }));

      rings = [];
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initEntities();
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointer.px = e.clientX - rect.left;
        pointer.py = e.clientY - rect.top;
        pointer.targetX = pointer.px / Math.max(1, rect.width);
        pointer.targetY = pointer.py / Math.max(1, rect.height);
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onClick = (e: MouseEvent) => {
      if (reducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        rings.push({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          radius: 8,
          maxRadius: 150,
          alpha: 0.42,
          isBlue: rings.length % 2 === 1,
        });
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("click", onClick, { passive: true });

    let t = 0;

    const getWaveY = (waveIdx: number, x: number) => {
      const wave = waves[waveIdx];
      const baseY = height * wave.yRatio + (pointer.y - 0.5) * (24 + waveIdx * 8);
      const normX = x / Math.max(1, width);
      const mouseInfluence = pointer.active
        ? Math.exp(-Math.pow((normX - pointer.x) * 3.8, 2)) * ((pointer.y - 0.5) * 42)
        : 0;
      return (
        baseY +
        Math.sin(x * wave.freq + t * wave.speed + waveIdx * 1.4) * wave.amp +
        Math.cos(x * wave.freq * 0.55 - t * wave.speed * 0.7) * (wave.amp * 0.35) +
        mouseInfluence
      );
    };

    const render = () => {
      t += 1;
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const isLight = document.documentElement.classList.contains("light");
      const primaryRgb = isLight ? "10, 138, 125" : "24, 224, 192";
      const secondaryRgb = isLight ? "2, 132, 199" : "34, 184, 246";

      // 1. Existing flowing layered "Softwave" sine ribbons
      for (let w = 0; w < waves.length; w++) {
        const wave = waves[w];
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        const alpha = isLight ? wave.alphaLight : wave.alphaDark;
        grad.addColorStop(0, `rgba(${primaryRgb}, 0)`);
        grad.addColorStop(0.22, `rgba(${primaryRgb}, ${alpha})`);
        grad.addColorStop(0.55, `rgba(${secondaryRgb}, ${alpha * 0.9})`);
        grad.addColorStop(0.84, `rgba(${primaryRgb}, ${alpha})`);
        grad.addColorStop(1, `rgba(${primaryRgb}, 0)`);

        ctx.beginPath();
        const step = 18;
        for (let x = 0; x <= width + step; x += step) {
          const y = getWaveY(w, x);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = wave.width;
        ctx.stroke();
      }

      // 2. Traveling luminous energy packets gliding along the wave ribbons
      for (let p = 0; p < packets.length; p++) {
        const pkt = packets[p];
        if (!reducedMotion) {
          pkt.progress += pkt.speed;
          if (pkt.progress > 1.06) {
            pkt.progress = -0.06;
            pkt.waveIndex = (pkt.waveIndex + 1) % waves.length;
          }
        }
        const px = pkt.progress * width;
        const py = getWaveY(pkt.waveIndex, px);
        const rgb = pkt.isBlue ? secondaryRgb : primaryRgb;

        // Soft glowing aura around packet
        const halo = ctx.createRadialGradient(px, py, 0, px, py, pkt.size * 7);
        halo.addColorStop(0, `rgba(${rgb}, ${isLight ? 0.55 : 0.7})`);
        halo.addColorStop(0.4, `rgba(${rgb}, ${isLight ? 0.18 : 0.24})`);
        halo.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.beginPath();
        ctx.arc(px, py, pkt.size * 7, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        // Crisp glowing core
        ctx.beginPath();
        ctx.arc(px, py, pkt.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${isLight ? 0.85 : 0.95})`;
        ctx.fill();
      }

      // 3. Neural constellation connections between nearby floating signal nodes
      const linkDist = width < 768 ? 105 : 140;
      const linkDistSq = linkDist * linkDist;

      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < -10) a.x = width + 10;
          if (a.x > width + 10) a.x = -10;
          if (a.y < -10) a.y = height + 10;
          if (a.y > height + 10) a.y = -10;
        }

        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < linkDistSq) {
            const strength = 1 - Math.sqrt(dSq) / linkDist;
            const rgb = a.isBlue || b.isBlue ? secondaryRgb : primaryRgb;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${rgb}, ${strength * (isLight ? 0.14 : 0.16)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Interactive pointer-to-node magnetic tether
        if (pointer.active) {
          const dx = a.x - pointer.px;
          const dy = a.y - pointer.py;
          const dSq = dx * dx + dy * dy;
          const pointerRange = 165;
          if (dSq < pointerRange * pointerRange) {
            const strength = 1 - Math.sqrt(dSq) / pointerRange;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.px, pointer.py);
            ctx.strokeStyle = `rgba(${primaryRgb}, ${strength * (isLight ? 0.22 : 0.26)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      // 4. Subtle floating digital signal nodes
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const glow = 0.34 + 0.38 * Math.sin(t * 0.032 + d.phase);
        const rgb = d.isBlue ? secondaryRgb : primaryRgb;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${isLight ? glow * 0.62 : glow * 0.72})`;
        ctx.fill();
      }

      // 5. Periodic gentle ambient sonar pulse + click ripples
      if (!reducedMotion && t % 170 === 0 && dots.length > 0 && rings.length < 4) {
        const seed = dots[Math.floor(Math.random() * dots.length)];
        rings.push({
          x: seed.x,
          y: seed.y,
          radius: 4,
          maxRadius: 95 + Math.random() * 55,
          alpha: isLight ? 0.24 : 0.28,
          isBlue: seed.isBlue,
        });
      }

      for (let r = rings.length - 1; r >= 0; r--) {
        const ring = rings[r];
        ring.radius += 1.05;
        const progress = ring.radius / ring.maxRadius;
        const currentAlpha = ring.alpha * (1 - progress);
        if (progress >= 1 || currentAlpha <= 0.005) {
          rings.splice(r, 1);
          continue;
        }
        const rgb = ring.isBlue ? secondaryRgb : primaryRgb;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb}, ${currentAlpha})`;
        ctx.lineWidth = 1.1;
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
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-95"
    />
  );
}
