/**
 * Type definitions for the History page content
 *
 * These types define the structure of translated content for the history page.
 * Content is stored in TypeScript files (en.ts, pt.ts, etc.) instead of MDX
 * because the page is primarily structured data rather than prose content.
 */

import type {
  TimelineEvent,
  HistoricalFigure,
  ThematicSection,
} from "@/components/content";

/**
 * Hero section configuration for the image header
 */
export interface Hero {
  imageSrc: string;
  title: string;
  subtitle: string;
}

/**
 * Academic citation for source attribution
 * Must match Citation in @/components/ui/citation-section.tsx
 */
export interface Citation {
  source: string;
  author: string;
  year: number;
  url?: string;
}

/**
 * Icon grid item for the "Living Traditions" section
 * Must match IconGridItem in @/components/content/icon-grid.tsx
 */
export interface IconGridItem {
  icon: "musical-note" | "book-open" | "globe-alt";
  title: string;
  description: string;
  iconColor?:
    "ocean-blue" | "valley-green" | "bougainvillea-pink" | "sobrado-ochre";
}

/**
 * Statistic item for the statistics grid
 * Must match Statistic in @/components/content/statistics-grid.tsx
 */
export interface Statistic {
  value: string;
  label: string;
  description: string;
  color:
    | "ocean-blue"
    | "valley-green"
    | "bougainvillea-pink"
    | "sobrado-ochre"
    | "sunny-yellow";
}

/**
 * Page metadata for SEO and display
 */
export interface HistoryPageMetadata {
  title: string;
  description: string;
  publishDate: string;
  updatedDate: string;
  author: string;
  category: string;
  tags: string[];
  language: string;
  slug: string;
  keywords?: string;
  openGraph?: {
    title: string;
    description: string;
    images?: string[];
  };
}

/**
 * Running text may carry `<em>` and `<strong>` tags, rendered by `RichText`.
 * Nothing else is parsed: other markup shows as typed.
 */
export type RichString = string;

export interface Callout {
  title: string;
  body: RichString;
}

/** A card with a main paragraph and an optional smaller note under it. */
export interface ProseCard {
  title: string;
  body: RichString;
  note?: RichString;
}

/**
 * The page's own text: headings, the long-form chapters between the data-driven
 * blocks, and the labels the page passes to shared components.
 */
export interface HistoryProse {
  page: {
    title: string;
    subtitle: string;
    heroImageAlt: string;
    /** Shared and suggested-edit title for the content toolbar. */
    toolbarTitle: string;
  };
  introduction: RichString[];
  origins: {
    title: string;
    lead: string;
    columns: { title: string; paragraphs: RichString[] }[];
    callout: Callout;
  };
  chaptersTitle: string;
  whaling: {
    title: string;
    feature: { title: string; paragraphs: RichString[]; imageAlt: string };
    packetTrade: {
      title: string;
      body: RichString;
      ships: { name: string; text: string }[];
    };
    lifeline: ProseCard;
    callout: Callout;
  };
  traditionsTitle: string;
  figuresSection: { title: string; subtitle: string; linkText: string };
  timelineTitle: string;
  contemporary: {
    title: string;
    cards: ProseCard[];
    callout: Callout;
  };
  explore: {
    title: string;
    body: string;
    landmarksLink: string;
    mapLink: string;
  };
}

/**
 * Complete history page data structure
 */
export interface HistoryPageData {
  metadata: HistoryPageMetadata;
  hero: Hero;
  prose: HistoryProse;
  sections: ThematicSection[];
  figures: HistoricalFigure[];
  timeline: TimelineEvent[];
  citations: Citation[];
  iconGridItems: IconGridItem[];
  statisticsData: Statistic[];
}

// Re-export types from components for convenience
export type { TimelineEvent, HistoricalFigure, ThematicSection };
