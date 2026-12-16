import { describe, expect, it } from "vitest";

import { historyData as en } from "@/lib/content/history/en";
import { historyData as pt } from "@/lib/content/history/pt";
import { getHistoryData, hasHistoryLanguage } from "@/lib/content/history";

/** Every digit run in a value, so a translation can't change a date or figure. */
const numbers = (text: string): string[] => text.match(/\d+/g) ?? [];

/** The emphasis tags in each string of the page prose. */
const tags = (value: unknown): string[] =>
  JSON.stringify(value).match(/<\/?(em|strong)>/g) ?? [];

describe("Portuguese history (spec 041 T-26)", () => {
  it("is registered and loads", async () => {
    expect(hasHistoryLanguage("pt")).toBe(true);
    expect((await getHistoryData("pt"))?.metadata.language).toBe("pt");
  });

  it("keeps the same structure as the English", () => {
    expect(pt.sections).toHaveLength(en.sections.length);
    expect(pt.figures).toHaveLength(en.figures.length);
    expect(pt.timeline).toHaveLength(en.timeline.length);
    expect(pt.iconGridItems).toHaveLength(en.iconGridItems.length);
    expect(pt.statisticsData).toHaveLength(en.statisticsData.length);
    expect(pt.prose.introduction).toHaveLength(en.prose.introduction.length);
    expect(pt.prose.whaling.packetTrade.ships).toHaveLength(
      en.prose.whaling.packetTrade.ships.length
    );
    expect(tags(pt.prose)).toEqual(tags(en.prose));
  });

  it("keeps citations, images and the named people unchanged", () => {
    expect(pt.citations).toBe(en.citations);
    expect(pt.hero.imageSrc).toBe(en.hero.imageSrc);
    expect(pt.sections.map((s) => s.image)).toEqual(
      en.sections.map((s) => s.image)
    );
    expect(pt.figures.slice(0, 2).map((f) => f.name)).toEqual(
      en.figures.slice(0, 2).map((f) => f.name)
    );
  });

  it("uses the same numbers as the English in every block", () => {
    // Grouping (250,000 → 250 000; ~6,000 → ~6000) and the decimal comma
    // (62.5 → 62,5) don't change digit runs once separators are dropped.
    // Centuries are spelt differently: "18th century" and "1700s" in English,
    // "século XVIII" in Portuguese, so English ordinals and decades are left out.
    const digits = (value: unknown) =>
      numbers(
        JSON.stringify(value)
          .replace(/(\d)[, ](\d{3})/g, "$1$2")
          .replace(/\b\d+(st|nd|rd|th)\b|\b\d+s\b/g, "")
      );
    const sorted = (list: string[]) => [...list].sort();
    for (const key of [
      "prose",
      "sections",
      "figures",
      "timeline",
      "iconGridItems",
      "statisticsData",
    ] as const) {
      expect({ key, digits: sorted(digits(pt[key])) }).toEqual({
        key,
        digits: sorted(digits(en[key])),
      });
    }
  });

  it("uses only flat, closed <em> and <strong> tags, which RichText can render", () => {
    // RichText renders one level of the two tags; anything else shows as typed.
    const strings = (value: unknown): string[] =>
      typeof value === "string"
        ? [value]
        : Array.isArray(value)
          ? value.flatMap(strings)
          : value && typeof value === "object"
            ? Object.values(value).flatMap(strings)
            : [];
    for (const data of [en, pt]) {
      for (const text of strings(data.prose)) {
        const rest = text.replace(/<(em|strong)>[^<]*<\/\1>/g, "");
        expect({ text, rest: /<\/?(em|strong)>/.test(rest) }).toEqual({
          text,
          rest: false,
        });
      }
    }
  });
});
