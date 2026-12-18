"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

export function HeaderNav({ locale }: { locale: string }) {
  const t = useTranslations("UI");
  const pathname = usePathname();
  const home = `/${locale}`;
  const library = `/${locale}/exercises`;
  const links = [
    { href: home, label: t("home"), active: pathname === home },
    { href: library, label: t("library"), active: pathname.startsWith(library) },
  ];
  return (
    <nav aria-label={t("brand")} className="
      hidden items-center gap-1
      sm:flex
    ">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={link.active ? "page" : undefined}
          className={`
            relative rounded-control px-3 py-2 text-sm font-medium
            transition-colors
            ${
      link.active ? `bg-accent-soft text-accent-ink` : `
        text-muted-foreground
        hover:bg-raised hover:text-foreground
      `
      }
          `}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
