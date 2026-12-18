"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { cn } from "@hacknerd/ui/cn";
import type { Locale } from "@/i18n/config";
import { DetailDialog } from "@/features/exercises/detail-dialog";

export function ExerciseCard({
  name,
  nameLang,
  equipment,
  image,
  gif,
  steps,
  stepsLang,
  href,
  children,
}: {
  name: string;
  nameLang: Locale;
  equipment: string;
  image: string;
  gif: string;
  steps: string[];
  stepsLang: Locale;
  href: string;
  children: ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [gifReady, setGifReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const detailsRef = useRef<HTMLDivElement>(null);
  const open = hovered || focused;
  const expanded = open && steps.length > 0;

  // Grid-row transitions do not interpolate on an auto-height card, so the
  // steps' height is driven here.
  useEffect(() => {
    const element = detailsRef.current;
    if (!element) return;
    const from = element.getBoundingClientRect().height;
    element.style.height = "auto";
    const to = expanded ? element.scrollHeight : 0;
    element.style.height = `${from}px`;
    element.getAnimations().forEach((animation) => animation.cancel());
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.style.height = `${to}px`;
      return;
    }
    element.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: expanded ? 420 : 280,
      easing: "cubic-bezier(0.4, 0, 0.2, 1)",
      fill: "forwards",
    });
  }, [expanded, loaded, stepsLang]);

  const reveal = () => {
    setLoaded(true);
    setHovered(true);
  };
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    setLoaded(true);
    if (event.currentTarget.matches(":focus-visible")) setFocused(true);
  };

  return (
    <article
      data-testid="exercise-card"
      className={cn(
        `
          relative min-w-0 overflow-hidden rounded-card border border-border
          bg-surface transition-[box-shadow,transform] duration-300 ease-out
        `,
        open ? "translate-y-1.5 shadow-(--shadow-card-hover)" : `
          shadow-(--shadow-card)
        `,
      )}
    >
      <span className="
        relative block aspect-square overflow-hidden border-b border-border
        bg-surface
      ">
        {open && gifReady ? null : (
          <img
            className="absolute inset-0 size-full object-cover"
            src={image}
            alt=""
            width={180}
            height={180}
            loading="lazy"
          />
        )}
        {open ? (
          <img
            className={cn(
              `
                absolute inset-0 size-full object-cover transition-opacity
                duration-200
              `,
              gifReady ? "opacity-100" : "opacity-0",
            )}
            src={gif}
            alt=""
            onLoad={() => setGifReady(true)}
          />
        ) : null}
      </span>
      <span
        className={cn(
          `
            block overflow-hidden transition-[max-height,padding,opacity]
            duration-300 ease-out
          `,
          expanded ? "max-h-0 px-3 py-0 opacity-0" : `
            max-h-28 px-3 pt-2.5 pb-3 opacity-100
          `,
        )}
      >
        <h3 lang={nameLang} className="
          line-clamp-2 text-sm/tight font-semibold capitalize
        ">
          {name}
        </h3>
        <span className="mt-1 block truncate text-xs text-muted-foreground">{equipment}</span>
      </span>
      <div ref={detailsRef} className="h-0 overflow-hidden bg-raised">
        <div className="px-3 pt-2.5 pb-3">
          {loaded ? (
            <ol lang={stepsLang} className="
              grid gap-1 text-xs/snug [counter-reset:step]
            ">
              {steps.map((step, index) => (
                <li
                  key={index}
                  className="
                    grid grid-cols-[14px_minmax(0,1fr)] gap-1.5
                    [counter-increment:step]
                    before:pt-px before:font-mono before:text-[9px]
                    before:text-accent-ink
                    before:content-[counter(step,decimal-leading-zero)]
                  "
                >
                  {step}
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
      <Link
        href={href}
        aria-label={name}
        className="
          absolute inset-0 z-10 rounded-card
          md:hidden
        "
        onMouseEnter={reveal}
        onMouseLeave={() => setHovered(false)}
        onFocus={onFocus}
        onBlur={() => setFocused(false)}
      />
      <button
        type="button"
        aria-label={name}
        className="
          absolute inset-0 z-10 hidden cursor-pointer rounded-card
          md:block
        "
        onClick={() => setDialogOpen(true)}
        onMouseEnter={reveal}
        onMouseLeave={() => setHovered(false)}
        onFocus={onFocus}
        onBlur={() => setFocused(false)}
      />
      <DetailDialog name={name} open={dialogOpen} onOpenChange={setDialogOpen}>
        {children}
      </DetailDialog>
    </article>
  );
}
