'use client';

import { cx } from '@styled-system/css';

import * as ui from '@/ui/styles';

import * as styles from './images-styles';

/** What the API takes. Named one by one: an iPhone then gives its HEIC photos as JPEG. */
const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif';

/** The button that opens the computer's or the phone's own chooser of pictures. */
export const FileButton = ({
  label,
  isMultiple = false,
  describedBy,
  onFiles,
}: {
  label: string;
  isMultiple?: boolean;
  describedBy?: string;
  onFiles: (files: File[]) => void;
}) => (
  <label className={cx(ui.secondaryButton, styles.fileButton)}>
    <input
      type="file"
      className={ui.srOnly}
      accept={ACCEPT}
      multiple={isMultiple}
      aria-describedby={describedBy}
      onChange={({ currentTarget }) => {
        const files = [...(currentTarget.files ?? [])];
        // So the same one can be chosen again.
        currentTarget.value = '';
        if (files.length > 0) {
          onFiles(files);
        }
      }}
    />
    {label}
  </label>
);
