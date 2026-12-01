import type { Config } from 'tailwindcss';

// Tailwind's default opacity scale only ships multiples of 5 (5, 10, ..., 95). This codebase
// uses finer-grained color opacity modifiers (e.g. text-raga-ink/66) throughout, which silently
// produce no CSS without every integer step registered here.
const fullOpacityScale = Object.fromEntries(
  Array.from({ length: 101 }, (_, value) => [String(value), (value / 100).toString()]),
);

const raised = '0 1px 2px rgb(17 23 20 / 0.06), 0 12px 32px -16px rgb(17 23 20 / 0.18)';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  // Wraps hover: / group-hover: in @media (hover: hover) and (pointer: fine), so hover styles never stick on touch.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      opacity: fullOpacityScale,
      colors: {
        raga: {
          ink: '#111714',
          pine: '#14382f',
          forest: '#0f2a24',
          moss: '#67745a',
          mist: '#dfe7df',
          sand: '#e8d6bc',
          linen: '#f8f1e7',
          ivory: '#fffaf0',
          pearl: '#fffdf8',
          gold: '#c89a4c',
          amber: '#e5c27a',
          rust: '#98583a',
          clay: '#b9835e',
        },
        fg: {
          1: 'var(--fg-1)',
          2: 'var(--fg-2)',
          3: 'var(--fg-3)',
          gold: 'var(--fg-gold)',
          rust: 'var(--fg-rust)',
          placeholder: 'var(--fg-placeholder)',
        },
        'fg-inv': {
          1: 'var(--fg-inv-1)',
          2: 'var(--fg-inv-2)',
          3: 'var(--fg-inv-3)',
        },
        line: {
          DEFAULT: 'var(--line)',
          strong: 'var(--line-strong)',
          inv: 'var(--line-inv)',
        },
      },
      fontSize: {
        'display-xl': ['clamp(3rem, 1.9rem + 4.6vw, 6.5rem)', { lineHeight: '0.95', letterSpacing: '-0.02em' }],
        'display-l': ['clamp(2.5rem, 1.9rem + 2.6vw, 4.5rem)', { lineHeight: '1', letterSpacing: '-0.015em' }],
        'display-m': ['clamp(2rem, 1.7rem + 1.3vw, 3rem)', { lineHeight: '1.05', letterSpacing: '-0.01em' }],
        'display-s': ['clamp(1.5rem, 1.35rem + 0.6vw, 1.875rem)', { lineHeight: '1.15' }],
        'body-l': ['1.125rem', { lineHeight: '1.75' }],
        eyebrow: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.16em' }],
        chip: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.06em' }],
      },
      spacing: {
        section: 'clamp(4.5rem, 3rem + 5vw, 8rem)',
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
        'in-out': 'var(--ease-in-out)',
        drawer: 'var(--ease-drawer)',
      },
      transitionDuration: {
        press: '120ms',
        fast: '160ms',
        base: '220ms',
        slow: '320ms',
      },
      zIndex: {
        sticky: '40',
        fab: '45',
        header: '50',
        overlay: '90',
        dialog: '100',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        raised,
        floating: '0 24px 64px -24px rgb(17 23 20 / 0.40)',
        // Legacy names, aliased until the sweep replaces them.
        soft: raised,
        card: raised,
        lifted: raised,
        glow: raised,
      },
      borderRadius: {
        card: '1.25rem',
        control: '0.75rem',
        // Legacy names, kept until the migration finishes.
        brand: '0.875rem',
        premium: '1.25rem',
      },
      keyframes: {
        'section-rise': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'section-rise': 'section-rise 680ms ease-out both',
      },
    },
  },
  plugins: [],
} satisfies Config;
