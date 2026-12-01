import type { ReactNode } from 'react';

// Shared by the contact form (002) and the hero quick enquiry (010).
// Placeholder #6a6f69 is 4.9:1 on ivory (§3.1); plan 006 swaps the raw values for tokens.
export const controlBaseClasses =
  'min-h-12 rounded-xl border border-line-strong bg-raga-ivory px-4 text-base font-medium text-raga-ink ' +
  'placeholder:text-fg-placeholder transition-colors duration-[160ms] focus:border-raga-pine focus:outline focus:outline-2 ' +
  'focus:outline-offset-2 focus:outline-raga-pine aria-[invalid=true]:border-raga-rust';

export const controlClasses = `${controlBaseClasses} w-full`;

export const labelClasses = 'text-sm font-semibold text-raga-ink';

export const describedBy = (id: string, error?: string, hint?: ReactNode) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
