import type { Section } from '@backoffice/domain/section-pages';

import * as ui from '@/ui/styles';

import type { ContentText } from './text';

/** Where a new page goes: in one of the sections, which its address then starts with, or in none. */
export const WhereField = ({
  id,
  path,
  onPath,
  sections,
  text,
}: {
  id: string;
  path: string;
  onPath: (path: string) => void;
  sections: readonly Section[];
  text: ContentText['editor'];
}) => {
  const end = path.lastIndexOf('/');
  const name = path.slice(end + 1);
  const section = sections.find((one) => one.path === path.slice(0, end));
  return (
    <div className={ui.field}>
      <label className={ui.label} htmlFor={id}>
        {text.where}
      </label>
      <select
        id={id}
        className={ui.input}
        value={section?.path ?? ''}
        onChange={({ target }) => onPath(`${target.value}/${name}`)}
        aria-describedby={`${id}-pista`}
      >
        <option value="">{text.whereNone}</option>
        {sections.map((one) => (
          <option key={one.id} value={one.path}>
            {one.title}
          </option>
        ))}
      </select>
      <span id={`${id}-pista`} className={ui.hint}>
        {text.whereHint}
      </span>
    </div>
  );
};
