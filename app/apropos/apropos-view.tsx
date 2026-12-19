"use client";

import { notoSerifSc as serif } from "@/app/lib/noto-serif-sc";
import { LanguageSwitcher } from "@/app/components/language-switcher";
import { PageBottomNav } from "@/app/components/page-bottom-nav";
import { SiteFooter } from "@/app/components/site-footer";
import { SiteHeader } from "@/app/components/site-header";
import type { Locale } from "@/app/artists/[slug]/data";
import { aboutSections } from "@/app/apropos/about-content";
import { useLocale } from "@/app/lib/use-locale";


const pageLabels: Record<Locale, { title: string; titleSub: string }> = {
  zh: {
    title: "ABOUT",
    titleSub: "关于",
  },
  fr: {
    title: "ABOUT",
    titleSub: "À propos",
  },
  en: {
    title: "About",
    titleSub: "",
  },
};

function AboutSectionList({
  sections,
  locale,
}: {
  sections: typeof aboutSections;
  locale: Locale;
}) {
  return (
    <ul className="divide-y divide-stone-200">
      {sections.map((section) => (
        <li
          key={section.id}
          className="flex flex-col gap-1 px-5 py-4 md:px-6 md:py-5"
        >
          <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-500">
            {section.title[locale]}
          </span>
          <span className={`text-sm text-stone-800 ${locale === "zh" ? serif.className : ""}`}>
            {section.subtitle[locale]}
          </span>
        </li>
      ))}
    </ul>
  );
}

function DedicationSection({ locale }: { locale: Locale }) {
  return (
    <section
      aria-labelledby="our-dedication"
      className="my-12 border-y border-stone-200 px-5 py-12 md:my-16 md:px-12 md:py-16"
    >
      <h2
        id="our-dedication"
        className="text-center text-[11px] font-medium tracking-[0.25em] text-stone-600"
      >
        OUR DEDICATION
      </h2>
      <div className="mx-auto mt-10 max-w-xl space-y-8 text-center md:mt-12 md:space-y-10">
        {locale === "en" ? <div lang="en">
          <h3 className="text-[10px] tracking-[0.2em] text-stone-500">ENGLISH</h3>
          <p className="mt-3 text-[15px] leading-8 text-stone-800">
            In devotion to the Divine Mother, known by many names across civilizations, and whose compassion transcends all borders.
          </p>
        </div> : null}
        {locale === "fr" ? <div lang="fr">
          <h3 className="text-[10px] tracking-[0.2em] text-stone-500">FRANÇAIS</h3>
          <p className="mt-3 text-[15px] leading-8 text-stone-800">
            En dévotion à la Mère Divine, connue sous de nombreux noms à travers les civilisations, et dont la compassion transcende toutes les frontières.
          </p>
        </div> : null}
        {locale === "zh" ? <div lang="zh" className={serif.className}>
          <h3 className="text-[10px] tracking-[0.2em] text-stone-500">中文</h3>
          <p className="mt-3 text-[15px] leading-8 text-stone-800">
            谨以此事业，奉献给神圣的母亲。
          </p>
          <p className="mt-2 text-[15px] leading-8 text-stone-800">
            她在不同文明中有着不同的名字，而她的慈悲超越一切疆界。
          </p>
        </div> : null}
      </div>
    </section>
  );
}

export function AproposView() {
  const [locale, setLocale] = useLocale();
  const l = pageLabels[locale];
  const useSerif = locale === "zh";

  return (
    <div className="min-h-screen bg-white text-stone-900">
      <SiteHeader
        trailing={<LanguageSwitcher locale={locale} onChange={setLocale} />}
      />

      <main className="mx-auto max-w-3xl px-6 py-12 md:px-16 md:py-20">
        <header className="border-b border-stone-200 pb-10 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-stone-400">
            {l.title}
          </p>
          {l.titleSub ? (
            <p className="mt-1 text-[10px] tracking-[0.2em] text-stone-400">
              {l.titleSub}
            </p>
          ) : null}
          <h1
            className={`${
              useSerif ? serif.className : ""
            } mt-8 text-2xl font-normal tracking-wide text-stone-900 md:text-3xl`}
          >
            {l.title}
            {locale !== "en" ? ` · ${l.titleSub}` : ""}
          </h1>
        </header>

        <nav
          aria-label="About sections"
          className="mt-12 border border-stone-200 bg-stone-50/50"
        >
          <AboutSectionList sections={aboutSections.slice(0, 1)} locale={locale} />
        </nav>

        <DedicationSection locale={locale} />

        <nav aria-label="More about sections" className="border border-stone-200 bg-stone-50/50">
          <AboutSectionList sections={aboutSections.slice(1)} locale={locale} />
        </nav>

        <PageBottomNav locale={locale} />
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
