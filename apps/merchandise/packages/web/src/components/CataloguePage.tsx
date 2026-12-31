import { useMemo } from 'react';

import { CARDS, hasShort, type Lang, photoUrl } from '../assets';
import { fill, type Strings } from '../i18n';
import { startingSettings, textLangOf } from '../settings';
import { teePath } from '../share';
import { frontKey, useFronts } from '../thumbs';
import { Link } from './Link';

interface Props {
  /** The designs' fonts are in: until then their text would show in another. */
  ready: boolean;
  t: Strings;
  ui: Lang;
}

/**
 * The home page: every design, as it starts. One card per design, or per
 * person for the portrait designs (their other quotes are options on the
 * tee's page). Each is a link to its tee's page.
 */
export const CataloguePage = ({ ready, t, ui }: Props) => {
  const cards = useMemo(
    () =>
      CARDS.flatMap(({ designs, key }) => {
        const [design] = designs;
        return design ? [{ design, designs, key }] : [];
      }).toSorted((a, b) => a.design.title[ui].localeCompare(b.design.title[ui], ui)),
    [ui],
  );
  const frontOf = (slug: string) => ({ lang: textLangOf(slug, ui), short: false, slug });
  const fronts = useFronts(cards.map(({ design }) => frontOf(design.slug)));

  return (
    <main className="wrap catalogue">
      <div className="lead">
        <h1 tabIndex={-1}>{t.catalogue.title}</h1>
        <p>{t.catalogue.intro}</p>
      </div>
      <ul className="shelf">
        {cards.map(({ design, designs, key }) => {
          const meta = [
            designs.length > 1 ? fill(t.catalogue.quoteCount, { n: designs.length }) : '',
            designs.some((d) => hasShort(d, textLangOf(d.slug, ui)))
              ? t.catalogue.shortAvailable
              : '',
          ].filter(Boolean);
          return (
            <li key={key}>
              <Link
                className="item"
                data-card={key}
                to={teePath(startingSettings(design.slug, ui), ui)}
              >
                <span className="item-art" aria-hidden="true">
                  <img src={photoUrl('orange', 'front')} alt="" />
                  <span
                    className={`item-print${ready ? ' ready' : ''}`}
                    // The canonical front is the orange tee's. Design SVGs come from this repo
                    // (no scripts, see CLAUDE.md).
                    dangerouslySetInnerHTML={{
                      __html: fronts[frontKey(frontOf(design.slug))] ?? '',
                    }}
                  />
                </span>
                <span className="item-title">{design.title[ui]}</span>
                {meta.length > 0 && <span className="item-meta">{meta.join(' · ')}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
};
