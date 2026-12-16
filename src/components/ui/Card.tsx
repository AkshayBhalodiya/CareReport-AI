import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-zinc-800/90 bg-zinc-900/90 text-zinc-100',
        className,
      )}
      {...props}
    />
  );
}
