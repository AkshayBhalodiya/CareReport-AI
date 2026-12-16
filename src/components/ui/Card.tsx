import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-zinc-200/90 bg-white text-zinc-950 shadow-2xs',
        className,
      )}
      {...props}
    />
  );
}
