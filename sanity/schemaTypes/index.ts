import { SHOW_ABOUT_PHOTOS } from "../features";
import { aboutPage } from "./documents/aboutPage";
import { announcement } from "./documents/announcement";
import { article } from "./documents/article";
import { author } from "./documents/author";
import { category } from "./documents/category";
import { coffeePage } from "./documents/coffeePage";
import { eventsPage } from "./documents/eventsPage";
import { faqPage } from "./documents/faqPage";
import { homePage } from "./documents/homePage";
import { menu } from "./documents/menu";
import { partner } from "./documents/partner";
import { pastEvent } from "./documents/pastEvent";
import { practicalInfo } from "./documents/practicalInfo";
import { testimonial } from "./documents/testimonial";
import { blockContent } from "./objects/blockContent";
import { localeString, localeStringList, localeText } from "./objects/locale";

/**
 * Every type the Studio knows about.
 *
 * A schema type that is not listed here is registered nowhere, and the pages
 * that read it get nothing the client has written. A schema in a folder is not
 * a content model; this array is.
 */
export const schemaTypes = [
  // Hidden until the À propos design is settled (sanity/features.ts).
  ...(SHOW_ABOUT_PHOTOS ? [aboutPage] : []),
  announcement,
  article,
  author,
  category,
  coffeePage,
  eventsPage,
  faqPage,
  homePage,
  menu,
  partner,
  pastEvent,
  practicalInfo,
  testimonial,
  blockContent,
  localeString,
  localeText,
  localeStringList,
];
