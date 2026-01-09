'use client';

interface LevelDisplayProps {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
}

export default function LevelDisplay({ currentLevel, currentXP, nextLevelXP }: LevelDisplayProps) {
  return (
    <div className="text-right">
      <div className="font-cinzel text-2xl font-bold text-[var(--gold-light)]">
        Level {currentLevel}
      </div>
      <div className="text-xs text-[var(--text-dim)]">
        {currentXP} / {nextLevelXP} XP
      </div>
    </div>
  );
}
