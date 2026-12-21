import { getLocale, getTranslations } from "next-intl/server";
import { withLocaleMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Article } from "@/components/content/article";
import { PageMessages } from "@/i18n/page-messages";
import type { Locale } from "@/i18n/config";
import { resolveArticle } from "@/lib/content/articles";
import type { Language } from "@/lib/content/translations";
import { pages } from "@/.velite";

const CATEGORY = "people";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const slugs = new Set(
    pages.filter((p) => p.category === CATEGORY).map((page) => page.slug)
  );
  return [...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("metadata.article");
  const article = resolveArticle(pages, CATEGORY, slug, locale);

  if (!article) {
    return { title: t("notFound") };
  }

  const { page } = article;

  return withLocaleMetadata(
    {
      title: t("peopleTitle", { title: page.title }),
      description: page.description,
      openGraph: {
        title: page.title,
        description: page.description,
        type: "article",
        publishedTime: page.publishDate,
        modifiedTime: page.updatedDate,
        authors: [page.author],
        tags: page.tags,
        images: page.coverImage ? [page.coverImage] : [],
      },
      twitter: {
        card: "summary_large_image",
        title: page.title,
        description: page.description,
        images: page.coverImage ? [page.coverImage] : [],
      },
    },
    {
      path: `/${CATEGORY}/${slug}`,
      locale,
      hasPortuguese: article.hasPortuguese,
    }
  );
}

export default async function PeopleArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const page = await cachedArticle(slug);
  return <PageMessages namespaces={["article", "common"]}>{page}</PageMessages>;
}

async function cachedArticle(slug: string) {
  "use cache";
  cacheLife("content");

  const article = resolveArticle(
    pages,
    CATEGORY,
    slug,
    (await getLocale()) as Locale
  );
  if (!article) {
    notFound();
  }

  const { page } = article;

  return (
    <Article
      slug={page.slug}
      title={page.title}
      description={page.description}
      publishDate={page.publishDate}
      updatedDate={page.updatedDate}
      author={page.author}
      category={page.category}
      tags={page.tags}
      coverImage={page.coverImage}
      code={page.content}
      language={page.language as Language}
      availableLanguages={article.availableLanguages}
      isFallback={article.isFallback}
      requestedLanguage={
        article.isFallback ? article.requestedLanguage : undefined
      }
      relatedArticles={article.relatedArticles}
    />
  );
}
