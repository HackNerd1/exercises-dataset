import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getTaxonomy } from "@/i18n/taxonomy";
import { getExercises, getFacets } from "@/lib/exercises/repository.server";
import { localizeInstructions, localizeName } from "@/lib/exercises/localize";
import { pageMetadata } from "@/lib/seo";
import { SiteFooter } from "@/components/layout/site-footer";
import { ArenaCard } from "@/features/home/arena-card";
import { ExploreCard } from "@/features/home/explore-card";
import { HomeReveal } from "@/features/home/home-reveal";

const featuredIds = ["0025", "0043", "0652", "0294", "1160", "2133"];

// Local copies of Pexels-licensed gym photos (see docs/media-credits.md).
const equipmentImages: Record<string, string> = {
  "body weight": "/media/equipment/body-weight.jpg",
  "dumbbell": "/media/equipment/dumbbell.jpg",
  "cable": "/media/equipment/cable.jpg",
  "barbell": "/media/equipment/barbell.jpg",
  "leverage machine": "/media/equipment/leverage-machine.jpg",
  "band": "/media/equipment/band.jpg",
  "smith machine": "/media/equipment/smith-machine.jpg",
  "kettlebell": "/media/equipment/kettlebell.jpg",
  "weighted": "/media/equipment/weighted.jpg",
  "stability ball": "/media/equipment/stability-ball.jpg",
  "ez barbell": "/media/equipment/ez-barbell.jpg",
  "sled machine": "/media/equipment/sled-machine.jpg",
};

// Body-part photos, same licence (see docs/media-credits.md).
const bodyImages: Record<string, string> = {
  back: "/media/body/back.jpg",
  cardio: "/media/body/cardio.jpg",
  chest: "/media/body/chest.jpg",
  "lower arms": "/media/body/lower-arms.jpg",
  "lower legs": "/media/body/lower-legs.jpg",
  neck: "/media/body/neck.jpg",
  shoulders: "/media/body/shoulders.jpg",
  "upper arms": "/media/body/upper-arms.jpg",
  "upper legs": "/media/body/upper-legs.jpg",
  waist: "/media/body/waist.jpg",
};

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations("UI");
  return pageMetadata(locale, "", t("title"), t("subtitle"));
}

const viewAllClass = `
  inline-flex shrink-0 items-center gap-1.5 border-b border-muted-foreground/45 pb-0.5
  font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase transition-colors
  hover:border-accent-ink hover:text-accent-ink
`;

const sectionTitleClass = `
  font-display text-[clamp(36px,5vh,52px)] leading-[0.9] font-semibold tracking-[0.01em]
  uppercase max-sm:text-[38px]
`;

