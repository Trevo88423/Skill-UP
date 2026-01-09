'use client';

import { useUIStore } from '@/stores/uiStore';
import { useProgressStore } from '@/stores/progressStore';
import StatsPanel from '../progress/StatsPanel';
import { TIERS } from '@/lib/constants/skills';

export default function Sidebar() {
  const currentTier = useUIStore(state => state.currentTier);
  const setCurrentTier = useUIStore(state => state.setCurrentTier);
  const getStats = useProgressStore(state => state.getStats);

  const stats = getStats();

  const tierButtons = TIERS.map((tier, index) => {
    const isActive = currentTier === tier.number;
    const isLocked = tier.number > 1; // For Phase 1, only Tier 1 is unlocked

    return {
      tier: tier.number,
      name: tier.name,
      icon: getTierIcon(tier.number),
      completed: tier.completed,
      total: tier.total,
      locked: isLocked,
      isActive
    };
  });

  const characterStats = [
    { label: 'Total Skills', value: stats.totalSkills },
    { label: 'Boss Fights Won', value: stats.bossFightsWon },
    { label: 'Time Invested', value: stats.timeInvested },
    { label: 'Current Streak', value: stats.currentStreak }
  ];

  const tpbStats = [
    { label: 'Real Scenarios', value: '0 / 15' },
    { label: 'Applied Skills', value: 'None yet' }
  ];

  return (
    <aside className="w-64 lg:w-[320px] bg-[var(--bg-panel)] border-r border-[var(--border)] p-4 lg:p-6 flex flex-col gap-4 lg:gap-6 overflow-y-auto">
      {/* Tier Navigation */}
      <nav className="flex flex-col gap-2">
        {tierButtons.map(btn => (
          <button
            key={btn.tier}
            onClick={() => !btn.locked && setCurrentTier(btn.tier)}
            className={`flex items-center gap-3 lg:gap-4 p-3 lg:p-4 bg-[var(--bg-card)] border border-[var(--border)] rounded-lg text-left transition-all ${
              btn.locked
                ? 'opacity-50 cursor-not-allowed'
                : 'cursor-pointer hover:border-[var(--gold-dark)] hover:translate-x-1'
            } ${
              btn.isActive
                ? 'border-[var(--gold)] bg-gradient-to-r from-[rgba(212,175,55,0.1)] to-transparent shadow-[0_0_20px_rgba(212,175,55,0.1)]'
                : ''
            }`}
            disabled={btn.locked}
          >
            <div
              className={`w-9 h-9 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-lg lg:text-xl flex-shrink-0 ${getTierGradient(
                btn.tier
              )}`}
            >
              {btn.icon}
            </div>
            <div className="flex-1">
              <h3 className="font-cinzel text-sm lg:text-base font-semibold text-[var(--text)] mb-0.5">
                Tier {btn.tier}: {btn.name}
              </h3>
              <div className="text-[11px] lg:text-xs text-[var(--text-dim)]">
                <span className="text-[var(--gold)]">{btn.completed}</span> / {btn.total} skills
              </div>
            </div>
          </button>
        ))}
      </nav>

      {/* Stats Panels */}
      <StatsPanel title="Character Stats" stats={characterStats} />
      <StatsPanel title="TPB Kitchens Progress" stats={tpbStats} />
    </aside>
  );
}

function getTierIcon(tier: number): string {
  const icons: Record<number, string> = {
    1: '📚',
    2: '📒',
    3: '📋',
    4: '📊',
    5: '👑'
  };
  return icons[tier] || '📚';
}

function getTierGradient(tier: number): string {
  const gradients: Record<number, string> = {
    1: 'bg-gradient-to-br from-[#4a5568] to-[#2d3748]',
    2: 'bg-gradient-to-br from-[var(--green)] to-[#2d5a30]',
    3: 'bg-gradient-to-br from-[var(--blue)] to-[#2d4a5a]',
    4: 'bg-gradient-to-br from-[var(--purple)] to-[#4a2d5a]',
    5: 'bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)]'
  };
  return gradients[tier] || gradients[1];
}
