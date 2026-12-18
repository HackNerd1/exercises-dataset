"use client";
import { useSyncExternalStore, type ReactNode } from "react";

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia("(min-width: 540px)"), window.matchMedia("(min-width: 1280px)")];
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function getColumns() {
  if (window.matchMedia("(min-width: 1280px)").matches) return 3;
  if (window.matchMedia("(min-width: 540px)").matches) return 2;
  return 1;
}

export function ExerciseGrid({ items }: { items: ReactNode[] }) {
  // SSR renders three columns; hydration switches to the viewport's real count.
  const columns = useSyncExternalStore(subscribe, getColumns, () => 3);
  return (
    <div className="flex items-start gap-5" data-testid="exercise-grid">
      {Array.from({ length: columns }, (_, column) => (
        <div key={column} className="flex min-w-0 flex-1 flex-col gap-5">
          {items.filter((_, index) => index % columns === column)}
        </div>
      ))}
    </div>
  );
}