export default async function LocaleHome({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations("UI");
  const labels = getTaxonomy(locale);
  const exercises = await getExercises();
  const facets = await getFacets();
  const path = `/${locale}/exercises`;
  const queryHref = (params: Record<string, string>) => `${path}?${new URLSearchParams(params).toString()}`;

  const bodyCounts = new Map<string, number>();
  const equipmentCounts = new Map<string, number>();
  for (const ex of exercises) {
    bodyCounts.set(ex.category, (bodyCounts.get(ex.category) ?? 0) + 1);
    equipmentCounts.set(ex.equipment, (equipmentCounts.get(ex.equipment) ?? 0) + 1);
  }
  const bodyParts = facets.category
    .filter((key) => bodyImages[key])
    .map((key) => ({ key, label: labels[key] ?? key, n: bodyCounts.get(key) ?? 0, image: bodyImages[key] }))
    .sort((a, b) => b.n - a.n);
  // `assisted` and `sled machine` tie at 15; the home grid carries the sled illustration.
  const equipment = facets.equipment
    .filter((key) => equipmentImages[key])
    .map((key) => ({ key, label: labels[key] ?? key, n: equipmentCounts.get(key) ?? 0, image: equipmentImages[key] }))
    .sort((a, b) => b.n - a.n || Number(b.key === "sled machine") - Number(a.key === "sled machine"))
    .slice(0, 12);
  const featured = featuredIds.flatMap((id) => exercises.find((ex) => ex.id === id) ?? []);

  return (
    <div data-home-screens="">
      <HomeReveal />

      {/* 01 · HERO: eyebrow, headline, description only */}
      <section
        id="top"
        className="
          relative isolate flex min-h-svh flex-col overflow-hidden bg-[#07090d]
          text-[#f2efe9]
          lg:snap-start lg:snap-always
        "
      >
        <img
          src="/media/hero-athlete.jpg"
          alt=""
          width={1335}
          height={2000}
          fetchPriority="high"
          className="
            absolute inset-0 -z-20 size-full object-cover object-[56%_6%]
            brightness-[1.2] contrast-[1.06]
            max-lg:opacity-85
          "
        />
        <div
          aria-hidden="true"
          className="
            absolute inset-0 -z-10
            max-lg:hidden
          "
          style={{
            background:
              "radial-gradient(80% 70% at 50% 48%, rgba(7,9,13,.72) 0%, rgba(7,9,13,.4) 58%, rgba(7,9,13,.12) 100%), linear-gradient(0deg,#07090d 0%,rgba(7,9,13,.78) 14%,transparent 46%), linear-gradient(180deg,rgba(7,9,13,.78) 0%,transparent 28%)",
          }}
        />
        <div
          aria-hidden="true"
          className="
            absolute inset-0 -z-10 hidden
            max-lg:block
          "
          style={{
            background:
              "linear-gradient(180deg,rgba(7,9,13,.72) 0%,rgba(7,9,13,.55) 35%,rgba(7,9,13,.9) 100%)",
          }}
        />
        <div className="
          relative mx-auto flex w-full max-w-[1480px] flex-1 flex-col
          items-center justify-center px-[clamp(18px,3.2vw,48px)] pt-32 pb-56
          text-center
          max-lg:pt-28 max-lg:pb-40
        ">
          <p className="
            mb-5 flex items-center justify-center gap-3 font-mono text-xs
            font-medium tracking-[0.24em] text-[#ff7a3d] uppercase
          ">
            <span
              aria-hidden="true"
              className="
                block h-0.5 w-11 origin-left
                animate-[rule-in_0.9s_cubic-bezier(0.16,1,0.3,1)_0.1s_both]
                bg-[#ff5a1f]
              "
            />
            {t("eyebrow")}
          </p>
          <h1 className="
            font-display text-[clamp(44px,8.75vw,126px)] leading-[0.86]
            font-bold tracking-[0.005em] text-balance uppercase
            max-sm:text-[clamp(46px,13.4vw,84px)]
          ">
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="
                block animate-[line-up_1s_cubic-bezier(0.16,1,0.3,1)_0.15s_both]
              ">{t("title")}</span>
            </span>
          </h1>
          <p className="
            mt-6 max-w-[520px]
            animate-[fade-up_0.9s_cubic-bezier(0.16,1,0.3,1)_0.5s_both]
            text-[17px] leading-[1.6] text-[#f2efe9]/74
            max-sm:text-[15px]
          ">{t("subtitle")}</p>
        </div>
      </section>

      {/* 02 · BODY: body-part photo cards */}
      <section
        id="body"
        className="
          relative flex min-h-svh flex-col overflow-hidden bg-background
          pt-[88px] pb-[26px]
          lg:snap-start lg:snap-always
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0 bg-blueprint
            mask-[linear-gradient(180deg,transparent,#000_18%,#000_82%,transparent)]
          "
        />
        <div className="
          relative z-1 mx-auto flex min-h-0 w-full max-w-[1480px] flex-1
          flex-col px-[clamp(18px,3.2vw,48px)]
        ">
          <div data-enter="" className="
            mb-3.5 flex items-end justify-between gap-4
          ">
            <h2 className={sectionTitleClass}>
              <span aria-hidden="true" className="mr-[0.18em] opacity-40">/</span>
              {t("browseByPart")}
            </h2>
            <Link href={path} className={viewAllClass}>
              {t("viewAll")}
              <ArrowRight aria-hidden="true" className="size-[13px]" />
            </Link>
          </div>
          <ul className="
            grid min-h-0 flex-1 grid-cols-5 grid-rows-2 gap-3
            max-lg:grid-cols-3 max-lg:grid-rows-none
            max-sm:grid-cols-2
          ">
            {bodyParts.map((item, index) => (
              <li
                key={item.key}
                data-enter=""
                className="
                  min-h-0 min-w-0
                  max-lg:aspect-4/3
                "
                style={{ animationDelay: `${index * 42}ms` }}
              >
                <ExploreCard
                  href={queryHref({ category: item.key })}
                  label={item.label}
                  count={item.n}
                  image={item.image}
                  icon={item.key}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 · EQUIPMENT: equipment photo cards */}
      <section
        id="equipment"
        className="
          relative flex min-h-svh flex-col overflow-hidden bg-background
          pt-[88px] pb-[26px]
          lg:snap-start lg:snap-always
        "
      >
        <div className="
          relative z-1 mx-auto flex min-h-0 w-full max-w-[1480px] flex-1
          flex-col px-[clamp(18px,3.2vw,48px)]
        ">
          <div data-enter="" className="
            mb-3.5 flex items-end justify-between gap-4
          ">
            <h2 className={sectionTitleClass}>
              <span aria-hidden="true" className="mr-[0.18em] opacity-40">/</span>
              {t("browseByEquipment")}
            </h2>
            <Link href={path} className={viewAllClass}>
              {t("viewAll")}
              <ArrowRight aria-hidden="true" className="size-[13px]" />
            </Link>
          </div>
          <ul className="
            grid min-h-0 flex-1 grid-cols-4 grid-rows-3 gap-3
            max-lg:grid-cols-3 max-lg:grid-rows-none
            max-sm:grid-cols-2
          ">
            {equipment.map((item, index) => (
              <li
                key={item.key}
                data-enter=""
                className="
                  min-h-0 min-w-0
                  max-lg:aspect-4/3
                "
                style={{ animationDelay: `${index * 42}ms` }}
              >
                <ExploreCard
                  href={queryHref({ equipment: item.key })}
                  label={item.label}
                  count={item.n}
                  image={item.image}
                  icon={item.key}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 04 · FEATURED: six cards fill the screen */}
      <section
        id="featured"
        className="
          relative flex min-h-svh flex-col overflow-hidden bg-background
          pt-[88px] pb-[22px]
          max-lg:pt-[92px]
          lg:snap-start lg:snap-always
        "
      >
        <div className="
          mx-auto flex min-h-0 w-full max-w-[1480px] flex-1 flex-col
          px-[clamp(18px,3.2vw,48px)]
        ">
          <div data-enter="" className="
            mb-3.5 flex items-end justify-between gap-4
          ">
            <h2 className={sectionTitleClass}>
              <span aria-hidden="true" className="mr-[0.18em] opacity-40">/</span>
              {t("featured")}
            </h2>
            <Link href={path} className={viewAllClass}>
              {t("viewAll")}
              <ArrowRight aria-hidden="true" className="size-[13px]" />
            </Link>
          </div>
          <div className="
            grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-3.5
            max-lg:grid-cols-2 max-lg:grid-rows-none
            max-sm:grid-cols-1
          ">
            {featured.map((ex, index) => {
              const localized = localizeName(ex, locale);
              const instructions = localizeInstructions(ex, locale);
              return (
                <ArenaCard
                  key={ex.id}
                  index={index}
                  code={ex.id}
                  name={localized.name}
                  nameLang={localized.locale}
                  category={labels[ex.category] ?? ex.category}
                  equipment={labels[ex.equipment] ?? ex.equipment}
                  image={`/${ex.image}`}
                  gif={`/${ex.gif_url}`}
                  steps={instructions.steps}
                  stepsLang={instructions.locale}
                  stepsTitle={t("instructions")}
                  href={`${path}/${ex.id}`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* 05 · CLOSING: call to action + footer as the last screen */}
      <section
        id="closing"
        className="
          relative isolate flex min-h-svh flex-col overflow-hidden bg-[#07090d]
          text-[#f2efe9]
          lg:snap-start lg:snap-always
        "
      >
        <img
          src="/media/resting-weights.jpg"
          alt=""
          width={1600}
          height={2400}
          loading="lazy"
          className="
            absolute inset-0 -z-20 size-full object-cover object-[50%_38%]
            opacity-55 contrast-[1.1] grayscale
          "
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,9,13,.78) 0%, rgba(7,9,13,.5) 36%, rgba(7,9,13,.86) 74%, #07090d 100%)",
          }}
        />
        <div
          data-enter=""
          className="
            relative mx-auto flex w-full max-w-[1480px] flex-1 flex-col
            items-start justify-center gap-7 px-[clamp(18px,3.2vw,48px)] pt-32
            pb-14
            max-sm:gap-6 max-sm:pt-28
          "
        >
          <h2 className="
            max-w-[1150px] font-display text-[clamp(42px,7.2vw,104px)]
            leading-[0.88] font-semibold tracking-[0.005em] text-balance
            uppercase
          ">{t("ctaTitle")}</h2>
          <Link
            href={path}
            className="
              inline-flex h-12 shrink-0 items-center gap-2 rounded-[10px]
              bg-[#ff5a1f] px-6 text-sm font-bold text-[#140c07]
              transition-[background,transform]
              hover:bg-[#ff7a3d]
              active:translate-y-px
            "
          >
            {t("exploreLibrary")}
            <ArrowRight aria-hidden="true" className="size-[17px]" strokeWidth={2} />
          </Link>
        </div>
        <SiteFooter locale={locale} tone="dark" />
      </section>
    </div>
  );
}
