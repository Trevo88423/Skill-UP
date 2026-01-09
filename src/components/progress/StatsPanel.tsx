'use client';

import { UserStats } from '@/types';

interface StatsPanelProps {
  title: string;
  stats: { label: string; value: string }[];
}

export default function StatsPanel({ title, stats }: StatsPanelProps) {
  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-lg p-5">
      <h3 className="font-cinzel text-sm text-[var(--gold)] mb-4 uppercase tracking-wider">
        {title}
      </h3>
      <div className="space-y-0">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`flex justify-between py-2 text-sm ${
              index < stats.length - 1 ? 'border-b border-[var(--border)]' : ''
            }`}
          >
            <span className="text-[var(--text-dim)]">{stat.label}</span>
            <span className="font-mono text-[var(--text)]">{stat.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
