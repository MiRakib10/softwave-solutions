"use client";

import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const [cursorLabel, setCursorLabel] = useState<string>("");
  const [cursorMode, setCursorMode] = useState<"default" | "pointer" | "label" | "text">("default");
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || reduced) return;

    document.documentElement.classList.add("has-custom-cursor");

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let auraX = -100;
    let auraY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("input, textarea, select")) {
        setCursorMode("text");
        setCursorLabel("");
        return;
      }

      const labeled = target.closest<HTMLElement>("[data-cursor]");
      if (labeled?.dataset.cursor) {
        setCursorMode("label");
        setCursorLabel(labeled.dataset.cursor);
        return;
      }

      if (target.closest("a, button, [role='button'], .cursor-pointer")) {
        setCursorMode("pointer");
        setCursorLabel("");
        return;
      }

      setCursorMode("default");
      setCursorLabel("");
    };

    const onDown = (e: MouseEvent) => {
      setPressed(true);
      const ripple = document.createElement("div");
      ripple.className = "cursor-ripple";
      ripple.style.left = `${e.clientX}px`;
      ripple.style.top = `${e.clientY}px`;
      document.body.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 580);
    };

    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      auraX += (mouseX - auraX) * 0.08;
      auraY += (mouseY - auraY) * 0.08;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${auraX}px, ${auraY}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const ringSizeClass =
    cursorMode === "label"
      ? "h-[68px] w-[68px] bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)] shadow-[0_0_32px_rgba(24,224,192,0.45)]"
      : cursorMode === "pointer"
        ? "h-12 w-12 border-[var(--accent)] bg-[var(--accent)]/12"
        : cursorMode === "text"
          ? "h-7 w-1.5 rounded-full border-[var(--accent)] bg-[var(--accent)]/40"
          : "h-9 w-9 border-[var(--cursor-ring)] bg-transparent";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[9995] hidden transition-opacity duration-300 md:block ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Ambient soft aura glow */}
      <div
        ref={auraRef}
        className="fixed top-0 left-0 h-44 w-44 rounded-full blur-2xl transition-colors duration-1000"
        style={{
          background: "radial-gradient(circle, var(--cursor-glow) 0%, transparent 70%)",
        }}
      />

      {/* Spring-lagged outer ring / pill label */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-300 ease-out ${ringSizeClass} ${
          pressed ? "scale-75" : "scale-100"
        }`}
      >
        {cursorMode === "label" && cursorLabel && (
          <span className="font-mono text-[10px] font-bold tracking-widest uppercase">
            {cursorLabel}
          </span>
        )}
      </div>

      {/* Crisp zero-lag inner dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 rounded-full transition-[width,height,opacity,background-color] duration-200 ${
          cursorMode === "label" || cursorMode === "text"
            ? "h-0 w-0 opacity-0"
            : pressed
              ? "h-3 w-3 opacity-100"
              : "h-2 w-2 opacity-100"
        }`}
        style={{ backgroundColor: "var(--cursor-core)" }}
      />
    </div>
  );
}
