"use client";

import { useEffect, useRef } from "react";

interface SignalDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

/**
 * Flowing multi-layered kinetic "Softwave" signal ribbons + subtle engineering nodes
 * that bend gracefully toward the pointer and adapt to Dark/Light themes.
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
    const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, active: false };

    const initDots = () => {
      const count = Math.min(34, Math.max(16, Math.floor(width / 46)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.24,
        r: Math.random() * 1.6 + 0.9,
        phase: Math.random() * Math.PI * 2,
      }));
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
      initDots();
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointer.targetX = (e.clientX - rect.left) / Math.max(1, rect.width);
        pointer.targetY = (e.clientY - rect.top) / Math.max(1, rect.height);
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let t = 0;

    const waves = [
      { yRatio: 0.34, amp: 34, freq: 0.0042, speed: 0.014, width: 1.5, alphaDark: 0.24, alphaLight: 0.22 },
      { yRatio: 0.44, amp: 46, freq: 0.0031, speed: -0.011, width: 1.2, alphaDark: 0.17, alphaLight: 0.16 },
      { yRatio: 0.56, amp: 30, freq: 0.0052, speed: 0.018, width: 1.1, alphaDark: 0.14, alphaLight: 0.13 },
      { yRatio: 0.68, amp: 42, freq: 0.0026, speed: -0.009, width: 1.0, alphaDark: 0.1, alphaLight: 0.1 },
    ];

    const render = () => {
      t += 1;
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const isLight = document.documentElement.classList.contains("light");
      const primaryRgb = isLight ? "13, 148, 136" : "24, 224, 192";
      const secondaryRgb = isLight ? "14, 116, 144" : "56, 189, 248";

      // 1. Draw flowing layered "Softwave" sine ribbons
      for (let w = 0; w < waves.length; w++) {
        const wave = waves[w];
        const baseY = height * wave.yRatio + (pointer.y - 0.5) * (24 + w * 8);
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        const alpha = isLight ? wave.alphaLight : wave.alphaDark;
        grad.addColorStop(0, `rgba(${primaryRgb}, 0)`);
        grad.addColorStop(0.25, `rgba(${primaryRgb}, ${alpha})`);
        grad.addColorStop(0.6, `rgba(${secondaryRgb}, ${alpha * 0.85})`);
        grad.addColorStop(0.85, `rgba(${primaryRgb}, ${alpha})`);
        grad.addColorStop(1, `rgba(${primaryRgb}, 0)`);

        ctx.beginPath();
        const step = 18;
        for (let x = 0; x <= width + step; x += step) {
          const normX = x / Math.max(1, width);
          const mouseInfluence = pointer.active
            ? Math.exp(-Math.pow((normX - pointer.x) * 3.8, 2)) * ((pointer.y - 0.5) * 42)
            : 0;
          const y =
            baseY +
            Math.sin(x * wave.freq + t * wave.speed + w * 1.4) * wave.amp +
            Math.cos(x * wave.freq * 0.55 - t * wave.speed * 0.7) * (wave.amp * 0.35) +
            mouseInfluence;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = wave.width;
        ctx.stroke();
      }

      // 2. Subtle floating digital signal nodes
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        if (!reducedMotion) {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < -8) d.x = width + 8;
          if (d.x > width + 8) d.x = -8;
          if (d.y < -8) d.y = height + 8;
          if (d.y > height + 8) d.y = -8;
        }
        const glow = 0.3 + 0.35 * Math.sin(t * 0.03 + d.phase);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${primaryRgb}, ${isLight ? glow * 0.55 : glow * 0.65})`;
        ctx.fill();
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
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 opacity-90"
    />
  );
}
