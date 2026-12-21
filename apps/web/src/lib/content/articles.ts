import { CONTENT_LANGUAGES, type Locale } from "@/i18n/config";
import type { RelatedArticleData } from "@/components/content/related-articles";
import { getBestLanguage, type Language } from "./translations";

/** The fields of a Velite page this module reads. */
export interface ArticleSource {
  slug: string;
  category: string;
  language: string;
  title: string;
  description: string;
  coverImage?: string;
  relatedArticles?: string[];
}

/** The content language (`language` in MDX frontmatter) a routed locale reads. */
export function contentLanguage(locale: Locale): Language {
  return CONTENT_LANGUAGES[locale] as Language;
}

/**
 * One version of an article: the requested language where it exists, else the next
 * language in its fallback chain (`getBestLanguage`).
 */
export function pickVersion<T extends ArticleSource>(
  versions: T[],
  language: Language
): T | undefined {
  const best = getBestLanguage(
    language,
    versions.map((version) => version.language as Language)
  );
  return versions.find((version) => version.language === best);
}

/** Each slug in `category` once, in the locale's language where it exists. */
export function listArticles<T extends ArticleSource>(
  pages: T[],
  category: string,
  locale: Locale
): T[] {
  const inCategory = pages.filter((page) => page.category === category);
  const slugs = [...new Set(inCategory.map((page) => page.slug))];
  return slugs
    .map((slug) =>
      pickVersion(
        inCategory.filter((page) => page.slug === slug),
        contentLanguage(locale)
      )
    )
    .filter((page): page is T => page !== undefined);
}

export interface ResolvedArticle<T extends ArticleSource> {
  page: T;
  /** Languages the article is written in, whether routed or not. */
  availableLanguages: Language[];
  /** The page is in another language than the locale reads. */
  isFallback: boolean;
  requestedLanguage: Language;
  /** True when a Portuguese file exists, so the page has a Portuguese alternate. */
  hasPortuguese: boolean;
  relatedArticles: RelatedArticleData[];
}

/**
 * The article at `/{category}/{slug}` for a locale. The language comes from the
 * address only (spec 041 FR-007): no query string, cookie or header is read.
 */
export function resolveArticle<T extends ArticleSource>(
  pages: T[],
  category: string,
  slug: string,
  locale: Locale
): ResolvedArticle<T> | null {
  const requestedLanguage = contentLanguage(locale);
  const versions = pages.filter(
    (page) => page.category === category && page.slug === slug
  );
  const page = pickVersion(versions, requestedLanguage);
  if (!page) return null;

  const relatedArticles = (page.relatedArticles ?? [])
    .map((relatedSlug) =>
      pickVersion(
        pages.filter((candidate) => candidate.slug === relatedSlug),
        requestedLanguage
      )
    )
    .filter((related): related is T => related !== undefined)
    .map((related) => ({
      slug: related.slug,
      title: related.title,
      description: related.description,
      coverImage: related.coverImage,
      category: related.category,
      language: related.language,
    }));

  return {
    page,
    availableLanguages: versions.map((version) => version.language as Language),
    isFallback: page.language !== requestedLanguage,
    requestedLanguage,
    hasPortuguese: versions.some((version) => version.language === "pt"),
    relatedArticles,
  };
}
