import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { isLocale, locales } from "@/i18n/config";
import { getTaxonomy } from "@/i18n/taxonomy";
import { getExercises, getFacets } from "@/lib/exercises/repository.server";
import { localizeInstructions, localizeName } from "@/lib/exercises/localize";
import { pageMetadata } from "@/lib/seo";
import { ExerciseCard } from "@/features/exercises/exercise-card";
import { ExerciseDetail } from "@/features/exercises/detail";

const featuredIds = ["0025", "0043", "0652", "0294", "1160", "2133"];

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations("UI");
  return pageMetadata(locale, "", t("title"), t("subtitle"));
}

export default async function LocaleHome({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations("UI");
  const labels = getTaxonomy(locale);
  const exercises = await getExercises();
  const facets = await getFacets();
  const path = `/${locale}/exercises`;
  const queryHref = (params: Record<string, string>) => `${path}?${new URLSearchParams(params).toString()}`;

  const countBy = (key: "category" | "equipment") => {
    const counts = new Map<string, number>();
    for (const ex of exercises) counts.set(ex[key], (counts.get(ex[key]) ?? 0) + 1);
    return counts;
  };
  const categoryCounts = countBy("category");
  const equipmentCounts = countBy("equipment");
  const categories = [...facets.category].sort((a, b) => (categoryCounts.get(b) ?? 0) - (categoryCounts.get(a) ?? 0));
  const equipment = [...facets.equipment].sort((a, b) => (equipmentCounts.get(b) ?? 0) - (equipmentCounts.get(a) ?? 0));
  const featured = featuredIds.flatMap((id) => exercises.find((ex) => ex.id === id) ?? []);

  const stats = [
    { value: exercises.length.toLocaleString("en-US"), label: t("totalExercises") },
    { value: facets.category.length, label: t("categories") },
    { value: facets.equipment.length, label: t("equipment") },
    { value: locales.length, label: t("languages") },
  ];

  return (
    <div className="
      -mt-6
      sm:-mt-8
    ">
      <section className="
        relative isolate overflow-hidden rounded-card border border-border
        bg-[#0a0d12] text-[#f2efe9]
      ">
        <img
          src="/media/hero-athlete.jpg"
          alt=""
          width={1335}
          height={2000}
          fetchPriority="high"
          className="
            absolute inset-0 size-full object-cover object-[center_12%]
            opacity-75
            sm:left-auto sm:w-[62%]
            lg:opacity-90
          "
        />
        <div className="
          absolute inset-0 bg-linear-to-r from-[#0a0d12] via-[#0a0d12]/85
          to-transparent
          sm:via-[#0a0d12]/55
        " />
        <div className="
          absolute inset-0 bg-linear-to-t from-[#0a0d12] via-transparent
          to-transparent
        " />
        <div className="
          relative grid grid-cols-1 gap-10 px-6 pt-12 pb-10
          sm:px-10 sm:pt-16 sm:pb-12
          lg:grid-cols-[1.05fr_0.95fr] lg:px-14 lg:pt-20 lg:pb-16
        ">
          <div className="max-w-2xl min-w-0">
            <p className="
              flex animate-rise items-center gap-3 font-mono text-[11px]
              font-medium tracking-[0.22em] text-[#ff7a3d] uppercase
            ">
              <span aria-hidden="true" className="h-px w-8 bg-[#ff5a1f]" />
              {t("eyebrow")}
            </p>
            <h1 className="
              mt-5 animate-rise font-display text-6xl/snug font-bold
              tracking-wide text-balance uppercase
              sm:text-7xl
              lg:text-8xl
            ">
              {t("title")}
            </h1>
            <p className="
              mt-5 max-w-lg animate-rise text-base/7 text-white/70
              sm:text-lg/8
            ">
              {t("subtitle")}
            </p>
            <form
              role="search"
              action={path}
              method="get"
              className="
                mt-8 flex max-w-xl animate-rise items-center gap-2 rounded-card
                border border-white/15 bg-white/6 p-1.5 backdrop-blur-sm
                focus-within:border-[#ff7a3d]/70
              ">
              <label htmlFor="home-search" className="sr-only">{t("search")}</label>
              <Search aria-hidden="true" className="
                ml-2.5 size-4 shrink-0 text-white/50
              " />
              <input
                id="home-search"
                name="q"
                type="search"
                maxLength={100}
                placeholder={t("searchPlaceholder")}
                className="
                  h-10 min-w-0 flex-1 bg-transparent px-1 text-sm text-white
                  outline-none
                  placeholder:text-white/45
                "
              />
              <button
                type="submit"
                className="
                  inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5
                  rounded-control bg-[#ff5a1f] px-4 text-sm font-semibold
                  text-[#140c07] transition-colors
                  hover:bg-[#ff7a3d]
                "
              >
                {t("search")}
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </form>
            <div className="mt-5 flex animate-rise flex-wrap gap-2">
              {categories.slice(0, 5).map((value) => (
                <Link
                  key={value}
                  href={queryHref({ category: value })}
                  className="
                    inline-flex h-8 items-center rounded-full border
                    border-white/15 bg-white/4 px-3.5 text-xs text-white/75
                    transition-colors
                    hover:border-[#ff7a3d]/60 hover:text-white
                  "
                >
                  {labels[value] ?? value}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <dl className="
          relative grid grid-cols-2 border-t border-white/10 bg-black/25
          backdrop-blur-md
          sm:grid-cols-4
        ">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="
                flex items-baseline gap-2.5 border-white/10 px-5 py-4
                sm:px-8 sm:py-5
                sm:not-last:border-r
              "
            >
              <dt className="
                order-2 font-mono text-[10px] tracking-[0.14em] text-white/60
                uppercase
              ">
                {stat.label}
              </dt>
              <dd className="
                order-1 font-display text-3xl/snug font-semibold text-[#ff7a3d]
                sm:text-4xl/snug
              ">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="
        mt-14
        sm:mt-16
      ">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-medium text-accent-ink">01</span>
            <span className="
              font-display text-3xl/snug font-semibold tracking-wide uppercase
              sm:text-4xl/snug
            ">{t("browseByPart")}</span>
          </h2>
        </div>
        <div className="
          grid grid-cols-2 gap-3
          sm:grid-cols-3
          lg:grid-cols-5
        ">
          {categories.map((value, index) => (
            <Link
              key={value}
              href={queryHref({ category: value })}
              className="
                group relative flex flex-col gap-6 overflow-hidden rounded-card
                border border-border bg-surface p-4
                transition-[transform,border-color,box-shadow] duration-200
                hover:-translate-y-1 hover:border-chart-1/60
                hover:shadow-(--shadow-2)
              "
            >
              <span className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <ArrowUpRight aria-hidden="true" className="
                  size-4 text-muted-foreground transition-colors
                  group-hover:text-accent-ink
                " />
              </span>
              <span>
                <span className="block text-base/tight font-semibold">{labels[value] ?? value}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {t("results", { count: categoryCounts.get(value) ?? 0 })}
                </span>
              </span>
              <span aria-hidden="true" className="
                absolute bottom-0 left-0 h-0.5 w-0 bg-chart-1 transition-[width]
                duration-300
                group-hover:w-full
              " />
            </Link>
          ))}
        </div>
      </section>

      <section className="
        mt-14
        sm:mt-16
      ">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-medium text-accent-ink">02</span>
            <span className="
              font-display text-3xl/snug font-semibold tracking-wide uppercase
              sm:text-4xl/snug
            ">{t("browseByEquipment")}</span>
          </h2>
          <Link href={path} className="
            flex shrink-0 items-center gap-1 text-xs text-muted-foreground
            underline-offset-4 transition-colors
            hover:text-foreground hover:underline
          ">
            {t("viewAll")}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {equipment.slice(0, 14).map((value) => (
            <Link
              key={value}
              href={queryHref({ equipment: value })}
              className="
                inline-flex h-10 items-center gap-2 rounded-full border
                border-border bg-surface px-4 text-sm transition-colors
                hover:border-chart-1/60 hover:text-accent-ink
              "
            >
              {labels[value] ?? value}
              <span className="font-mono text-[10px] text-muted-foreground">
                {equipmentCounts.get(value) ?? 0}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="
        mt-14
        sm:mt-16
      ">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="flex items-baseline gap-3">
            <span className="font-mono text-xs font-medium text-accent-ink">03</span>
            <span className="
              font-display text-3xl/snug font-semibold tracking-wide uppercase
              sm:text-4xl/snug
            ">{t("featured")}</span>
          </h2>
          <Link href={path} className="
            flex shrink-0 items-center gap-1 text-xs text-muted-foreground
            underline-offset-4 transition-colors
            hover:text-foreground hover:underline
          ">
            {t("viewAll")}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        <div className="
          grid gap-5
          sm:grid-cols-2
          lg:grid-cols-3
        ">
          {featured.map((ex) => {
            const localized = localizeName(ex, locale);
            const instructions = localizeInstructions(ex, locale);
            return (
              <ExerciseCard
                key={ex.id}
                code={ex.id}
                name={localized.name}
                nameLang={localized.locale}
                equipment={labels[ex.equipment] ?? ex.equipment}
                image={`/${ex.image}`}
                gif={`/${ex.gif_url}`}
                steps={instructions.steps}
                stepsLang={instructions.locale}
                href={`${path}/${ex.id}`}
              >
                <ExerciseDetail exercise={ex} locale={locale} />
              </ExerciseCard>
            );
          })}
        </div>
      </section>

      <section className="
        relative isolate mt-16 overflow-hidden rounded-card bg-[#0a0d12]
        text-[#f2efe9]
      ">
        <img
          src="/media/cta-athlete.jpg"
          alt=""
          width={1012}
          height={1800}
          loading="lazy"
          className="
            absolute inset-0 size-full object-cover object-[center_28%]
            opacity-60 mix-blend-luminosity
          "
        />
        <div className="
          absolute inset-0 bg-linear-to-r from-[#0a0d12] via-[#0a0d12]/80
          to-[#0a0d12]/55
        " />
        <span aria-hidden="true" className="
          absolute top-0 left-0 h-0.5 w-1/3 animate-sweep bg-[#ff5a1f]
        " />
        <div className="
          relative flex flex-col items-start gap-6 px-6 py-12
          sm:px-10 sm:py-16
          lg:flex-row lg:items-center lg:justify-between lg:px-14
        ">
          <h2 className="
            max-w-2xl font-display text-4xl/snug font-bold tracking-wide
            text-balance uppercase
            sm:text-5xl/snug
          ">{t("ctaTitle")}</h2>
          <Link
            href={path}
            className="
              inline-flex h-12 shrink-0 items-center gap-2 rounded-control
              bg-[#ff5a1f] px-6 text-sm font-semibold text-[#140c07]
              transition-colors
              hover:bg-[#ff7a3d]
            "
          >
            {t("exploreLibrary")}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
