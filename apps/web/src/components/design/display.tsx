/**
 * Display — editorial headline component.
 *
 * Uses Fraunces variable serif at high optical size. Refined kerning, tight
 * leading, intentional letter-spacing. The hero-typography choice for moments
 * where the brand voice should sing: dashboards, login, achievement reveals.
 *
 * Reserve for ONE statement per page. Pair with sober Geist body type.
 *
 *   <Display size="hero">Markazingiz <em>chinakam</em> yutuqlari.</Display>
 *   <Display size="page">O'quvchilar</Display>
 *   <Display size="section" tone="ink">Bugungi jadval</Display>
 */

import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

type Size = 'hero' | 'page' | 'section' | 'subsection';
type Tone = 'ink' | 'foil' | 'light';
type Voice = 'serious' | 'soft';

interface DisplayProps {
  children: ReactNode;
  size?: Size;
  tone?: Tone;
  /** "serious" = upright; "soft" = italic with higher SOFT axis */
  voice?: Voice;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'div';
  className?: string;
  /** Optional eyebrow kicker rendered above */
  eyebrow?: string;
}

const SIZE_MAP: Record<Size, string> = {
  hero:       'text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px]',
  page:       'text-[32px] sm:text-[40px] md:text-[48px]',
  section:    'text-[22px] sm:text-[26px] md:text-[30px]',
  subsection: 'text-[18px] sm:text-[20px] md:text-[22px]',
};

const TONE_MAP: Record<Tone, string> = {
  ink:   'text-text',
  foil:  'ep-foil',
  light: 'text-white',
};

export function Display({
  children,
  size = 'page',
  tone = 'ink',
  voice = 'serious',
  as: Tag = 'h1',
  className,
  eyebrow,
}: DisplayProps) {
  const voiceClass = voice === 'soft' ? 'ep-headline-soft' : 'ep-headline';
  return (
    <div className="ep-display-block">
      {eyebrow && (
        <p className={cn('ep-eyebrow mb-3', tone === 'light' ? 'text-white/70' : 'text-foil-500')}
           style={tone !== 'light' ? { color: 'var(--foil-500-hex)' } : undefined}>
          {eyebrow}
        </p>
      )}
      <Tag className={cn(voiceClass, SIZE_MAP[size], TONE_MAP[tone], className)}>
        {children}
      </Tag>
    </div>
  );
}
