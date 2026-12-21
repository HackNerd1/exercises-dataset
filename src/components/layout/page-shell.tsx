import type { ReactNode } from "react";

/** Standard inset for every inner page; the home page runs full-bleed instead. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="
      mx-auto w-full max-w-[1480px] px-[clamp(18px,3.2vw,48px)] pt-24 pb-10
    ">
      {children}
    </div>
  );
}
