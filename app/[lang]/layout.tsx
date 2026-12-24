import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono, Instrument_Serif, Noto_Sans_Arabic } from "next/font/google";
import "../globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { Icon3DDefs } from "@/components/Icon3D";
import { ThemeScript } from "@/components/ThemeScript";
import { I18nProvider } from "@/components/i18n";
import { site } from "@/lib/site";
import { ogAlt, ogSize } from "@/lib/og";
import { isLocale, localeInfo, locales } from "@/lib/i18n/config";
import { getDict } from "@/lib/i18n";

const geist = Geist({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const instrument = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});
// Arabic is loaded only on Arabic pages (not preloaded elsewhere).
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-arabic", display: "swap", preload: false });

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.home.metaTitle, template: `%s · ${site.short}` },
    description: t.home.metaDescription,
    applicationName: site.name,
    authors: [{ name: site.author.name }],
    keywords: [
      "solid-state batteries", "solid-state electrolytes", "cathode materials", "anode materials", "literature mining",
      "activation energy", "ionic conductivity", "materials informatics", "open source",
    ],
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/en" },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      title: `${site.name} (${site.short})`,
      description: t.home.metaDescription,
      url: `${site.url}/${lang}`,
      locale: localeInfo[lang].og,
      alternateLocale: locales.filter((l) => l !== lang).map((l) => localeInfo[l].og),
      images: [{ url: "/og.png", ...ogSize, alt: ogAlt }],
    },
    twitter: { card: "summary_large_image", title: `${site.name} (${site.short})`, description: t.home.metaDescription, images: ["/og.png"] },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f2ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d12" },
  ],
};

// Structured data, so search engines and citation tools read the software, its author and the institution.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: `${site.name} (${site.short})`,
  description: site.description,
  applicationCategory: "Scientific software",
  operatingSystem: "macOS, Linux, Windows",
  softwareVersion: site.version,
  license: "https://www.gnu.org/licenses/agpl-3.0.html",
  url: site.url,
  codeRepository: site.repo,
  programmingLanguage: "Python",
  inLanguage: [...locales],
  keywords: "solid-state batteries, solid-state electrolytes, literature mining, activation energy, ionic conductivity",
  author: {
    "@type": "Person",
    name: site.author.name,
    identifier: `https://orcid.org/${site.author.orcid}`,
    sameAs: [site.author.linkedin, site.author.github],
    affiliation: {
      "@type": "ResearchOrganization",
      name: `${site.institution.lab} (${site.institution.labShort})`,
      parentOrganization: {
        "@type": "CollegeOrUniversity",
        name: `${site.institution.faculty} (${site.institution.facultyShort})`,
        address: { "@type": "PostalAddress", addressLocality: site.institution.city, addressCountry: "MA" },
        parentOrganization: { "@type": "CollegeOrUniversity", name: `${site.institution.university} (${site.institution.universityShort})` },
      },
    },
  },
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const { dir } = localeInfo[lang];
  const fonts = `${geist.variable} ${geistMono.variable} ${instrument.variable}${lang === "ar" ? ` ${arabic.variable}` : ""}`;

  return (
    <html lang={lang} dir={dir} suppressHydrationWarning className={fonts}>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Icon3DDefs />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <I18nProvider lang={lang} t={t}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:shadow"
          >
            {t.nav.skip}
          </a>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter t={t} />
          <RevealOnScroll />
        </I18nProvider>
      </body>
    </html>
  );
}
