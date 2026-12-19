import * as React from 'react';
import { cn } from '@/lib/utils';

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'premium-card rounded-2xl text-zinc-950',
        className,
      )}
      {...props}
    />
  );
}
