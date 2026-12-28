'use client';

import { Combobox, useListCollection } from '@ark-ui/react/combobox';
import { useEffect, useMemo, useState } from 'react';

import { describedBy } from '@/auth/client';
import { fill } from '@/fill';
import * as list from '@/ui/combobox';
import { Icon } from '@/ui/Icon';
import { icons } from '@/ui/icons';
import * as ui from '@/ui/styles';

import { pageMatches, type PageOption } from './navigation-draft';
import * as styles from './styles';

export interface LinkTargetText {
  target: string;
  /** What it says while nothing is chosen, which a notice may leave so. */
  choose: string;
  otherSite: string;
  url: string;
  /** How an address is written, where the page hasn't said it already. */
  urlHint?: string;
  option: string;
  hidden: string;
  open: string;
  clear: string;
}

/** Another site's address, which is always in the list, whatever is typed. */
const OTHER_SITE = 'url';

interface Choice {
  value: string;
  /** What the field says once it's chosen. */
  label: string;
  page?: PageOption;
}

/**
 * Where a link leads (content spec §3b): one of the site's pages, found by typing part of its title or its address, or
 * another site's address, written. `target` is the page's id, `url` for another site, or empty.
 */
export const LinkTarget = ({
  id,
  target,
  url,
  pages,
  invalid = false,
  errorId,
  text,
  onChange,
}: {
  id: string;
  target: string;
  url: string;
  pages: readonly PageOption[];
  invalid?: boolean;
  errorId?: string | undefined;
  text: LinkTargetText;
  onChange: (change: { target?: string; url?: string }) => void;
}) => {
  const choices = useMemo(
    (): Choice[] => [
      ...pages.map((page) => ({
        value: page.id,
        label: fill(text.option, { title: page.title, path: page.path }),
        page,
      })),
      { value: OTHER_SITE, label: text.otherSite },
    ],
    [pages, text],
  );
  const { collection, filter, set } = useListCollection<Choice>({
    initialItems: choices,
    filter: (_text, query, { page }) => page === undefined || pageMatches(page, query),
  });
  useEffect(() => {
    set(choices);
  }, [choices, set]);
  /** What is being typed; what is chosen, otherwise. */
  const [typed, setTyped] = useState<string>();
  const chosen = choices.find(({ value }) => value === target)?.label ?? '';

  return (
    <>
      <Combobox.Root
        className={ui.field}
        collection={collection}
        value={target === '' ? [] : [target]}
        onValueChange={({ value: [value = ''] }) => {
          setTyped(undefined);
          if (value !== target) {
            onChange({ target: value });
          }
        }}
        inputValue={typed ?? chosen}
        onInputValueChange={({ inputValue, reason }) => {
          if (reason === 'input-change') {
            setTyped(inputValue);
            filter(inputValue);
          }
        }}
        // It opens with every page, though it says the one there is; what isn't chosen isn't kept.
        onOpenChange={({ open, reason }) => {
          if (!open || reason !== 'input-change') {
            setTyped(undefined);
            filter('');
          }
        }}
        openOnClick
        inputBehavior="autohighlight"
        invalid={invalid && target !== OTHER_SITE}
        // Over what it's in, which may be a panel that scrolls.
        positioning={{ sameWidth: true, strategy: 'fixed' }}
        ids={{ input: `${id}-destino`, label: `${id}-destino-etiqueta` }}
        translations={{ triggerLabel: text.open, clearTriggerLabel: text.clear }}
      >
        <Combobox.Label className={ui.label}>{text.target}</Combobox.Label>
        <Combobox.Control className={list.control}>
          <Combobox.Input
            className={list.input}
            placeholder={text.choose}
            // Typing over what it says is looking for another.
            onFocus={(event) => event.currentTarget.select()}
            aria-describedby={describedBy(errorId)}
          />
          <Combobox.ClearTrigger className={list.iconButton}>
            <Icon icon={icons.clear} size={18} />
          </Combobox.ClearTrigger>
          <Combobox.Trigger className={list.iconButton}>
            <Icon icon={icons.open} size={18} />
          </Combobox.Trigger>
        </Combobox.Control>
        <Combobox.Positioner className={list.positioner}>
          <Combobox.Content className={list.content}>
            {collection.items.map((item) => (
              <Combobox.Item key={item.value} item={item} className={list.item}>
                <Combobox.ItemText>
                  {item.page ? (
                    <>
                      {item.page.title}{' '}
                      <span className={styles.targetPath}>
                        {item.page.published
                          ? item.page.path
                          : fill(text.hidden, { path: item.page.path })}
                      </span>
                    </>
                  ) : (
                    item.label
                  )}
                </Combobox.ItemText>
                <Combobox.ItemIndicator>
                  <Icon icon={icons.selected} size={16} />
                </Combobox.ItemIndicator>
              </Combobox.Item>
            ))}
          </Combobox.Content>
        </Combobox.Positioner>
      </Combobox.Root>
      {target === OTHER_SITE ? (
        <div className={ui.field}>
          <label className={ui.label} htmlFor={`${id}-url`}>
            {text.url}
          </label>
          <input
            id={`${id}-url`}
            type="url"
            className={ui.input}
            value={url}
            onChange={(event) => onChange({ url: event.target.value })}
            maxLength={500}
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={invalid}
            aria-describedby={describedBy(text.urlHint !== undefined && `${id}-url-pista`, errorId)}
          />
          {text.urlHint === undefined ? null : (
            <span id={`${id}-url-pista`} className={ui.hint}>
              {text.urlHint}
            </span>
          )}
        </div>
      ) : null}
    </>
  );
};
