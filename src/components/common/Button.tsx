import { Link } from 'react-router-dom';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'accent' | 'secondary' | 'onDark' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

type Shared = {
  variant?: Variant;
  size?: Size;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
};
type AsButton = Shared & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined };
type AsLink = Shared & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children' | 'href'> & {
  href: string;
  /** Opens in a new tab with rel=noopener; use for wa.me / Google / Instagram */
  external?: boolean;
  /** Screen-reader suffix for external links, e.g. "(opens WhatsApp)" */
  externalLabel?: string;
};

const base =
  'group/btn inline-flex items-center justify-center whitespace-nowrap rounded-full font-semibold select-none ' +
  'transition-[background-color,border-color,color,transform] duration-fast ease-out ' +
  'active:scale-[0.97] active:duration-press ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--focus)] ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

const sizes: Record<Size, string> = {
  sm: 'h-10 gap-2 px-4 text-sm',
  md: 'h-12 gap-2 px-6 text-sm',
  lg: 'h-14 gap-2.5 px-7 text-base',
};

const variants: Record<Variant, string> = {
  primary: 'bg-raga-pine text-raga-ivory hover:bg-raga-forest',
  accent: 'bg-raga-gold text-raga-ink hover:bg-raga-amber',
  secondary: 'border border-line-strong bg-transparent text-fg-1 hover:border-raga-pine/50 hover:bg-raga-ink/[0.03]',
  onDark: 'border border-line-inv bg-transparent text-fg-inv-1 hover:bg-white/10',
  ghost: 'h-auto px-0 text-raga-pine underline-offset-4 hover:underline [.surface-dark_&]:text-raga-amber',
};

export function Button(props: AsButton | AsLink) {
  const { variant = 'primary', size = 'md', leadingIcon, trailingIcon, fullWidth, className = '', children } = props;
  const classes = [base, variant === 'ghost' ? '' : sizes[size], variants[variant], fullWidth ? 'w-full' : '', className].join(' ');
  const content = (
    <>
      {leadingIcon ? <span aria-hidden="true" className="-ml-0.5 inline-flex">{leadingIcon}</span> : null}
      <span>{children}</span>
      {trailingIcon ? (
        <span aria-hidden="true" className="-mr-0.5 inline-flex transition-transform duration-base ease-out group-hover/btn:translate-x-0.5">
          {trailingIcon}
        </span>
      ) : null}
    </>
  );

  if ('href' in props && typeof props.href === 'string') {
    const { href, external, externalLabel, variant: _v, size: _s, leadingIcon: _l, trailingIcon: _t, fullWidth: _f, className: _c, children: _ch, ...anchorRest } = props;
    if (external || /^(https?:|mailto:|tel:)/.test(href)) {
      return (
        <a className={classes} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} {...anchorRest}>
          {content}
          {externalLabel ? <span className="sr-only"> {externalLabel}</span> : null}
        </a>
      );
    }
    return <Link viewTransition className={classes} to={href} {...anchorRest}>{content}</Link>;
  }

  const { variant: _v, size: _s, leadingIcon: _l, trailingIcon: _t, fullWidth: _f, className: _c, children: _ch, ...buttonRest } = props as AsButton;
  return <button className={classes} type={buttonRest.type ?? 'button'} {...buttonRest}>{content}</button>;
}
