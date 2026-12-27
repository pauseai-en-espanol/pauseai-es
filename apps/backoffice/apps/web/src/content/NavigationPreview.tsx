import {
  resolveNavigation,
  type ShownEntry,
  type ShownLink,
  type SiteNavigation,
} from '@backoffice/domain/navigation';

import * as ui from '@/ui/styles';

import type { PageOption } from './navigation-draft';
import type { NavigationText } from './navigation-text';

import * as styles from './styles';

/** A link's name and where it leads, as text: the preview is read, not followed. */
const Shown = ({ link, tag }: { link: ShownLink; tag?: string | undefined }) => (
  <>
    <strong>{link.label}</strong>
    {tag === undefined ? null : ` (${tag})`}{' '}
    <span className={ui.muted}>{link.href.replace(/^(?:https:\/\/|mailto:)/u, '')}</span>
  </>
);

const Links = ({ links }: { links: readonly ShownLink[] }) => (
  <ul className={styles.shownList}>
    {links.map((link, index) => (
      <li key={index}>
        <Shown link={link} />
      </li>
    ))}
  </ul>
);

const Entry = ({ entry, isButton }: { entry: ShownEntry; isButton: string }) => {
  const tag = entry.highlighted ? isButton : undefined;
  return 'links' in entry ? (
    <>
      <strong>{entry.label}</strong>
      {tag === undefined ? null : ` (${tag})`}
      <Links links={entry.links} />
    </>
  ) : (
    <Shown link={entry} tag={tag} />
  );
};

/**
 * The menu, the footer and the channels as the site would show them (content spec §3b), by the site's own rule: links
 * to pages that aren't published are left out, and so is a group left with none.
 */
export const NavigationPreview = ({
  document,
  pages,
  text,
}: {
  document: SiteNavigation;
  pages: readonly PageOption[];
  text: NavigationText;
}) => {
  const { menu, footer, channels } = resolveNavigation(
    document,
    Object.fromEntries(pages.filter((page) => page.published).map(({ id, path }) => [id, path])),
  );
  return (
    <div className={styles.preview}>
      <h3>{text.previewMenu}</h3>
      {menu.length === 0 ? (
        <p>{text.previewEmpty}</p>
      ) : (
        <ul className={styles.shownList}>
          {menu.map((entry, index) => (
            <li key={index}>
              <Entry entry={entry} isButton={text.isButton} />
            </li>
          ))}
        </ul>
      )}
      <h3>{text.previewFooter}</h3>
      {footer.button === null ? null : (
        <p>
          <Shown link={footer.button} tag={text.isButton} />
        </p>
      )}
      {footer.columns.map((column, index) => (
        <div key={index}>
          <strong>{column.label}</strong>
          <Links links={column.links} />
        </div>
      ))}
      <p>
        {channels.length === 0
          ? text.previewEmpty
          : channels.map(({ channel }) => text.channelNames[channel]).join(' · ')}
      </p>
    </div>
  );
};
