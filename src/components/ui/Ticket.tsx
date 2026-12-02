import type { ElementType, HTMLAttributes, ReactNode } from 'react';

type TicketProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

/**
 * Boarding-pass shell: ivory card with a 1px line border. Split it into body and stub with
 * <TicketPerf />. The notches take the colour of `--notch-bg`, which must match the section
 * behind the ticket (linen by default; <Section tone="ivory"> and .surface-dark set it).
 */
export function Ticket({ as: Tag = 'div', className = '', children, ...rest }: TicketProps) {
  return (
    <Tag className={`ticket ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** The dashed perforation with half-circle notches on both edges. */
export function TicketPerf({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`ticket-perf ${className}`} />;
}
