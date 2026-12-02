/** Filter chip used by /packages, /gallery and /reviews: a toggle button with `aria-pressed`. */
export const filterChipClass = (active: boolean) =>
  `focus-ring inline-flex h-10 shrink-0 snap-start items-center rounded-full border px-4 text-sm font-medium transition-[background-color,border-color,color] duration-[150ms] ease-[ease] ${
    active ? 'border-raga-pine bg-raga-pine text-raga-ivory' : 'border-line-strong text-fg-2 hover:border-raga-pine/50 hover:text-fg-1'
  }`;
