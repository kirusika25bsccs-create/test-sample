import React from 'react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext: string;
  icon: React.ReactNode;
  accent?: 'amber' | 'emerald' | 'sky' | 'rose' | 'slate';
  trend?: string;
}

const ACCENT_MAP = {
  amber: 'bg-brand-50 text-brand-700 ring-brand-200/70',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200/70',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200/70',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
};

export function StatCard({
  label,
  value,
  subtext,
  icon,
  accent = 'slate',
  trend,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1',
            ACCENT_MAP[accent]
          )}
        >
          {icon}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>{subtext}</span>
        {trend && (
          <span className="font-semibold text-emerald-600 whitespace-nowrap">{trend}</span>
        )}
      </div>
    </div>
  );
}
