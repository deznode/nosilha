import crypto from "crypto";

/**
 * Supported languages in the platform
 */
export const SUPPORTED_LANGUAGES = ["en", "pt", "kea", "fr"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * Language display names
 */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  pt: "Português",
  kea: "Kriolu",
  fr: "Français",
};

/**
 * Fallback chains for missing translations
 * KEA → PT → EN
 * FR → EN
 * PT → EN
 */
export const FALLBACK_CHAINS: Record<Language, Language[]> = {
  kea: ["pt", "en"],
  fr: ["en"],
  pt: ["en"],
  en: [],
};

/**
 * Translation status types
 */
export type TranslationStatus = "current" | "outdated" | "missing";

/**
 * Translation metadata for an article
 */
export interface TranslationInfo {
  language: Language;
  status: TranslationStatus;
  sourceHash?: string;
  translationHash?: string;
  lastUpdated?: string;
}

/**
 * Article with translation information
 */
export interface TranslatableArticle {
  slug: string;
  language: Language;
  title: string;
  content: string;
  sourceHash?: string;
  updatedDate?: string;
}

/**
 * Generate a hash of content for change detection
 */
export function generateContentHash(content: string): string {
  return crypto.createHash("sha256").update(content).digest("hex").slice(0, 16);
}

/**
 * Get the best available language for an article
 * following fallback chains
 */
export function getBestLanguage(
  requestedLang: Language,
  availableLanguages: Language[]
): Language | null {
  // Check if requested language is available
  if (availableLanguages.includes(requestedLang)) {
    return requestedLang;
  }

  // Follow fallback chain
  const fallbacks = FALLBACK_CHAINS[requestedLang];
  for (const fallback of fallbacks) {
    if (availableLanguages.includes(fallback)) {
      return fallback;
    }
  }

  // Last resort: return English if available
  if (availableLanguages.includes("en")) {
    return "en";
  }

  // Return first available language
  return availableLanguages[0] || null;
}

/**
 * Check if a translation is outdated compared to source
 */
export function isTranslationOutdated(
  sourceHash: string,
  translationSourceHash?: string
): boolean {
  if (!translationSourceHash) {
    return true; // No source hash means we can't verify
  }
  return sourceHash !== translationSourceHash;
}

/**
 * Get translation status for all languages of an article
 */
export function getTranslationStatus(
  articles: TranslatableArticle[],
  slug: string
): TranslationInfo[] {
  const articlesByLang = articles.filter((a) => a.slug === slug);
  const englishArticle = articlesByLang.find((a) => a.language === "en");
  const sourceHash = englishArticle
    ? generateContentHash(englishArticle.content)
    : undefined;

  return SUPPORTED_LANGUAGES.map((lang) => {
    const article = articlesByLang.find((a) => a.language === lang);

    if (!article) {
      return {
        language: lang,
        status: "missing" as TranslationStatus,
      };
    }

    // English is always current (it's the source)
    if (lang === "en") {
      return {
        language: lang,
        status: "current" as TranslationStatus,
        sourceHash,
        translationHash: sourceHash,
        lastUpdated: article.updatedDate,
      };
    }

    // Check if translation is current
    const translationHash = generateContentHash(article.content);
    const status: TranslationStatus =
      sourceHash && article.sourceHash && article.sourceHash !== sourceHash
        ? "outdated"
        : "current";

    return {
      language: lang,
      status,
      sourceHash: article.sourceHash,
      translationHash,
      lastUpdated: article.updatedDate,
    };
  });
}

/**
 * Group articles by slug for translation management
 */
export function groupArticlesBySlug<
  T extends { slug: string; language: string },
>(articles: T[]): Map<string, T[]> {
  const grouped = new Map<string, T[]>();

  for (const article of articles) {
    const existing = grouped.get(article.slug) || [];
    existing.push(article);
    grouped.set(article.slug, existing);
  }

  return grouped;
}

/**
 * Calculate translation coverage percentage
 */
export function calculateTranslationCoverage(
  statuses: TranslationInfo[]
): number {
  const total = statuses.length;
  const translated = statuses.filter((s) => s.status !== "missing").length;
  return Math.round((translated / total) * 100);
}

/**
 * Get articles that need translation or update
 */
export function getArticlesNeedingAttention(
  allStatuses: Map<string, TranslationInfo[]>
): { slug: string; language: Language; status: TranslationStatus }[] {
  const needsAttention: {
    slug: string;
    language: Language;
    status: TranslationStatus;
  }[] = [];

  allStatuses.forEach((statuses, slug) => {
    statuses.forEach((status) => {
      if (status.status === "missing" || status.status === "outdated") {
        needsAttention.push({
          slug,
          language: status.language,
          status: status.status,
        });
      }
    });
  });

  return needsAttention;
}
