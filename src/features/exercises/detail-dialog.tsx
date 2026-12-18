"use client";
import { useTranslations } from "next-intl";
import { Sheet } from "@hacknerd/ui/sheet";

export function DetailDialog({
  name,
  open,
  onOpenChange,
  children,
}: {
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("UI");
  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="bottom" closeLabel={t("close")} title={<span className="
      sr-only
    ">{name}</span>}>
      {open ? children : null}
    </Sheet>
  );
}
