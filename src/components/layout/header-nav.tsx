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
    <nav aria-label={t("brand")} className="flex items-center gap-0.5">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={link.active ? "page" : undefined}
          className={`
            inline-flex h-10 items-center rounded-full px-4 text-sm font-medium
            transition-colors
            max-sm:h-[38px] max-sm:px-3 max-sm:text-[13px]
            ${
      link.active ? `bg-chart-1 font-semibold text-[#140c07]` : `
        text-muted-foreground
        hover:bg-foreground/8 hover:text-foreground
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
