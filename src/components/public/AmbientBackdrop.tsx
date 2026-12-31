"use client";

/**
 * Site-wide GPU-composited ambient background animation layer.
 * Layers drifting sea-green & ocean-blue aurora orbs, a gentle drifting
 * architectural grid, and vertical fiber-optic data streaks behind every
 * public section while remaining crisp in both Dark and Light themes.
 */
export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="sw-ambient-root pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Slow Drifting Sea-Green & Ocean-Blue Aurora Orbs */}
      <div className="sw-orb sw-orb-1" />
      <div className="sw-orb sw-orb-2" />
      <div className="sw-orb sw-orb-3" />

      {/* 2. Subtle Animated Drifting Engineering Grid */}
      <div className="sw-ambient-grid" />

      {/* 3. Staggered Fiber-Optic Signal Streaks */}
      <span className="sw-beam sw-beam-1" />
      <span className="sw-beam sw-beam-2" />
      <span className="sw-beam sw-beam-3" />
      <span className="sw-beam sw-beam-4" />
      <span className="sw-beam sw-beam-5" />
    </div>
  );
}
