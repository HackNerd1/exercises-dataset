"use client";
import { useSyncExternalStore } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { IconSelect } from "@/components/layout/icon-select";
import { locales, languageNames, type Locale } from "@/i18n/config";

const languageFlags: Record<Locale, string> = {
  en: "🇬🇧",
  es: "🇪🇸",
  it: "🇮🇹",
  tr: "🇹🇷",
  ru: "🇷🇺",
  zh: "🇨🇳",
  hi: "🇮🇳",
  pl: "🇵🇱",
  ko: "🇰🇷",
  fr: "🇫🇷",
};
const themeIcons = { light: Sun, dark: Moon, system: Monitor };

const subscribe = () => () => {};

export function Preferences() {
  const t = useTranslations("UI");
  const locale = useLocale();
  const path = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  // The server snapshot keeps theme-dependent controls stable during hydration.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const currentTheme = mounted && theme && theme in themeIcons ? (theme as keyof typeof themeIcons) : "system";
  return (
    <div className="
      flex shrink-0 items-center gap-1.5
      sm:gap-2
    ">
      <IconSelect
        label={t("language")}
        title={`${t("language")}: ${languageNames[locale as Locale]}`}
        value={locale}
        onChange={(next) => {
          const segments = path.split("/");
          segments[1] = next;
          router.push(segments.join("/") + (search.size ? `?${search.toString()}` : ""));
        }}
        options={locales.map((code) => ({
          value: code,
          label: languageNames[code],
          icon: (
            <span aria-hidden="true" className="text-xl leading-none">
              {languageFlags[code]}
            </span>
          ),
        }))}
      />
      <IconSelect
        label={t("theme")}
        title={`${t("theme")}: ${t(currentTheme)}`}
        value={mounted ? currentTheme : "system"}
        disabled={!mounted}
        onChange={setTheme}
        options={(["light", "dark", "system"] as const).map((value) => {
          const Icon = themeIcons[value];
          return {
            value,
            label: t(value),
            icon: <Icon aria-hidden="true" className="size-4 shrink-0" />,
          };
        })}
      />
    </div>
  );
}
