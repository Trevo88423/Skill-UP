'use client';

import { motion } from 'framer-motion';

interface XPBarProps {
  currentXP: number;
  nextLevelXP: number;
  progressPercentage: number;
}

export default function XPBar({ currentXP, nextLevelXP, progressPercentage }: XPBarProps) {
  return (
    <div className="w-[200px]">
      <div className="h-2 bg-[var(--bg-card)] border border-[var(--border)] rounded overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-[var(--gold-dark)] via-[var(--gold)] to-[var(--gold-light)] shadow-[0_0_10px_var(--gold)]"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
        />
      </div>
    </div>
  );
}
