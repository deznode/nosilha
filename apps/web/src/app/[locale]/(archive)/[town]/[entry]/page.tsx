import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";

import { PageMessages } from "@/i18n/page-messages";
import { PlaceRecord } from "@/components/place-record/place-record";
import {
  getEntries,
  getEntryBySlug,
  getMediaByEntry,
  getTownStatusSummary,
} from "@/lib/api";
import { generatePageMetadata } from "@/lib/metadata";
import { belongsToSettlement } from "@/lib/place-path";
import { isReservedSlug } from "@/lib/reserved-slugs";

/**
 * Blocking rather than streaming a shell: a record under the wrong settlement, or one
 * that does not exist, must answer 404 rather than 200 with a 404 page inside it.
 * FR-013's last criterion is a status code, not a rendering.
 */
export const instant = false;

const SIBLING_PAGE_SIZE = 100;

interface PlacePageProps {
  params: Promise<{ town: string; entry: string }>;
}

export async function generateMetadata({
  params,
}: PlacePageProps): Promise<Metadata> {
  const { town: townSlug, entry: slug } = await params;
  if (isReservedSlug(townSlug)) return {};

  // The summaries apply the same ownership test the page does. Without it a record
  // served under the wrong settlement would still emit its title and its OG image,
  // so a URL that 404s would be indexed under the record's own name.
  const [entry, summaries] = await Promise.all([
    getEntryBySlug(slug).catch(() => undefined),
    getTownStatusSummary().catch(() => []),
  ]);
  if (!entry) return {};
  const town = summaries.find((item) => item.slug === townSlug);
  if (!town || !belongsToSettlement(entry, town)) return {};
  const t = await getTranslations("metadata.entry");

  return generatePageMetadata({
    title: entry.name,
    description: entry.description?.trim() || t("about", { name: entry.name }),
    path: `/${town.slug}/${entry.slug}`,
    locale: await getLocale(),
    keywords: [entry.name, entry.category, "Brava Island", "Cape Verde"],
  });
}

export default async function PlacePage({ params }: PlacePageProps) {
  const { town, entry } = await params;
  if (isReservedSlug(town)) notFound();

  const page = await cachedPlaceRecord(town, entry);
  return (
    <PageMessages namespaces={["common", "map.engine"]}>{page}</PageMessages>
  );
}

async function cachedPlaceRecord(townSlug: string, entrySlug: string) {
  "use cache";
  cacheLife("entry");
  cacheTag("towns");
  cacheTag("directory");
  cacheTag("gallery");

  const [entry, summaries] = await Promise.all([
    getEntryBySlug(entrySlug),
    getTownStatusSummary(),
  ]);
  if (!entry) notFound();

  const town = summaries.find((item) => item.slug === townSlug);
  if (!town) notFound();

  // One record has one settlement. Serving it under a second URL would split its
  // links and its search ranking between two addresses for the same thing.
  if (!belongsToSettlement(entry, town)) notFound();

  // Not caught: a failed read here would print "None yet" over a record that has
  // photographs, which is the one thing this page must never say wrongly.
  const [photographs, townEntries] = await Promise.all([
    getMediaByEntry(entry.id),
    town.id
      ? getEntries({ townId: town.id, size: SIBLING_PAGE_SIZE })
      : Promise.resolve(null),
  ]);

  return (
    <PlaceRecord
      entry={entry}
      townSlug={townSlug}
      photographs={photographs}
      siblings={(townEntries?.items ?? []).filter(
        (item) => item.id !== entry.id
      )}
    />
  );
}
