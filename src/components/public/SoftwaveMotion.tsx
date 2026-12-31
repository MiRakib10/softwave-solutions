"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function SoftwaveMotion() {
  const pathname = usePathname();
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealElement = (el: HTMLElement) => {
      const delay = el.dataset.swDelay;
      if (delay) {
        el.style.setProperty("--sw-delay", `${delay}ms`);
      }
      el.classList.add("sw-visible");
    };

    if (reduced) {
      document
        .querySelectorAll<HTMLElement>("[data-sw-reveal]")
        .forEach((el) => revealElement(el));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target as HTMLElement);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    const registerElements = (root: ParentNode = document) => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-sw-reveal]"));
      nodes.forEach((el) => {
        if (el.classList.contains("sw-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.94) {
          requestAnimationFrame(() => revealElement(el));
        } else {
          observer.observe(el);
        }
      });
    };

    registerElements(document);

    const mutationObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.hasAttribute("data-sw-reveal")) {
            requestAnimationFrame(() => revealElement(node));
          }
          registerElements(node);
        });
      }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    const onPointerMove = (e: MouseEvent) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(".sw-spotlight");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    };

    const onScroll = () => {
      if (!progressRef.current) return;
      const doc = document.documentElement;
      const scrollMax = doc.scrollHeight - window.innerHeight;
      const ratio = scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;
      progressRef.current.style.transform = `scaleX(${ratio})`;
    };

    document.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      document.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[2px] bg-transparent"
    >
      <div
        ref={progressRef}
        className="h-full origin-left scale-x-0 bg-[#18E0C0] shadow-[0_0_12px_rgba(24, 224, 192,0.85)] transition-transform duration-150 ease-out"
      />
    </div>
  );
}
