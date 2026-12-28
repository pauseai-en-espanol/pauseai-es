'use client';

import { type PropsWithChildren, useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import * as styles from './styles';

/**
 * A window over the page, for something to be chosen before going on: what is under it waits (`showModal`), Escape or
 * its button closes it, and focus goes back to what opened it. Drawn while it's there, on the page's body, so a form of
 * its own isn't within another.
 */
export const Dialog = ({
  title,
  closeLabel,
  onClose,
  children,
}: PropsWithChildren<{ title: string; closeLabel: string; onClose: () => void }>) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const shown = dialog.current;
    shown?.showModal();
    heading.current?.focus();
    return () => shown?.close();
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={id}
      onCancel={(event) => {
        // A file chooser within it says so too when it's closed.
        if (event.target === dialog.current) {
          event.preventDefault();
          onClose();
        }
      }}
      // What is sent within it is its own: React tells what is around it here too.
      onSubmit={(event) => event.stopPropagation()}
    >
      <div className={styles.dialogHead}>
        <h2 ref={heading} id={id} tabIndex={-1}>
          {title}
        </h2>
        <button type="button" className={styles.secondaryButton} onClick={onClose}>
          {closeLabel}
        </button>
      </div>
      {children}
    </dialog>,
    document.body,
  );
};
