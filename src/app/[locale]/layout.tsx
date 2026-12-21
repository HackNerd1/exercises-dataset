import { notFound } from "next/navigation";
import { getTranslations, getMessages } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { LocaleDocument } from "@/components/layout/locale-document";
import { isLocale } from "@/i18n/config";
import { FloatingHeader } from "@/components/layout/floating-header";
import { SiteFooter } from "@/components/layout/site-footer";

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
      <FloatingHeader locale={locale} />
      <main id="main" className="min-h-[80vh]">
        {children}
      </main>
      <SiteFooter locale={locale} />
    </NextIntlClientProvider>
  );
}
