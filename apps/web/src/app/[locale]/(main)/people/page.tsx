import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { PeopleGrid } from "@/components/pages/people-grid";
import { PageMessages } from "@/i18n/page-messages";
import type { Locale } from "@/i18n/config";
import { pages } from "@/.velite";
import { listArticles } from "@/lib/content/articles";
import { withLocaleMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("people");
  return withLocaleMetadata(
    { title: t("title"), description: t("subtitle") },
    { path: "/people", locale: await getLocale() }
  );
}

export default async function PeoplePage() {
  "use cache";
  cacheLife("longLived");
  const t = await getTranslations("people");
  // Each person once, in the page's language where a translation exists (FR-007)
  const peoplePages = listArticles(
    pages,
    "people",
    (await getLocale()) as Locale
  )
    .filter((p) => !p.draft)
    .sort(
      (a, b) =>
        new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime()
    );

  return (
    <PageMessages namespaces={["people"]}>
      <div className="bg-background-secondary min-h-screen font-sans">
        <div className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8">
          <PageHeader
            title={t("title")}
            subtitle={t("subtitle")}
            size="compact"
          />

          <PeopleGrid people={peoplePages} />
        </div>
      </div>
    </PageMessages>
  );
}
