"use client";
import Link from "next/link";
import { useState } from "react";
import { FlipCard } from "@hacknerd/ui/flip-card";
import {
  Activity,
  Backpack,
  BicepsFlexed,
  Bone,
  Cable,
  Circle,
  Cog,
  Dumbbell,
  Flame,
  Footprints,
  Frame,
  Grip,
  Hand,
  HeartPulse,
  PersonStanding,
  Spline,
  StretchHorizontal,
  StretchVertical,
  Truck,
  Waves,
  Weight,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  back: Bone,
  cardio: Activity,
  chest: HeartPulse,
  "lower arms": Hand,
  "lower legs": Footprints,
  neck: StretchVertical,
  shoulders: StretchHorizontal,
  "upper arms": BicepsFlexed,
  "upper legs": PersonStanding,
  waist: Flame,
  "body weight": PersonStanding,
  dumbbell: Dumbbell,
  cable: Cable,
  barbell: Weight,
  "leverage machine": Cog,
  band: Spline,
  "smith machine": Frame,
  kettlebell: Grip,
  weighted: Backpack,
  "stability ball": Circle,
  "ez barbell": Waves,
  "sled machine": Truck,
};

/** Photo card that flips to its icon + name on hover/focus; the link stays the whole tile. */
export function ExploreCard({
  href,
  label,
  count,
  image,
  icon,
}: {
  href: string;
  label: string;
  count: number;
  image: string;
  icon: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const Icon = ICONS[icon] ?? Dumbbell;
  return (
    <Link
      href={href}
      aria-label={`${label}, ${count}`}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setFlipped(true);
      }}
      onPointerLeave={() => setFlipped(false)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) setFlipped(true);
      }}
      onBlur={() => setFlipped(false)}
      className="block h-full rounded-2xl"
    >
      <FlipCard
        flipped={flipped}
        interactive={false}
        flipOnClick={false}
        draggable={false}
        glare={false}
        shadow={false}
        radius={16}
        width="100%"
        height="100%"
        background="var(--surface)"
        faceClassName="border border-border"
        front={
          <img
            src={image}
            alt=""
            width={800}
            height={600}
            loading="lazy"
            className="size-full object-cover contrast-[1.1] grayscale"
          />
        }
        back={
          <span className="
            flex size-full flex-col items-center justify-center gap-2 px-3
            text-center
          ">
            <Icon aria-hidden="true" className="size-7 text-accent-ink" strokeWidth={1.75} />
            <span className="
              text-sm/tight font-semibold text-balance capitalize
            ">{label}</span>
          </span>
        }
      />
    </Link>
  );
}
