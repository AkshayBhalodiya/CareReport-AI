import * as React from 'react';
import { cn } from '@/lib/utils';

type BadgeTone = 'neutral' | 'emerald' | 'red' | 'amber' | 'sky';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-zinc-200 bg-zinc-100 text-zinc-700',
  emerald: 'border-emerald-200/80 bg-emerald-50/90 text-[#087A5B]',
  red: 'border-red-200 bg-red-50 text-red-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-800',
  sky: 'border-sky-200 bg-sky-50 text-sky-700',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  className,
  tone = 'neutral',
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
