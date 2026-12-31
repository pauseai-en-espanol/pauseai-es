import type { SiteLanguage } from '@backoffice/domain/languages';

import { ORIGINAL_LANGUAGE } from '@backoffice/domain/languages';
import { homeInWords } from '@backoffice/domain/short-texts';

import { siteHome, type SiteHomePage, siteTexts } from '@/backoffice/client';

/** The home page as it's read in a language: each block in it once all its words are, and until then in Spanish. */
export const homeReadIn = async (language: SiteLanguage): Promise<SiteHomePage> => {
  const home = await siteHome();
  if (language === ORIGINAL_LANGUAGE) {
    return home;
  }
  const { blocks, feeds } = homeInWords(home.blocks, home.feeds, await siteTexts(language));
  const hero = blocks.find((block) => block.type === 'hero');
  return {
    ...home,
    blocks,
    feeds,
    ...(hero && { title: hero.title, lead: hero.lead }),
  };
};
