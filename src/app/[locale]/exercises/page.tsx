import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, ArrowRight, SearchX } from "lucide-react";
import { isLocale } from "@/i18n/config";
import { getTaxonomy } from "@/i18n/taxonomy";
import { getFacets, listExercises } from "@/lib/exercises/repository.server";
import { parseQuery, queryHref, serializeQuery, toSearchParams } from "@/lib/exercises/query";
import type { SearchParams } from "@/lib/exercises/types";
import { pageMetadata } from "@/lib/seo";
import { Card } from "@hacknerd/ui/card";
import { Button, buttonVariants } from "@hacknerd/ui/button";
import { localizeInstructions, localizeName } from "@/lib/exercises/localize";
import { ExerciseCard } from "@/features/exercises/exercise-card";
import { ExerciseGrid } from "@/features/exercises/exercise-grid";
import { ExerciseDetail } from "@/features/exercises/detail";
import { Filters } from "@/features/exercises/filters";
import { PageShell } from "@/components/layout/page-shell";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> };
export async function generateMetadata({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations("UI");
  const query = parseQuery(toSearchParams(await searchParams), await getFacets());
  const suffix = serializeQuery(query);
  return pageMetadata(
    locale,
    suffix ? `/exercises?${suffix}` : "/exercises",
    t("library"),
    t("subtitle"),
    Boolean(suffix),
  );
}
export default async function ExercisesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations("UI");
  const facets = await getFacets();
  const labels = getTaxonomy(locale);
  const raw = toSearchParams(await searchParams);
  const { items, total, pages, query } = await listExercises(parseQuery(raw, facets), labels);
  const path = `/${locale}/exercises`;
  if (raw.toString() !== serializeQuery(query)) redirect(queryHref(path, query));
  return (
    <PageShell>
      <div className="space-y-5">
        <Filters query={query} facets={facets} labels={labels} destination={path} embedded />
        <section aria-label={t("library")} className="min-w-0 flex-1">
          <div className="
            mb-4 flex flex-wrap items-center justify-between gap-3
          ">
            <p role="status" className="
              font-mono text-[11px] tracking-[0.14em] text-muted-foreground
              uppercase
            ">
              {t("results", { count: total })}
            </p>
            <span className="
              rounded-full border border-border bg-surface px-2.5 py-1 font-mono
              text-[10px] text-muted-foreground
            ">{t("page", { current: query.page, total: pages })}</span>
          </div>
          {items.length ? (
            <ExerciseGrid
              items={items.map((ex) => {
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
            />
          ) : (
            <Card className="
              flex flex-col items-center gap-4 rounded-card border-dashed
              bg-surface/60 p-6 py-16 text-center
            ">
              <span className="
                flex size-14 items-center justify-center rounded-full
                bg-accent-soft text-accent-ink
              ">
                <SearchX aria-hidden="true" className="size-6" />
              </span>
              <h3 className="text-xl font-semibold">{t("empty")}</h3>
              <p className="text-muted-foreground">{t("emptyHint")}</p>
              <Link href={path} className={buttonVariants()}>
                {t("clear")}
              </Link>
            </Card>
          )}
          <nav
            aria-label={t("page", { current: query.page, total: pages })}
            className="flex items-center justify-between pt-6"
          >
            {query.page > 1 ? (
              <Link
                href={queryHref(path, { ...query, page: query.page - 1 })}
                rel="prev"
                className={buttonVariants({ variant: "secondary", size: "lg", className: "rounded-full px-5 [&_svg]:size-4" })}
              >
                <ArrowLeft />
                {t("previous")}
              </Link>
            ) : (
              <Button variant="secondary" size="lg" disabled aria-disabled="true" className="
                rounded-full px-5
                [&_svg]:size-4
              ">
                <ArrowLeft />
                {t("previous")}
              </Button>
            )}
            <span className="font-mono text-[11px] text-muted-foreground">
              {String(query.page).padStart(2, "0")} / {String(pages).padStart(2, "0")}
            </span>
            {query.page < pages ? (
              <Link
                href={queryHref(path, { ...query, page: query.page + 1 })}
                rel="next"
                className={buttonVariants({ variant: "secondary", size: "lg", className: "rounded-full px-5 [&_svg]:size-4" })}
              >
                {t("next")}
                <ArrowRight />
              </Link>
            ) : (
              <Button variant="secondary" size="lg" disabled aria-disabled="true" className="
                rounded-full px-5
                [&_svg]:size-4
              ">
                {t("next")}
                <ArrowRight />
              </Button>
            )}
          </nav>
        </section>
      </div>
    </PageShell>
  );
}
