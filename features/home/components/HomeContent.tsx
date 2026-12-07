"use client";

import type { ReactNode } from "react";
import type { Bilingual } from "@/constants/copy";
import type { Lang } from "@/features/lang/i18n";
import type { HomeContent as HomeContentData } from "../types";
import { HomeAboutSection } from "./HomeAboutSection";
import { HomeApplySection } from "./HomeApplySection";
import { HomeContactSection } from "./HomeContactSection";
import { HomeCoursesSection } from "./HomeCoursesSection";
import { HomeExamplesSection } from "./HomeExamplesSection";
import { HomeFlowSection } from "./HomeFlowSection";
import { HomeHeroSection } from "./HomeHeroSection";
import { HomePricingSection } from "./HomePricingSection";
import { HomeProblemsSection } from "./HomeProblemsSection";
import { HomeResolutionSection } from "./HomeResolutionSection";

/**
 * Pure content composition kept separate from query state so it can be
 * server-render tested with a prefetched snapshot and reused by the boundary.
 */
export function HomeContentView({
  content,
  lang,
  contactCta,
  emptyLabel,
  notice,
}: {
  content: HomeContentData;
  lang: Lang;
  contactCta: Bilingual;
  emptyLabel: string;
  /** Server-rendered announcement, placed between the hero and the intro. */
  notice?: ReactNode;
}) {
  return (
    <>
      <div data-first-view>
        <HomeHeroSection
          content={content.hero}
          apply={content.apply}
          lang={lang}
        />
      </div>
      {notice}
      <HomeAboutSection content={content.about} lang={lang} emptyLabel={emptyLabel} />
      <HomeProblemsSection content={content.problems} lang={lang} emptyLabel={emptyLabel} />
      <HomePricingSection
        content={content.pricingSummary}
        pricingDetailsLink={content.pricingDetailsLink}
        pricingDetailsLinkMobile={content.pricingDetailsLinkMobile}
        pricingDetailsHref={content.pricingDetailsHref}
        lang={lang}
      />
      <HomeResolutionSection content={content.hero} lang={lang} />
      <HomeCoursesSection
        careCourse={content.careCourse}
        nursingCourse={content.nursingCourse}
        pricingDetailsLink={content.pricingDetailsLink}
        pricingDetailsLinkMobile={content.pricingDetailsLinkMobile}
        pricingDetailsHref={content.pricingDetailsHref}
        lang={lang}
        emptyLabel={emptyLabel}
      />
      <HomeExamplesSection content={content.examples} lang={lang} emptyLabel={emptyLabel} />
      <HomeFlowSection content={content.flow} lang={lang} emptyLabel={emptyLabel} />
      <HomeApplySection content={content.apply} lang={lang} />
      <HomeContactSection
        content={content.contact}
        contactCta={contactCta}
        lang={lang}
      />
    </>
  );
}
