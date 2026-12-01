import { type ReactNode, useEffect, useState } from 'react';

const VISIBLE_MS = 4000;
const EXIT_MS = 180;

type ToastProps = {
  children: ReactNode;
  onDismiss: () => void;
};

/** Bottom-centre status toast (A-30): slides up on mount, auto-dismisses after 4 s. */
export function Toast({ children, onDismiss }: ToastProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const hide = window.setTimeout(() => setLeaving(true), VISIBLE_MS);
    return () => window.clearTimeout(hide);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const remove = window.setTimeout(onDismiss, EXIT_MS);
    return () => window.clearTimeout(remove);
  }, [leaving, onDismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
      <p role="status" className="toast pointer-events-auto max-w-md rounded-2xl border border-raga-ivory/[0.14] bg-raga-ink px-5 py-3 text-sm text-raga-ivory shadow-lifted" data-leaving={leaving}>
        {children}
      </p>
    </div>
  );
}
