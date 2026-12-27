import type { Metadata, Viewport } from "next";
import { Figtree, Frank_Ruhl_Libre, Gentium_Book_Plus, Gloock } from "next/font/google";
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
import { roomTable } from "@/lib/windows";

// Self-hosted by next/font at build time: no request ever leaves for a
// font CDN, so the privacy promise and the CSP (font-src 'self') both hold.
const sans = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
/* The reading face. Gentium is drawn for Latin, Greek and Cyrillic alike, and
   covers the letters many African and Asian languages need. */
const serif = Gentium_Book_Plus({
  subsets: ["latin", "latin-ext", "greek", "cyrillic", "vietnamese"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const display = Gloock({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--font-display", display: "swap" });

/* Hebrew and Aramaic letters, asked for only by the pages that show them. */
const hebrew = Frank_Ruhl_Libre({ subsets: ["hebrew"], weight: ["400", "700"], variable: "--font-hebrew", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "ScriptureID — Meet JESUS in the Word and live for His Kingdom",
  description:
    `An inter-denominational, JESUS-centered platform for discipleship around the world. Read the Bible in ${FACTS.bibles} trusted translations and ${FACTS.bibleLanguages} languages, pray for a different nation every day, memorize Scripture and find a local church.`,
  metadataBase: new URL(SITE_URL),
  applicationName: "ScriptureID",
  appleWebApp: {
    capable: true,
    title: "ScriptureID",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon.svg?v=4", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    // iOS ignores SVG touch icons, so the home-screen icon is a real PNG.
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "ScriptureID",
    description:
      "Meet JESUS in the Word, live for His Kingdom and connect with the Body of Christ.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScriptureID",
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
    { media: "(prefers-color-scheme: light)", color: "#1c1714" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1714" },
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
const themeBootScript = `(function(){try{var P=location.pathname,T=${JSON.stringify(roomTable())};for(var i=0;i<T.length;i++){if(P===T[i][0]||P.indexOf(T[i][0]+'/')===0){document.documentElement.setAttribute('data-room',T[i][1]);break;}}var s=localStorage.getItem('scripture-theory-theme')||'system';var d=s==='dark'||(s==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.setAttribute('data-theme',d?'dark':'light');r.classList.add('js-reveal');var loc=localStorage.getItem('scripture-theory-locale');if(loc){r.setAttribute('lang',loc);r.setAttribute('dir',loc==='ar'?'rtl':'ltr');}var ac=localStorage.getItem('scripture-theory-accent');if(ac)r.setAttribute('data-accent',ac);var a=localStorage.getItem('scripture-theory-a11y');if(a){var p=JSON.parse(a);if(p.textSize&&p.textSize!=='base')r.setAttribute('data-a11y-text',p.textSize);if(p.font&&p.font!=='default')r.setAttribute('data-a11y-font',p.font);if(p.contrast&&p.contrast!=='normal')r.setAttribute('data-a11y-contrast',p.contrast);if(p.motion&&p.motion!=='system')r.setAttribute('data-a11y-motion',p.motion);if(p.underline&&p.underline!=='off')r.setAttribute('data-a11y-underline',p.underline);}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${hebrew.variable} ${display.variable}`} suppressHydrationWarning>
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
