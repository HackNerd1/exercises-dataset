import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { cn } from "@hacknerd/ui/cn";

/**
 * Footer bar shared by the inner pages and the home closing screen. The dark
 * tone sits on the closing photo; the default tone follows the page tokens.
 */
export async function SiteFooter({ locale, tone = "default" }: { locale: string; tone?: "default" | "dark" }) {
  const t = await getTranslations("UI");
  const dark = tone === "dark";
  const muted = dark ? "text-[#f2efe9]/62" : "text-muted-foreground";
  const link = cn("transition-colors", dark ? "hover:text-[#f2efe9]" : `
    hover:text-foreground
  `);
  return (
    <footer className={cn(
      dark ? `
        border-t border-[#f2efe9]/12 bg-[#07090d]/70 text-[#f2efe9]
        backdrop-blur-[10px]
      ` : `border-t border-border bg-surface`,
    )}
    >
      <div className="
        mx-auto flex max-w-[1480px] flex-wrap items-end justify-between gap-x-8
        gap-y-[18px] px-[clamp(18px,3.2vw,48px)] py-[26px]
        max-sm:flex-col max-sm:items-start
      ">
        <div>
          <p className="
            flex items-center gap-2.5 font-display text-xl font-semibold
            tracking-[0.04em] uppercase
          ">
            <span aria-hidden="true" className="
              size-2.5 rounded-[2px] bg-chart-1
            " />
            {t("brand")}
          </p>
          <p className={cn("mt-1 font-mono text-xs tracking-[0.08em] uppercase", muted)}>
            {t("builtWith")}
          </p>
        </div>
        <div className={cn("flex flex-wrap gap-x-[22px] gap-y-1.5 text-[13px]", muted)}>
          <Link href={`/${locale}`} className={link}>{t("home")}</Link>
          <Link href={`/${locale}/exercises`} className={link}>{t("library")}</Link>
          <a href="/NOTICE.md" className={link}>{t("attribution")}</a>
          <a href="/models/ATTRIBUTION.md" className={link}>{t("anatomyAttribution")}</a>
        </div>
      </div>
    </footer>
  );
}
