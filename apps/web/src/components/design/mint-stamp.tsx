/**
 * MintStamp — coin-being-struck animation overlay.
 *
 * Use as a celebratory effect when a coin is awarded, a badge is earned,
 * a level is reached. One-shot animation; mount the component conditionally
 * (e.g. on WS event "coin:received") and unmount after ~700ms.
 *
 *   {showStamp && <MintStamp value="+15" />}
 *
 * Renders fixed-positioned, center-screen, accessible via aria-live polite.
 */

'use client';
import { cn } from '@/lib/utils';
import { useEffect, useState, type ReactNode } from 'react';

interface MintStampProps {
  /** What to show inside the stamp — coin amount, badge name, level numeral */
  value: ReactNode;
  /** Override duration in ms (default 700) */
  duration?: number;
  /** Called when animation finishes — parent should unmount */
  onDone?: () => void;
}

export function MintStamp({ value, duration = 700, onDone }: MintStampProps) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => { setVisible(false); onDone?.(); }, duration + 100);
    return () => clearTimeout(t);
  }, [duration, onDone]);
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center"
    >
      <div
        className={cn(
          'ep-mint-strike ep-foil-surface relative grid place-items-center rounded-full',
          'ring-4 ring-foil-300/40 ring-offset-8 ring-offset-transparent',
        )}
        style={{
          width: 180, height: 180,
          boxShadow:
            '0 1px 0 rgba(255,255,255,0.4) inset,' +
            ' 0 -3px 6px rgba(0,0,0,0.25) inset,' +
            ' 0 20px 60px rgba(91,64,25,0.5),' +
            ' 0 4px 8px rgba(0,0,0,0.3)',
        }}
      >
        {/* Inner hallmark ring */}
        <div
          className="absolute inset-2 rounded-full border-2"
          style={{ borderColor: 'rgba(0,0,0,0.15)' }}
        />
        <div className="ep-deboss ep-roman" style={{ fontSize: 48, lineHeight: 1 }}>
          {value}
        </div>
      </div>
      {/* Concentric pulse rings */}
      <span className="absolute size-[180px] animate-ping rounded-full" style={{ background: 'radial-gradient(circle, rgba(212,154,12,0.3), transparent 60%)' }} />
    </div>
  );
}
