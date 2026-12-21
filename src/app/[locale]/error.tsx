"use client";
import { useTranslations } from "next-intl";
import { Button } from "@hacknerd/ui/button";
import { PageShell } from "@/components/layout/page-shell";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("UI");
  return (
    <PageShell>
      <section role="alert" className="py-20 text-center">
      <h1 className="mb-6 text-2xl font-semibold">{t("error")}</h1>
      <Button onClick={reset}>{t("retry")}</Button>
      </section>
    </PageShell>
  );
}
