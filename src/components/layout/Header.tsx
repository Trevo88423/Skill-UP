'use client';

import { useProgressStore } from '@/stores/progressStore';
import { getXPProgress } from '@/lib/utils/xp-calculator';
import XPBar from '../progress/XPBar';
import LevelDisplay from '../progress/LevelDisplay';

export default function Header() {
  const profile = useProgressStore(state => state.profile);

  if (!profile) return null;

  const xpProgress = getXPProgress(profile.currentXP);

  return (
    <header className="relative z-10 px-4 md:px-8 lg:px-12 py-4 md:py-6 lg:py-8 flex justify-between items-center border-b border-[var(--border)] bg-gradient-to-b from-[rgba(18,18,26,0.95)] to-transparent shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 md:gap-4">
        <div className="w-10 h-10 md:w-[50px] md:h-[50px] bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] rounded-lg flex items-center justify-center font-cinzel font-bold text-xl md:text-2xl text-[var(--bg-dark)] shadow-[0_0_20px_rgba(212,175,55,0.3)]">
          ₿
        </div>
        <div>
          <h1 className="font-cinzel text-xl md:text-2xl lg:text-3xl font-bold text-[var(--gold)] tracking-[0.1em] [text-shadow:0_0_30px_rgba(212,175,55,0.3)]">
            LEDGERMASTER
          </h1>
          <p className="hidden md:block text-xs text-[var(--text-dim)] tracking-[0.2em] uppercase">
            Accounting Skill Tree
          </p>
        </div>
      </div>

      {/* Character Info */}
      <div className="flex items-center gap-2 md:gap-4 lg:gap-8">
        <div className="hidden md:block">
          <XPBar
            currentXP={profile.currentXP}
            nextLevelXP={xpProgress.nextLevelXP}
            progressPercentage={xpProgress.progressPercentage}
          />
        </div>

        <LevelDisplay
          currentLevel={profile.currentLevel}
          currentXP={profile.currentXP}
          nextLevelXP={xpProgress.nextLevelXP}
        />

        <div className="bg-[var(--bg-card)] border-2 border-[var(--gold)] rounded-lg px-3 md:px-6 py-1.5 md:py-2 text-center">
          <div className="font-cinzel text-lg md:text-2xl font-bold text-[var(--gold-light)]">
            {profile.skillPoints}
          </div>
          <div className="text-[8px] md:text-[10px] text-[var(--text-dim)] uppercase tracking-wider">
            <span className="hidden sm:inline">Skill </span>Points
          </div>
        </div>
      </div>
    </header>
  );
}
