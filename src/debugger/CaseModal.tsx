import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { InputField, InputProblem } from './customCases';

/** The box where you type your own input. It opens from the + button next to the test cases. */
export function CaseModal({
  title,
  fields,
  editing,
  onCheck,
  onSave,
  onDelete,
  onClose,
}: {
  title: string;
  /** One field for each argument, filled with an input that works. */
  fields: InputField[];
  /** True when you change an example that is already saved. */
  editing: boolean;
  onCheck: (texts: string[]) => InputProblem;
  onSave: (texts: string[]) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [texts, setTexts] = useState(() => fields.map((f) => f.text));
  const [problem, setProblem] = useState<InputProblem>({});
  const dialogRef = useRef<HTMLFormElement>(null);

  // Start in the first field, with its text selected. On close, focus goes back to where it was.
  useLayoutEffect(() => {
    const before = document.activeElement;
    dialogRef.current?.querySelector('textarea')?.select();
    return () => {
      if (before instanceof HTMLElement && before.isConnected) before.focus();
    };
  }, []);

  const submit = () => {
    // A second click on the same input accepts the warning.
    if (!problem.warning) {
      const found = onCheck(texts);
      setProblem(found);
      if (found.error || found.warning) return;
    }
    onSave(texts);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // The debugger shortcuts never see a key typed here.
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'Enter' && !e.shiftKey && e.target instanceof HTMLTextAreaElement) {
      e.preventDefault();
      submit();
    } else if (e.key === 'Tab') {
      // Keep the focus inside the window.
      const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>('textarea, button') ?? [])];
      const at = items.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey ? at <= 0 : at === items.length - 1) {
        e.preventDefault();
        items[e.shiftKey ? items.length - 1 : 0].focus();
      }
    }
  };

  return (
    <div className="pal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="pal case-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-box-title"
        ref={dialogRef}
        onKeyDown={onKeyDown}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="case-box-head">
          <h2 id="case-box-title">{editing ? 'Change your example' : 'Add your own example'}</h2>
          <span>{title}</span>
          <button type="button" className="quiz-close" onClick={onClose} title="Close (Esc)" aria-label="Close">
            ×
          </button>
        </div>
        <div className="case-box-body">
          {fields.map((f, i) => (
            <label key={f.name}>
              <span>{f.name}</span>
              <textarea
                value={texts[i]}
                rows={Math.min(12, texts[i].split('\n').length)}
                spellCheck={false}
                onChange={(e) => {
                  setTexts(texts.map((t, k) => (k === i ? e.target.value : t)));
                  setProblem({});
                }}
              />
            </label>
          ))}
          <p className={problem.error ? 'case-box-note error' : problem.warning ? 'case-box-note warning' : 'case-box-note'} role="status">
            {problem.error ?? problem.warning ?? 'Change the values, then press Enter to run it.'}
          </p>
        </div>
        <div className="case-box-foot">
          {editing && (
            <button type="button" className="btn ghost case-box-delete" onClick={onDelete}>
              Delete
            </button>
          )}
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            {problem.warning ? 'Run it anyway' : editing ? 'Save and run' : 'Add and run'}
          </button>
        </div>
      </form>
    </div>
  );
}
