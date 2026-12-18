import type { Metadata } from "next";
import { getLocale, getMessages } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "@/components/theme-provider";
import "./css/globals.css";

export const metadata: Metadata = { title: { default: "Exercise Library", template: "%s · Exercise Library" } };
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html className="scroll-smooth rounded-none" lang={locale} data-theme="exercises" suppressHydrationWarning>
      <body className="
        min-h-screen rounded-none font-sans text-sm antialiased
        selection:bg-accent-track
      ">
        <NextIntlClientProvider locale={locale} messages={{ UI: messages.UI }}>
          <ThemeProvider
            attribute="data-theme"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
            value={{ light: "exercises", dark: "exercises-session" }}
          >
            {children}
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
