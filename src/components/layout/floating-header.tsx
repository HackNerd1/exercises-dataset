"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { HeaderNav } from "@/components/layout/header-nav";
import { Preferences } from "@/components/layout/preferences";

/**
 * Floating glass capsule shown at the top of every page. It stays visible at
 * the top, hides on downward input and returns on upward input; the wheel,
 * touch and key listeners decide directly so scroll-snap near a screen edge
 * cannot swallow a short upward scroll.
 */
export function FloatingHeader({ locale }: { locale: string }) {
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    headerRef.current?.removeAttribute("data-hidden");
  }, [pathname]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const onHome = pathname === `/${locale}`;
    const syncTone = () => {
      if (onHome && window.scrollY < window.innerHeight - 72) header.setAttribute("data-tone", "dark");
      else header.removeAttribute("data-tone");
    };
    syncTone();
    let lastY = window.scrollY;
    let queued = false;
    let inputAt = 0;
    const show = () => header.removeAttribute("data-hidden");
    const hide = () => {
      if (window.scrollY > 140) header.setAttribute("data-hidden", "");
    };
    const update = () => {
      queued = false;
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      lastY = y;
      if (y <= 16) {
        show();
        return;
      }
      if (performance.now() - inputAt < 700) return;
      if (dy > 6) hide();
      else if (dy < -6) show();
    };
    const onScroll = () => {
      syncTone();
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 2) return;
      inputAt = performance.now();
      if (event.deltaY < 0) show();
      else hide();
    };
    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0].clientY;
    };
    const onTouchMove = (event: TouchEvent) => {
      const dy = event.touches[0].clientY - touchY;
      touchY = event.touches[0].clientY;
      if (Math.abs(dy) < 1.5) return;
      inputAt = performance.now();
      if (dy > 0) show();
      else hide();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (["ArrowUp", "PageUp", "Home"].includes(event.key)) {
        inputAt = performance.now();
        show();
      } else if (["ArrowDown", "PageDown", "End"].includes(event.key)) {
        inputAt = performance.now();
        hide();
      }
    };
    const onFocus = () => show();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", syncTone);
    header.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", syncTone);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      header.removeEventListener("focusin", onFocus);
    };
  }, [pathname, locale]);

  return (
    <header
      ref={headerRef}
      className="
        fixed inset-x-0 top-0 z-50 transition-[transform,opacity] duration-380
        ease-[cubic-bezier(.22,1,.36,1)]
        data-hidden:pointer-events-none data-hidden:-translate-y-full
        data-hidden:opacity-0
      "
    >
      <div className="
        border-b border-foreground/10 bg-surface/58
        shadow-[0_10px_30px_-18px_rgba(0,0,0,.45)] backdrop-blur-[20px]
        backdrop-saturate-[1.7]
      ">
        <div className="
          mx-auto flex h-16 w-full max-w-[1480px] items-center justify-between
          gap-3 px-[clamp(18px,3.2vw,48px)]
          max-sm:h-14
        ">
          <HeaderNav locale={locale} />
          <Preferences />
        </div>
      </div>
    </header>
  );
}
