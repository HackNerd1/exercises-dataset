"use client";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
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
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      side="bottom"
      showHeader={false}
      label={name}
      closeLabel={t("close")}
      className="max-h-[92dvh]"
    >
      {open ? (
        <>
          <div className="
            pointer-events-none sticky top-0 z-30 flex justify-end pb-2
          ">
            <button
              type="button"
              aria-label={t("close")}
              onClick={() => onOpenChange(false)}
              className="
                pointer-events-auto flex size-9 cursor-pointer items-center
                justify-center rounded-full border border-border bg-surface
                text-muted-foreground transition-colors
                hover:border-muted-foreground/40 hover:text-foreground
              "
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          {children}
        </>
      ) : null}
    </Sheet>
  );
}
