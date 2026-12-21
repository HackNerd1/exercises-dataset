"use client";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@hacknerd/ui/cn";
import type { Locale } from "@/i18n/config";

/**
 * Home featured card (ARENA): the line-art still plays its GIF and slides the
 * steps over the media on hover/focus; below sm it stays a plain link.
 */
export function ArenaCard({
  code,
  name,
  nameLang,
  category,
  equipment,
  image,
  gif,
  steps,
  stepsLang,
  stepsTitle,
  href,
  index,
}: {
  code: string;
  name: string;
  nameLang: Locale;
  category: string;
  equipment: string;
  image: string;
  gif: string;
  steps: string[];
  stepsLang: Locale;
  stepsTitle: string;
  href: string;
  index: number;
}) {
  const [shown, setShown] = useState(false);
  const [requested, setRequested] = useState(false);
  const [gifReady, setGifReady] = useState(false);
  const playing = shown && gifReady;
  const mediaClass = `
    media-invert pointer-events-none absolute inset-0 size-full object-contain p-2 px-3
    transition-[opacity,transform] duration-200 ease-out
    group-hover:scale-[1.03] group-focus-visible:scale-[1.03]
  `;
  return (
    <Link
      href={href}
      data-enter
      style={{ animationDelay: `${index * 42}ms` }}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        setShown(true);
        setRequested(true);
      }}
      onPointerLeave={() => setShown(false)}
      onFocus={(event) => {
        if (!event.currentTarget.matches(":focus-visible")) return;
        setShown(true);
        setRequested(true);
      }}
      onBlur={() => setShown(false)}
      className="
        group relative flex min-h-0 flex-col overflow-hidden rounded-[14px]
        border border-border bg-surface
        transition-[border-color,transform,box-shadow] duration-250
        hover:-translate-y-0.5 hover:border-chart-1/70
        hover:shadow-[0_22px_50px_-28px_rgba(0,0,0,.6)]
        focus-visible:-translate-y-0.5 focus-visible:border-chart-1/70
        focus-visible:shadow-[0_22px_50px_-28px_rgba(0,0,0,.6)]
      "
    >
      <div className="
        relative flex min-h-0 flex-1 items-center justify-center overflow-hidden
        border-b border-border bg-background
        max-lg:aspect-16/10 max-lg:flex-none
      ">
        <img
          src={image}
          alt=""
          width={180}
          height={180}
          className={cn(mediaClass, playing ? "opacity-0" : "opacity-100")}
        />
        {requested ? (
          <img
            src={gif}
            alt=""
            width={180}
            height={180}
            onLoad={() => setGifReady(true)}
            className={cn(mediaClass, playing ? "opacity-100" : "opacity-0")}
          />
        ) : null}
        <div aria-hidden="true" className="
          pointer-events-none absolute inset-0 media-glow
        " />
        <span className="
          absolute top-2.5 left-3 z-3 font-mono text-xs leading-none font-medium
          tracking-[0.04em] text-accent-ink
        ">#{code}</span>
        <span className="
          absolute top-2.5 right-3 z-3 rounded-md bg-surface/72 px-[7px] py-1
          font-mono text-xs leading-none tracking-widest text-muted-foreground
          uppercase backdrop-blur-[6px]
        ">{category}</span>
        <div className="
          absolute inset-x-0 bottom-0 z-4 max-h-[86%] translate-y-[102%]
          overflow-auto border-t-2 border-chart-1 bg-background/95 px-4 pt-2.5
          pb-3 text-sm leading-[1.4] text-foreground backdrop-blur-sm
          transition-transform duration-340 ease-[cubic-bezier(.22,1,.36,1)]
          group-hover:translate-y-0
          group-focus-visible:translate-y-0
          max-sm:hidden
        ">
          <span className="
            mb-1.5 block font-mono text-xs tracking-widest text-accent-ink
            uppercase
          ">{stepsTitle}</span>
          <ol lang={stepsLang} className="
            grid list-decimal grid-cols-2 gap-x-3.5 gap-y-0.5 pl-4
          ">
            {steps.map((step, stepIndex) => (
              <li key={stepIndex} className="min-w-0">{step}</li>
            ))}
          </ol>
        </div>
      </div>
      <div className="
        z-2 flex items-baseline justify-between gap-2.5 bg-surface px-3.5
        pt-[9px] pb-2.5
      ">
        <span lang={nameLang} className="
          text-[15px]/[1.25] font-semibold capitalize
        ">{name}</span>
        <span className="
          font-mono text-xs tracking-[0.06em] whitespace-nowrap
          text-muted-foreground uppercase
        ">{equipment}</span>
      </div>
    </Link>
  );
}
