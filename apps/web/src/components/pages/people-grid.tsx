"use client";

import { Link } from "@/i18n/navigation";
import { motion } from "framer-motion";
import { useFormatter, useTranslations } from "next-intl";

interface PersonPage {
  slug: string;
  title: string;
  description: string;
  publishDate: string;
  tags: string[];
  category: string;
  language: string;
  draft?: boolean;
}

interface PeopleGridProps {
  people: PersonPage[];
}

export function PeopleGrid({ people }: PeopleGridProps) {
  const format = useFormatter();
  const t = useTranslations("people");
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  if (people.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="py-16 text-center"
      >
        <div className="border-hairline bg-surface rounded-card shadow-subtle mx-auto max-w-2xl border p-8">
          <div className="mb-6">
            <span className="bg-sobrado-ochre/10 text-sobrado-ochre dark:bg-sobrado-ochre/20 inline-block rounded-full px-4 py-2 text-sm font-medium">
              {t("comingSoon")}
            </span>
          </div>
          <h2 className="text-body mb-4 font-serif text-2xl font-bold">
            {t("researchTitle")}
          </h2>
          <p className="text-muted mb-6">{t("researchBody")}</p>
          <p className="text-muted text-sm">
            {t.rich("invite", {
              link: (chunks) => (
                <Link
                  href="/contact"
                  className="text-ocean-blue hover:text-ocean-blue-light underline"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {people.map((page) => (
        <motion.div key={page.slug} variants={itemVariants}>
          <Link
            href={`/people/${page.slug}`}
            className="group bg-surface rounded-card shadow-subtle hover:shadow-lift block h-full overflow-hidden transition-all duration-300 hover:-translate-y-1"
          >
            <div className="p-4">
              <span className="text-muted text-xs">
                {format.dateTime(new Date(page.publishDate), "mediumDate")}
              </span>
              <h3 className="text-body group-hover:text-ocean-blue mt-2 line-clamp-2 font-serif font-semibold transition-colors">
                {page.title}
              </h3>
              <p className="text-muted mt-2 line-clamp-3 text-sm">
                {page.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                {page.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="bg-surface-alt text-muted rounded px-2 py-0.5 text-xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
