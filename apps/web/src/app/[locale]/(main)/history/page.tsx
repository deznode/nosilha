import { getLocale, getTranslations } from "next-intl/server";
import { withLocaleMetadata, localizedUrl } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { cacheLife } from "next/cache";

// UI Components
import { Link } from "@/i18n/navigation";
import { PageMessages } from "@/i18n/page-messages";
import { CONTENT_LANGUAGES, type Locale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/page-header";
import { BackToTopButton } from "@/components/ui/back-to-top-button";
import { ImageHeroSection } from "@/components/ui/image-hero-section";
import { CitationSection } from "@/components/ui/citation-section";
import { ImageWithCourtesy } from "@/components/ui/image-with-courtesy";
import { PrintPageWrapper } from "@/components/ui/print-page-wrapper";
import { EnglishOnlyNotice } from "@/components/ui/english-only-notice";
import { ContentActionToolbar } from "@/components/content/content-action-toolbar";

// Content Components
import { ThematicSections } from "@/components/content/thematic-sections";
import { HistoricalFigures } from "@/components/content/historical-figures";
import { HistoricalTimeline } from "@/components/content/historical-timeline";
import { IconGrid } from "@/components/content/icon-grid";
import { StatisticsGrid } from "@/components/content/statistics-grid";
import { CalloutBox } from "@/components/content/callout-box";
import { Card as ContentCard, CardGrid } from "@/components/content/card";
import { Section } from "@/components/content/section";
import { TwoColumnGrid } from "@/components/content/two-column-grid";
import { SectionTitle } from "@/components/content/section-title";
import { RichText } from "@/components/content/rich-text";

// Content loader
import {
  getHistoryData,
  getAvailableHistoryLanguages,
  hasHistoryLanguage,
} from "@/lib/content/history";
import { getBestLanguage, type Language } from "@/lib/content/translations";
import type { ProseCard } from "@/lib/content/history/types";

// Content ID for reactions
const HISTORY_PAGE_CONTENT_ID = "11111111-2222-4333-8444-555555555555";

/**
 * The content language this locale reads, falling back to English while the
 * locale has no history file. The locale comes from the address only (FR-007).
 */
function historyLanguage(locale: Locale): Language | null {
  return getBestLanguage(
    CONTENT_LANGUAGES[locale] as Language,
    getAvailableHistoryLanguages()
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await getLocale()) as Locale;
  const lang = historyLanguage(locale);
  const [data, t] = await Promise.all([
    lang ? getHistoryData(lang) : null,
    getTranslations("metadata.history"),
  ]);

  if (!data) {
    return { title: t("notFound") };
  }

  const { metadata } = data;

  return withLocaleMetadata(
    {
      title: t("title", { title: metadata.title }),
      description: metadata.description,
      keywords: metadata.keywords,
      openGraph: {
        title: metadata.openGraph?.title || metadata.title,
        description: metadata.openGraph?.description || metadata.description,
        type: "article",
        publishedTime: metadata.publishDate,
        modifiedTime: metadata.updatedDate,
        authors: [metadata.author],
        tags: metadata.tags,
        images: metadata.openGraph?.images,
      },
      twitter: {
        card: "summary_large_image",
        title: metadata.title,
        description: metadata.description,
      },
    },
    {
      path: "/history",
      locale,
      hasPortuguese: hasHistoryLanguage("pt"),
    }
  );
}

export default async function HistoryPage() {
  "use cache";
  cacheLife("longLived");

  const locale = (await getLocale()) as Locale;
  const lang = historyLanguage(locale);
  const data = lang ? await getHistoryData(lang) : null;

  if (!data) {
    notFound();
  }

  const t = await getTranslations("contentActions.reactions");
  const isFallback = lang !== CONTENT_LANGUAGES[locale];

  const {
    hero,
    prose,
    sections,
    figures,
    timeline,
    citations,
    iconGridItems,
    statisticsData,
  } = data;

  return (
    <PageMessages
      namespaces={[
        "common",
        "contentActions",
        "identify.suggestImprovement",
        "validation",
      ]}
    >
      <PrintPageWrapper>
        {/* Outer wrapper: -mt-16 pulls content up behind fixed header for transparent navbar effect */}
        <div className="relative -mt-16 font-sans">
          {/* Image Hero - extends behind transparent header */}
          <div className="relative h-[45vh] max-h-[600px] w-full overflow-hidden sm:h-[65vh]">
            <ImageHeroSection
              imageSrc={hero.imageSrc}
              imageAlt={prose.page.heroImageAlt}
              heightClass="h-full"
            />
          </div>

          {/* Content section with background - starts below hero */}
          <div className="bg-surface" lang={isFallback ? "en" : undefined}>
            <div className="mx-auto max-w-screen-xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8">
              {isFallback && <EnglishOnlyNotice className="mb-8" />}
              <PageHeader
                title={prose.page.title}
                subtitle={prose.page.subtitle}
              />

              {/* Content Action Toolbar */}
              <ContentActionToolbar
                contentId={HISTORY_PAGE_CONTENT_ID}
                contentSlug="history-heritage"
                contentTitle={prose.page.toolbarTitle}
                contentUrl={localizedUrl("/history", locale)}
                contentType="Page"
                showOnScroll={true}
                scrollThreshold={250}
                reactions={[
                  {
                    id: "LOVE",
                    emoji: "❤️",
                    count: 0,
                    isSelected: false,
                    ariaLabel: t("love"),
                  },
                  {
                    id: "CELEBRATE",
                    emoji: "🎉",
                    count: 0,
                    isSelected: false,
                    ariaLabel: t("celebrate"),
                  },
                  {
                    id: "INSIGHTFUL",
                    emoji: "💡",
                    count: 0,
                    isSelected: false,
                    ariaLabel: t("insightful"),
                  },
                  {
                    id: "SUPPORT",
                    emoji: "👏",
                    count: 0,
                    isSelected: false,
                    ariaLabel: t("support"),
                  },
                ]}
                isAuthenticated={true}
              />

              {/* Introduction Section */}
              <Section variant="card" className="mt-16">
                <div className="mx-auto max-w-4xl">
                  {prose.introduction.map((paragraph, index) => (
                    <p
                      key={index}
                      className={
                        index === 0
                          ? "text-text-secondary mb-6 text-lg"
                          : index < prose.introduction.length - 1
                            ? "text-text-secondary mb-6"
                            : "text-text-secondary"
                      }
                    >
                      <RichText text={paragraph} />
                    </p>
                  ))}
                </div>
              </Section>

              {/* Geological Origins & Settlement */}
              <Section variant="card" className="mt-16">
                <h3 className="text-text-primary mb-6 font-serif text-2xl font-bold">
                  {prose.origins.title}
                </h3>
                <p className="text-text-secondary mb-8 text-center italic">
                  {prose.origins.lead}
                </p>

                <TwoColumnGrid className="mb-8">
                  {prose.origins.columns.map((column) => (
                    <div key={column.title}>
                      <h4 className="text-text-primary mb-3 text-lg font-semibold">
                        {column.title}
                      </h4>
                      <Paragraphs paragraphs={column.paragraphs} />
                    </div>
                  ))}
                </TwoColumnGrid>

                <CalloutBox
                  title={prose.origins.callout.title}
                  variant="ocean-valley"
                >
                  <RichText text={prose.origins.callout.body} />
                </CalloutBox>
              </Section>

              {/* Thematic Sections - Data Driven */}
              <ThematicSections
                sections={sections}
                sectionTitle={prose.chaptersTitle}
              />

              {/* Whaling & Maritime Heritage */}
              <Section variant="default" className="mt-16">
                <SectionTitle centered>{prose.whaling.title}</SectionTitle>

                <ContentCard className="mb-8">
                  <TwoColumnGrid>
                    <div>
                      <h4 className="text-text-primary mb-4 font-serif text-xl font-bold">
                        {prose.whaling.feature.title}
                      </h4>
                      <Paragraphs
                        paragraphs={prose.whaling.feature.paragraphs}
                      />
                    </div>
                    <div className="relative aspect-video w-full">
                      <ImageWithCourtesy
                        src="/images/history/whaling-heritage3.jpg"
                        alt={prose.whaling.feature.imageAlt}
                        fill
                        className="rounded-lg object-cover object-top"
                      />
                    </div>
                  </TwoColumnGrid>
                </ContentCard>

                <CardGrid columns={2}>
                  <ContentCard>
                    <h4 className="text-text-primary mb-3 text-lg font-semibold">
                      {prose.whaling.packetTrade.title}
                    </h4>
                    <p className="text-text-secondary mb-3">
                      <RichText text={prose.whaling.packetTrade.body} />
                    </p>
                    <ul className="text-text-secondary space-y-1 text-sm">
                      {prose.whaling.packetTrade.ships.map((ship) => (
                        <li key={ship.name}>
                          • <strong>{ship.name}:</strong> {ship.text}
                        </li>
                      ))}
                    </ul>
                  </ContentCard>

                  <ProseCardView card={prose.whaling.lifeline} />
                </CardGrid>

                <CalloutBox
                  title={prose.whaling.callout.title}
                  variant="valley-ocean"
                  className="mt-8"
                >
                  <RichText text={prose.whaling.callout.body} />
                </CalloutBox>
              </Section>

              {/* Living Traditions - Data Driven Icon Grid */}
              <IconGrid
                title={prose.traditionsTitle}
                items={iconGridItems}
                columns={3}
              />

              {/* Historical Figures - Data Driven */}
              <HistoricalFigures
                figures={figures}
                title={prose.figuresSection.title}
                subtitle={prose.figuresSection.subtitle}
                exploreLink="/people"
                exploreLinkText={prose.figuresSection.linkText}
              />

              {/* Timeline - Data Driven */}
              <HistoricalTimeline
                events={timeline}
                title={prose.timelineTitle}
              />

              {/* Contemporary Brava Section */}
              <Section variant="default" className="mt-16">
                <SectionTitle centered>{prose.contemporary.title}</SectionTitle>

                <CardGrid columns={2} className="mb-8">
                  {prose.contemporary.cards.map((card) => (
                    <ProseCardView key={card.title} card={card} />
                  ))}
                </CardGrid>

                {/* Statistics Grid - Data Driven */}
                <StatisticsGrid statistics={statisticsData} />

                <CalloutBox
                  title={prose.contemporary.callout.title}
                  variant="pink-yellow"
                  className="mt-8"
                >
                  <RichText text={prose.contemporary.callout.body} />
                </CalloutBox>
              </Section>

              {/* Explore Further */}
              <Section variant="default" className="mt-16 text-center">
                <h3 className="text-text-primary mb-4 font-serif text-2xl font-bold">
                  {prose.explore.title}
                </h3>
                <p className="text-text-secondary mb-6 text-lg">
                  {prose.explore.body}
                </p>
                <div className="flex flex-col justify-center gap-4 sm:flex-row">
                  <Link
                    href="/settlements"
                    className="bg-ocean-blue hover:bg-ocean-blue/90 focus-visible:ring-ocean-blue shadow-subtle inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-semibold text-white transition-all duration-200 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                  >
                    {prose.explore.landmarksLink}
                  </Link>
                  <Link
                    href="/map"
                    className="text-basalt-600 focus-visible:ring-ocean-blue dark:border-basalt-600 dark:hover:bg-basalt-800 inline-flex items-center justify-center rounded-lg border border-mist-200 px-6 py-3 text-base font-semibold transition-all duration-200 hover:scale-[1.02] hover:bg-mist-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:text-mist-200"
                  >
                    {prose.explore.mapLink}
                  </Link>
                </div>
              </Section>

              {/* Citation Section */}
              <div className="break-inside-avoid">
                <CitationSection citations={citations} />
              </div>

              <BackToTopButton />
            </div>
          </div>
        </div>
      </PrintPageWrapper>
    </PageMessages>
  );
}

/** Paragraphs spaced as in a column: `mb-4` on all but the last. */
function Paragraphs({ paragraphs }: { paragraphs: string[] }) {
  return paragraphs.map((paragraph, index) => (
    <p
      key={index}
      className={
        index < paragraphs.length - 1
          ? "text-text-secondary mb-4"
          : "text-text-secondary"
      }
    >
      <RichText text={paragraph} />
    </p>
  ));
}

/** A card with a main paragraph and an optional smaller note. */
function ProseCardView({ card }: { card: ProseCard }) {
  return (
    <ContentCard>
      <h4 className="text-text-primary mb-3 text-lg font-semibold">
        {card.title}
      </h4>
      <p className="text-text-secondary mb-3">
        <RichText text={card.body} />
      </p>
      {card.note && (
        <p className="text-text-secondary text-sm">
          <RichText text={card.note} />
        </p>
      )}
    </ContentCard>
  );
}
