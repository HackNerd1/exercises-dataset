import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, getMessages } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { LocaleDocument } from "@/components/layout/locale-document";
import { isLocale } from "@/i18n/config";
import { Preferences } from "@/components/layout/preferences";
import { HeaderNav } from "@/components/layout/header-nav";
import { Dumbbell } from "lucide-react";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations("UI");
  const messages = await getMessages({ locale });
  return (
    <NextIntlClientProvider locale={locale} messages={{ UI: messages.UI }}>
      <LocaleDocument locale={locale} />
      <a
        href="#main"
        className="
          sr-only z-50 rounded-md bg-primary p-3 text-primary-foreground
          focus:not-sr-only focus:fixed focus:top-2 focus:left-2
        "
      >
        {t("skip")}
      </a>
      <header className="
        fixed top-0 z-30 w-full border-b border-border/80 bg-background/85
        backdrop-blur-md
      ">
        <div className="
          mx-auto flex h-16 max-w-[1480px] items-center justify-between gap-2
          px-4
          sm:gap-4 sm:px-6
          lg:px-10
        ">
          <div className="
            flex min-w-0 items-center gap-2
            sm:gap-5
          ">
            <Link href={`/${locale}`} className="
              group flex min-w-0 items-center gap-2.5 rounded-lg
            ">
              <span className="
                flex size-8 shrink-0 items-center justify-center rounded-lg
                bg-chart-1 text-white transition-transform duration-200
                group-hover:-rotate-12
              ">
                <Dumbbell aria-hidden="true" className="size-4.5" />
              </span>
              <span className="
                truncate font-display text-xl/snug font-semibold tracking-wide
                uppercase
                sm:text-2xl
              ">{t("brand")}</span>
            </Link>
            <span aria-hidden="true" className="
              hidden h-6 w-px bg-border
              sm:block
            " />
            <HeaderNav locale={locale} />
          </div>
          <Preferences />
        </div>
      </header>
      <main
        id="main"
        className="
          mx-auto mt-16 min-h-[80vh] max-w-[1480px] scroll-mt-16 scroll-smooth
          px-4 py-6
          sm:px-6 sm:py-8
          lg:px-10
        "
      >
        {children}
      </main>
      <footer className="border-t border-border bg-surface">
        <div className="
          mx-auto flex max-w-[1480px] flex-col gap-6 px-4 py-8
          sm:flex-row sm:items-end sm:justify-between sm:px-6
          lg:px-10
        ">
          <div className="space-y-2">
            <p className="
              flex items-center gap-2 font-display text-lg font-semibold
              tracking-wide uppercase
            ">
              <Dumbbell aria-hidden="true" className="size-4 text-chart-1" />
              {t("brand")}
            </p>
            <p className="text-xs text-muted-foreground">{t("builtWith")}</p>
          </div>
          <div className="
            flex flex-wrap items-center gap-x-5 gap-y-2 text-xs
            text-muted-foreground
          ">
            <Link href={`/${locale}`} className="
              transition-colors
              hover:text-foreground
            ">{t("home")}</Link>
            <Link href={`/${locale}/exercises`} className="
              transition-colors
              hover:text-foreground
            ">{t("library")}</Link>
            <a href="/NOTICE.md" className="
              underline underline-offset-4 transition-colors
              hover:text-foreground
            ">
              {t("attribution")}
            </a>
            <a href="/models/ATTRIBUTION.md" className="
              underline underline-offset-4 transition-colors
              hover:text-foreground
            ">
              {t("anatomyAttribution")}
            </a>
          </div>
        </div>
      </footer>
    </NextIntlClientProvider>
  );
}
