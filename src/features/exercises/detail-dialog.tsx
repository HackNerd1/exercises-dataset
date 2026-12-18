"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Sheet } from "@hacknerd/ui/sheet";

export function DetailDialog({ name, children }: { name: string; children: React.ReactNode }) {
  const t = useTranslations("UI");
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={name}
        onClick={() => setOpen(true)}
        className="absolute inset-0 z-10 hidden cursor-pointer rounded-xl md:block"
      />
      <Sheet open={open} onOpenChange={setOpen} side="bottom" closeLabel={t("close")} title={<span className="sr-only">{name}</span>}>
        {open ? children : null}
      </Sheet>
    </>
  );
}
