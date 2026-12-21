"use client";
import Link from "next/link";
import { useEffect, useOptimistic, useRef, useTransition } from "react";
import type { MouseEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@hacknerd/ui/cn";
import { Input } from "@hacknerd/ui/input";
import { buttonVariants } from "@hacknerd/ui/button";
import { Card } from "@hacknerd/ui/card";
import { filterKeys, type ExerciseQuery, type Facets } from "@/lib/exercises/types";
import { parseQuery, queryHref, serializeQuery } from "@/lib/exercises/query";
import { BodyMap } from "@/features/exercises/body-map";

export function Filters({
  query,
  facets,
  labels,
  destination,
  embedded = false,
}: {
  query: ExerciseQuery;
  facets: Facets;
  labels: Record<string, string>;
  destination?: string;
  embedded?: boolean;
}) {
  const t = useTranslations("UI");
  const currentPath = usePathname();
  const path = destination ?? currentPath;
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const awaitingQuery = useRef<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useOptimistic(query);

  useEffect(() => {
    const restoreHistory = () => {
      clearTimeout(timer.current);
      timer.current = undefined;
      awaitingQuery.current = null;
    };
    window.addEventListener("popstate", restoreHistory);
    return () => {
      restoreHistory();
      window.removeEventListener("popstate", restoreHistory);
    };
  }, []);
  useEffect(() => {
    // Preserve a newer search draft while an earlier SSR response is arriving.
    if (timer.current || (awaitingQuery.current !== null && awaitingQuery.current !== serializeQuery(query))) return;
    awaitingQuery.current = null;
    form.current?.reset();
  }, [query]);

  function navigate(next: ExerciseQuery, method: "push" | "replace") {
    clearTimeout(timer.current);
    timer.current = undefined;
    awaitingQuery.current = serializeQuery(next);
    startTransition(() => {
      setSelected(next);
      router[method](queryHref(path, next), { scroll: false });
    });
  }

  function search() {
    if (!form.current) return;
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form.current)) if (typeof value === "string") params.append(key, value);
    navigate({ ...parseQuery(params, facets), page: 1 }, "replace");
  }

  function selectTag(event: MouseEvent<HTMLAnchorElement>, next: ExerciseQuery) {
    // Preserve native links for no-JS navigation and opening a filter in a new tab.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const draft = form.current ? String(new FormData(form.current).get("q") ?? "") : next.q;
    navigate({ ...next, q: draft.trim().slice(0, 100), page: 1 }, "push");
  }

  function toggleCategory(part: string) {
    const active = selected.category.includes(part);
    const next = {
      ...selected,
      page: 1,
      category: active ? selected.category.filter((item) => item !== part) : [...selected.category, part],
    };
    const draft = form.current ? String(new FormData(form.current).get("q") ?? "") : next.q;
    navigate({ ...next, q: draft.trim().slice(0, 100) }, "push");
  }

  const activeCount = filterKeys.reduce((count, key) => count + selected[key].length, 0) + (selected.q ? 1 : 0);
  const chipClass = (active: boolean) => cn(
    "h-7 shrink-0 rounded-full border px-3 text-xs font-normal",
    active
      ? `
        border-accent-ink/25 bg-accent-soft text-accent-ink
        hover:bg-accent-track hover:text-accent-ink
      `
      : `
        border-transparent text-muted-foreground
        hover:bg-raised hover:text-foreground
      `,
  );
  const labelTone = `
    font-mono text-[10px] font-medium tracking-[0.16em]
    text-muted-foreground uppercase
  `;
  const groupLabel = cn(`
    shrink-0 pt-1
    sm:w-28
  `, labelTone);
  const chipKeys = filterKeys.filter((key) => key !== "category");
  const cardioActive = selected.category.includes("cardio");
  const cardioNext = {
    ...selected,
    page: 1,
    category: cardioActive ? selected.category.filter((item) => item !== "cardio") : [...selected.category, "cardio"],
  };

  return (
    <Card
      aria-label={t("filters")}
      aria-busy={pending}
      className={cn(
        `
          flex flex-col gap-4 rounded-card border border-border bg-surface p-4
          shadow-none
          sm:p-5
        `,
        !embedded && "mb-8",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <span className="
            flex size-7 items-center justify-center rounded-control
            bg-accent-soft text-accent-ink
          ">
            <SlidersHorizontal aria-hidden="true" className="size-3.5" />
          </span>
          {t("filters")}
          {activeCount > 0 ? (
            <span className="
              rounded-full bg-chart-1 px-1.5 py-0.5 font-mono text-[10px]
              leading-none font-medium text-[#140c07]
            ">{activeCount}</span>
          ) : null}
        </h2>
        <Link
          href={path}
          className="
            inline-flex items-center gap-1 text-xs text-muted-foreground
            transition-colors
            hover:text-foreground
          "
          onClick={() => {
            clearTimeout(timer.current);
            timer.current = undefined;
            awaitingQuery.current = null;
          }}
        >
          <X aria-hidden="true" className="size-3.5" />
          {t("clear")}
        </Link>
      </div>
      <div className="
        grid gap-4 border-t border-border pt-4
        md:grid-cols-[280px_minmax(0,1fr)] md:gap-6
      ">
        <div className="flex min-w-0 flex-col gap-2">
          <span className={labelTone}>{t("category")}</span>
          <BodyMap
            selected={selected.category}
            labels={labels}
            onToggle={toggleCategory}
            front={t("viewFront")}
            back={t("viewBack")}
            title={t("category")}
            unavailable={t("modelUnavailable")}
          />
          {facets.category.includes("cardio") ? (
            <div role="group" aria-label={t("category")} className="
              flex flex-wrap gap-1.5
            ">
              <Link
                prefetch={false}
                href={queryHref(path, cardioNext)}
                aria-current={cardioActive ? "true" : undefined}
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: chipClass(cardioActive),
                })}
                onClick={(event) => selectTag(event, cardioNext)}
              >
                {cardioActive && <Check aria-hidden="true" className="size-3" />}
                {labels.cardio ?? "cardio"}
              </Link>
            </div>
          ) : null}
        </div>
        <div className="min-w-0 space-y-3">
          <form
            ref={form}
            action={path}
            method="get"
            onSubmit={(event) => {
              event.preventDefault();
              search();
            }}
          >
            <label htmlFor="exercise-search" className="sr-only">
              {t("search")}
            </label>
            <div className="relative isolate">
              <Search className="
                pointer-events-none absolute top-3 left-3.5 z-10 size-4
                text-muted-foreground
              " />
              <Input
                id="exercise-search"
                name="q"
                defaultValue={query.q}
                maxLength={100}
                placeholder={t("searchPlaceholder")}
                className="h-10 rounded-full bg-background pl-10 text-sm"
                onChange={() => {
                  clearTimeout(timer.current);
                  timer.current = setTimeout(search, 300);
                }}
              />
            </div>
            {filterKeys.flatMap((key) =>
              selected[key].map((value) => <input key={`${key}-${value}`} type="hidden" name={key} value={value} />),
            )}
            <input type="hidden" name="sort" value={selected.sort} />
            <input type="hidden" name="pageSize" value={selected.pageSize} />
          </form>
          {chipKeys.map((key) => (
            <div key={key} role="group" aria-label={t(key)} className="
              flex min-w-0 flex-col gap-1.5
              sm:flex-row sm:gap-4
            ">
              <span className={groupLabel}>{t(key)}</span>
              <div className="
                flex min-w-0 flex-1 scrollbar-slim gap-1.5 overflow-x-auto pb-1
                sm:flex-wrap sm:overflow-visible sm:pb-0
              ">
                {facets[key].map((value) => {
                  const active = selected[key].includes(value);
                  const next = {
                    ...selected,
                    page: 1,
                    [key]: active ? selected[key].filter((item) => item !== value) : [...selected[key], value],
                  };
                  return (
                    <Link
                      key={value}
                      prefetch={false}
                      href={queryHref(path, next)}
                      aria-current={active ? "true" : undefined}
                      className={buttonVariants({
                        variant: "ghost",
                        size: "sm",
                        className: chipClass(active),
                      })}
                      onClick={(event) => selectTag(event, next)}
                    >
                      {active && <Check aria-hidden="true" className="size-3" />}
                      {labels[value] ?? value}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <div
            role="group"
            aria-label={t("sort")}
            className="
              flex min-w-0 flex-col gap-1.5 border-t border-border pt-3
              sm:flex-row sm:items-center sm:gap-4
            "
          >
            <span className={groupLabel}>{t("sort")}</span>
            <div className="flex flex-wrap gap-1.5">
              {(["name-asc", "name-desc"] as const).map((sort) => {
                const next = { ...selected, sort, page: 1 };
                return (
                  <Link
                    key={sort}
                    prefetch={false}
                    href={queryHref(path, next)}
                    aria-current={selected.sort === sort ? "true" : undefined}
                    className={buttonVariants({
                      variant: "ghost",
                      size: "sm",
                      className: chipClass(selected.sort === sort),
                    })}
                    onClick={(event) => selectTag(event, next)}
                  >
                    {t(sort === "name-asc" ? "ascending" : "descending")}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
