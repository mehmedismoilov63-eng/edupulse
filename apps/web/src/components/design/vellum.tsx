/**
 * Vellum — warm cream paper surface with subtle grain & deckle border.
 *
 * For "physical" moments: certificates, portfolios, parent letters,
 * official records. NOT for dashboards or admin tables — Card is for those.
 *
 *   <Vellum>
 *     <Vellum.Header>Imtihon natijasi</Vellum.Header>
 *     <Vellum.Body>...</Vellum.Body>
 *     <Vellum.Footer>Direktor: Aziza Karimova</Vellum.Footer>
 *   </Vellum>
 */

import { cn } from '@/lib/utils';
import type { ReactNode, HTMLAttributes } from 'react';

interface VellumProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Render with a wax-seal-style hallmark in the corner */
  sealed?: boolean;
  className?: string;
}

export function Vellum({ children, sealed, className, ...rest }: VellumProps) {
  return (
    <div
      className={cn(
        'ep-vellum relative rounded-2xl px-7 py-7 sm:px-9 sm:py-9',
        className,
      )}
      {...rest}
    >
      {children}
      {sealed && (
        <div
          aria-hidden="true"
          className="absolute right-5 top-5 ep-hallmark"
          style={{ width: 44, height: 44, fontSize: 14 }}
        >
          ✦
        </div>
      )}
    </div>
  );
}

interface SubProps {
  children: ReactNode;
  className?: string;
}

function VellumHeader({ children, className }: SubProps) {
  return (
    <div className={cn('mb-4 flex items-center justify-between border-b border-dashed pb-3', className)}
         style={{ borderColor: 'var(--vellum-rule-hex)' }}>
      <span className="ep-eyebrow" style={{ color: 'var(--foil-500-hex)' }}>
        {children}
      </span>
    </div>
  );
}

function VellumBody({ children, className }: SubProps) {
  return (
    <div className={cn('relative z-10 ep-serif text-[15px] leading-[1.65]', className)}
         style={{ color: 'var(--ink-100-hex)' }}>
      {children}
    </div>
  );
}

function VellumFooter({ children, className }: SubProps) {
  return (
    <div className={cn(
      'mt-6 flex items-baseline justify-between border-t border-dashed pt-3',
      'ep-caption',
      className,
    )}
         style={{ borderColor: 'var(--vellum-rule-hex)' }}>
      {children}
    </div>
  );
}

Vellum.Header = VellumHeader;
Vellum.Body = VellumBody;
Vellum.Footer = VellumFooter;
