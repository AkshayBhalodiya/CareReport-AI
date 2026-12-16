import * as React from 'react';
import { cn } from '@/lib/utils';

type BadgeTone = 'neutral' | 'emerald' | 'red' | 'amber' | 'sky';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'border-zinc-700/80 bg-zinc-800/80 text-zinc-300',
  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  red: 'border-red-500/30 bg-red-500/10 text-red-300',
  amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  sky: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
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
