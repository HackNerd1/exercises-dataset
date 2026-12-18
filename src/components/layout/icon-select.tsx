"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { IconButton } from "@hacknerd/ui/icon-button";

export type IconSelectOption = { value: string; label: string; icon: ReactNode };

export function IconSelect({
  label,
  title,
  value,
  options,
  onChange,
  disabled = false,
}: {
  label: string;
  title: string;
  value: string;
  options: IconSelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <IconButton
        ref={triggerRef}
        label={label}
        title={title}
        disabled={disabled}
        variant="secondary"
        className="
          size-9 rounded-full p-0
          sm:size-10
        "
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        {current?.icon}
      </IconButton>
      {open ? (
        <div
          id={listId}
          role="listbox"
          className="
            absolute right-0 z-40 mt-2 flex min-w-44 flex-col gap-0.5
            rounded-card border border-border bg-surface p-1
            shadow-(--shadow-card)
          "
        >
          {options.map((option) => {
            const selected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className={`
                  flex h-8 w-full cursor-pointer items-center gap-2
                  rounded-control px-2 text-left text-sm transition-colors
                  ${
                  selected ? "bg-raised text-foreground" : `
                    text-muted-foreground
                    hover:bg-raised hover:text-foreground
                  `
                }
                `}
              >
                {option.icon}
                <span className="flex-1 whitespace-nowrap">{option.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
