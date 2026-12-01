import { Link } from 'react-router-dom';
import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

type BaseButtonProps = PropsWithChildren<{
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
}>;

type ButtonProps = BaseButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
    external?: never;
    externalLabel?: never;
  };

type ButtonLinkProps = BaseButtonProps & {
  href: string;
  /** Opens in a new tab with rel=noopener; use for wa.me / Google / Instagram links. */
  external?: boolean;
  /** Screen-reader suffix for external links, e.g. "(opens WhatsApp)". */
  externalLabel?: string;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-raga-pine text-raga-ivory shadow-card hover:-translate-y-0.5 hover:bg-raga-forest hover:shadow-glow focus-visible:ring-raga-gold',
  accent: 'bg-raga-gold text-raga-ink hover:bg-raga-amber focus-visible:ring-raga-gold',
  secondary:
    'border border-raga-pine/20 bg-raga-pearl/90 text-raga-ink shadow-sm hover:-translate-y-0.5 hover:border-raga-gold/70 hover:bg-white hover:shadow-card focus-visible:ring-raga-gold',
  ghost: 'text-raga-ink hover:-translate-y-0.5 hover:bg-raga-mist/70 focus-visible:ring-raga-gold',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 py-2 text-sm',
  md: 'min-h-12 px-6 py-3 text-sm',
  lg: 'min-h-14 px-7 py-3 text-base',
};

const baseClasses =
  'inline-flex items-center justify-center rounded-full font-extrabold tracking-[0.01em] transition duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-raga-linen';

export function Button(props: ButtonProps | ButtonLinkProps) {
  const {
    children,
    className = '',
    variant = 'primary',
    size = 'md',
    leadingIcon,
    fullWidth,
    external,
    externalLabel,
    ...restProps
  } = props;
  const classes = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`;
  const content = (
    <>
      {leadingIcon ? (
        <span aria-hidden="true" className="-ml-0.5 mr-2 inline-flex">
          {leadingIcon}
        </span>
      ) : null}
      {children}
    </>
  );

  if ('href' in restProps && typeof restProps.href === 'string') {
    if (external) {
      return (
        <a className={classes} href={restProps.href} target="_blank" rel="noopener noreferrer">
          {content}
          {externalLabel ? <span className="sr-only"> {externalLabel}</span> : null}
        </a>
      );
    }

    return (
      <Link className={classes} to={restProps.href}>
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} {...(restProps as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {content}
    </button>
  );
}
