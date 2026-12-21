import { describe, expect, it } from "vitest";

import {
  listArticles,
  pickVersion,
  resolveArticle,
  type ArticleSource,
} from "@/lib/content/articles";

const page = (
  slug: string,
  language: string,
  extra: Partial<ArticleSource> = {}
): ArticleSource => ({
  slug,
  category: "people",
  language,
  title: `${slug} (${language})`,
  description: `${slug} in ${language}`,
  ...extra,
});

const pages: ArticleSource[] = [
  page("tavares", "en", { relatedArticles: ["grace", "missing"] }),
  page("tavares", "pt", { relatedArticles: ["grace", "missing"] }),
  page("grace", "en"),
  page("brava", "en", { category: "history" }),
];

describe("pickVersion", () => {
  it("returns the requested language when it exists, else English", () => {
    const tavares = pages.filter((p) => p.slug === "tavares");
    expect(pickVersion(tavares, "pt")?.language).toBe("pt");
    expect(pickVersion(tavares, "en")?.language).toBe("en");
    expect(pickVersion([page("grace", "en")], "pt")?.language).toBe("en");
    expect(pickVersion([], "pt")).toBeUndefined();
  });
});

describe("listArticles", () => {
  it("lists each slug once in the locale's language where it exists", () => {
    expect(listArticles(pages, "people", "pt-PT").map((p) => p.title)).toEqual([
      "tavares (pt)",
      "grace (en)",
    ]);
    expect(listArticles(pages, "people", "en").map((p) => p.title)).toEqual([
      "tavares (en)",
      "grace (en)",
    ]);
  });
});

describe("resolveArticle", () => {
  it("serves the Portuguese file under pt-PT and declares the alternate", () => {
    const article = resolveArticle(pages, "people", "tavares", "pt-PT");
    expect(article?.page.language).toBe("pt");
    expect(article?.isFallback).toBe(false);
    expect(article?.hasPortuguese).toBe(true);
    expect(article?.availableLanguages).toEqual(["en", "pt"]);
  });

  it("falls back to English under pt-PT with no Portuguese alternate", () => {
    const article = resolveArticle(pages, "people", "grace", "pt-PT");
    expect(article?.page.language).toBe("en");
    expect(article?.isFallback).toBe(true);
    expect(article?.requestedLanguage).toBe("pt");
    expect(article?.hasPortuguese).toBe(false);
  });

  it("is not a fallback in English", () => {
    const article = resolveArticle(pages, "people", "grace", "en");
    expect(article?.isFallback).toBe(false);
  });

  it("resolves related articles in the locale's language and drops missing ones", () => {
    const article = resolveArticle(pages, "people", "tavares", "pt-PT");
    expect(article?.relatedArticles).toEqual([
      expect.objectContaining({ slug: "grace", language: "en" }),
    ]);
  });

  it("returns null for an unknown slug or the wrong category", () => {
    expect(resolveArticle(pages, "people", "nobody", "en")).toBeNull();
    expect(resolveArticle(pages, "people", "brava", "en")).toBeNull();
  });
});
