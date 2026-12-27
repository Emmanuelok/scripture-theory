import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/shell/SiteHeader";
import SectionBar from "@/components/shell/SectionBar";
import SiteFooter from "@/components/shell/SiteFooter";
import MobileTabBar from "@/components/shell/MobileTabBar";
import MenuSheet from "@/components/shell/MenuSheet";
import CommandPalette from "@/components/shell/CommandPalette";
import ShellEffects from "@/components/shell/ShellEffects";
import MoreInSection from "@/components/shell/MoreInSection";
import { AuthProvider } from "@/lib/auth";
import { signInMethods } from "@/lib/server/auth-config";
import { SITE_URL } from "@/lib/site-url";
import { ProfileSyncBridge } from "@/components/ProfileSyncBridge";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import DailyVerseNotifier from "@/components/DailyVerseNotifier";
import InstallPrompt from "@/components/InstallPrompt";
import { FACTS } from "@/lib/facts";

// Self-hosted by next/font at build time: no request ever leaves for a
// font CDN, so the privacy promise and the CSP (font-src 'self') both hold.
const sans = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});
const serif = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Scripture Theory — Meet JESUS in the Word and live for His Kingdom",
  description:
    `An inter-denominational, JESUS-centered platform for discipleship around the world. Read the Bible in ${FACTS.bibles} trusted translations and ${FACTS.bibleLanguages} languages, pray for a different nation every day, memorize Scripture and find a local church.`,
  metadataBase: new URL(SITE_URL),
  applicationName: "Scripture Theory",
  appleWebApp: {
    capable: true,
    title: "Scripture Theory",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon.svg?v=3", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    // iOS ignores SVG touch icons, so the home-screen icon is a real PNG.
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Scripture Theory",
    description:
      "Meet JESUS in the Word, live for His Kingdom and connect with the Body of Christ.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Scripture Theory",
    description:
      "Meet JESUS in the Word, live for His Kingdom and connect with the Body of Christ.",
  },
  alternates: {
    types: {
      "application/rss+xml": "/feed/votd.xml",
      "application/json": "/feed/votd.json",
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#120a06" },
  ],
  width: "device-width",
  initialScale: 1,
  // Lets the app paint under the notch / home indicator; the shell pads
  // itself back in with env(safe-area-inset-*).
  viewportFit: "cover",
};

// Inline script that runs before paint to set the theme AND apply
// the user's accessibility prefs AND the locale's lang/dir — prevents
// flash of unthemed/untranslated content.
const themeBootScript = `(function(){try{var s=localStorage.getItem('scripture-theory-theme')||'system';var d=s==='dark'||(s==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.setAttribute('data-theme',d?'dark':'light');r.classList.add('js-reveal');var loc=localStorage.getItem('scripture-theory-locale');if(loc){r.setAttribute('lang',loc);r.setAttribute('dir',loc==='ar'?'rtl':'ltr');}var ac=localStorage.getItem('scripture-theory-accent');if(ac)r.setAttribute('data-accent',ac);var a=localStorage.getItem('scripture-theory-a11y');if(a){var p=JSON.parse(a);if(p.textSize&&p.textSize!=='base')r.setAttribute('data-a11y-text',p.textSize);if(p.font&&p.font!=='default')r.setAttribute('data-a11y-font',p.font);if(p.contrast&&p.contrast!=='normal')r.setAttribute('data-a11y-contrast',p.contrast);if(p.motion&&p.motion!=='system')r.setAttribute('data-a11y-motion',p.motion);if(p.underline&&p.underline!=='off')r.setAttribute('data-a11y-underline',p.underline);}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-screen flex flex-col bg-ink-50 text-ink-900">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[95] focus:rounded-full focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-sm focus:text-ink-50"
        >
          Skip to content
        </a>
        <AuthProvider methods={signInMethods()}>
          <ProfileSyncBridge />
          <ServiceWorkerRegistrar />
          <DailyVerseNotifier />
          <ShellEffects />
          <SiteHeader />
          <SectionBar />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <MoreInSection />
          <SiteFooter />
          {/* Room for the mobile tab bar so nothing hides behind it. */}
          <div aria-hidden className="no-print shrink-0" style={{ height: "var(--bottom-nav)" }} />
          <MenuSheet />
          <MobileTabBar />
          <CommandPalette />
          <InstallPrompt />
        </AuthProvider>
      </body>
    </html>
  );
}
