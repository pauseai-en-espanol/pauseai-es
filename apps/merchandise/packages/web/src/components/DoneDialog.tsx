import { useEffect, useRef } from 'react';

import type { Strings } from '../i18n';

/** After the download: what to do with the files to have the tee. */
export const DoneDialog = ({ onClose, t }: { onClose: () => void; t: Strings }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} className="done" aria-labelledby="done" onClose={onClose}>
      <h2 id="done">{t.done.heading}</h2>
      <p>{t.done.intro}</p>
      <ul>
        {t.done.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>
      <button type="button" className="button" onClick={() => dialog.current?.close()}>
        {t.done.close}
      </button>
    </dialog>
  );
};
