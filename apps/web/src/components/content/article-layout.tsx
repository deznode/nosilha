"use client";

import { ReactNode } from "react";
import { clsx } from "clsx";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  CONTENT_LANGUAGES,
  HTML_LANG,
  enabledLocales,
  type Locale,
} from "@/i18n/config";
import { PrintPageWrapper } from "@/components/ui/print-page-wrapper";
import { BackToTopButton } from "@/components/ui/back-to-top-button";
import { PageHeader } from "@/components/ui/page-header";
import { LANGUAGE_NAMES, type Language } from "@/lib/content/translations";
import { RelatedArticles, RelatedArticleData } from "./related-articles";

interface ArticleLayoutProps {
  title: string;
  description: string;
  publishDate: string;
  author: string;
  category: string;
  tags: string[];
  children: ReactNode;
  // Language switcher props
  slug: string;
  availableLanguages?: Language[];
  currentLanguage?: Language;
  isFallback?: boolean;
  requestedLanguage?: Language;
  relatedArticles?: RelatedArticleData[];
}

export function ArticleLayout({
  title,
  description,
  publishDate,
  author,
  category,
  tags,
  children,
  slug,
  availableLanguages = [],
  currentLanguage = "en",
  isFallback = false,
  requestedLanguage,
  relatedArticles = [],
}: ArticleLayoutProps) {
  const format = useFormatter();
  const t = useTranslations("article");
  const locale = useLocale() as Locale;
  // Only languages with an address get a link; each links to the same path in it.
  const languageLinks = availableLanguages.flatMap((lang) => {
    const target = enabledLocales().find(
      (candidate) => CONTENT_LANGUAGES[candidate] === lang
    );
    return target ? [{ lang, locale: target }] : [];
  });
  return (
    <PrintPageWrapper>
      <article
        className="mx-auto max-w-4xl px-4 py-8"
        lang={isFallback ? currentLanguage : undefined}
        data-pagefind-body
        data-pagefind-meta={`title:${title}, category:${category}`}
        data-pagefind-filter={`category:${category}, language:${currentLanguage}`}
      >
        {/* Fallback indicator */}
        {isFallback && requestedLanguage && (
          <div
            className="border-sobrado-ochre/30 bg-sobrado-ochre/10 mb-6 rounded-lg border p-4"
            lang={HTML_LANG[locale]}
          >
            <p className="text-sobrado-ochre text-sm">
              {t("fallback", {
                requested: requestedLanguage,
                shown: currentLanguage,
              })}
            </p>
          </div>
        )}

        {/* Article header */}
        <PageHeader title={title} subtitle={description} />

        {/* Article metadata */}
        <div className="text-muted mb-8 flex flex-wrap gap-4 text-sm">
          <span>
            {t("published", {
              date: format.dateTime(new Date(publishDate), "longDate"),
            })}
          </span>
          <span>{t("by", { author })}</span>
          <span className="capitalize">{t("category", { category })}</span>
        </div>

        {/* Tags */}
        <div className="mb-8 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="bg-ocean-blue/10 text-ocean-blue rounded-full px-3 py-1 text-sm"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Language switcher: path links, one per language with an address */}
        {languageLinks.length > 1 && (
          <div className="mb-8 flex gap-2">
            {languageLinks.map(({ lang, locale: target }) => (
              <Link
                key={lang}
                href={`/${category}/${slug}`}
                locale={target}
                hrefLang={HTML_LANG[target]}
                lang={HTML_LANG[target]}
                className={clsx(
                  "rounded px-3 py-1.5 text-sm font-medium transition-colors",
                  lang === currentLanguage
                    ? "bg-ocean-blue text-white"
                    : "bg-surface-alt text-body hover:bg-surface"
                )}
                aria-current={lang === currentLanguage ? "page" : undefined}
              >
                {LANGUAGE_NAMES[lang]}
              </Link>
            ))}
          </div>
        )}

        {/* Article content */}
        <div className="prose prose-lg dark:prose-invert max-w-none">
          {children}
        </div>

        {/* Related Articles */}
        <RelatedArticles articles={relatedArticles} />

        <BackToTopButton />
      </article>
    </PrintPageWrapper>
  );
}
