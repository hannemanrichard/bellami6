import "./globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/shared/components/ThemeProvider";
import { ConditionalClerkProvider } from "@/shared/components/providers/ConditionalClerkProvider";
import { ReactQueryProvider } from "@/shared/lib/providers/react-query";
import { I18nProvider } from "@/shared/lib/providers/i18n-provider";
import { Toaster } from "@/shared/components/ui/toaster";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "./api/uploadthing/core";
import { PixelScripts } from "@/shared/components/PixelScripts";
import localFont from "next/font/local";
import { Lato } from "next/font/google";

// Define Lato font (default) from Google Fonts
const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

// Define Cairo font (for Arabic)
const cairo = localFont({
  src: [
    {
      path: "../../public/fonts/cairo/Cairo-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/cairo/Cairo-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Bellami",
    default: "Bellami Fashion store",
  },
  description: "Bellami Fashion store - Buy the best quality fashion products",
  icons: {
    icon: "/favicon.svg",
  },
  other: {
    "facebook-domain-verification": "3oy9d69km6868q0wrj4g6900b9ptzt",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head />
      <body className={`${lato.variable} ${cairo.variable} font-sans`}>
        <ConditionalClerkProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
          >
            <I18nProvider>
              <ReactQueryProvider>
                <NextSSRPlugin
                  routerConfig={extractRouterConfig(ourFileRouter)}
                />
                <PixelScripts />
                {children}
              </ReactQueryProvider>
            </I18nProvider>
          </ThemeProvider>
        </ConditionalClerkProvider>
        <Toaster />
      </body>
    </html>
  );
}
