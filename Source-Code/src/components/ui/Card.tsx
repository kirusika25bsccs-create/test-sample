import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ className, padding = 'md', children, ...props }: CardProps) {
  const padMap = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={cn(
        'rounded-2xl border border-slate-200/70 bg-white shadow-soft transition-shadow duration-200 hover:shadow-card',
        padMap[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
