'use client';

import { motion } from 'framer-motion';
import { Skill, SkillStatus } from '@/types';
import { useUIStore } from '@/stores/uiStore';

interface SkillNodeProps {
  skill: Skill;
  isSelected: boolean;
  onClick: () => void;
}

export default function SkillNode({ skill, isSelected, onClick }: SkillNodeProps) {
  const isBoss = skill.boss || false;
  const status = skill.status;

  const borderColor = getBorderColor(status);
  const canInteract = status !== 'locked';

  return (
    <motion.div
      className={`w-20 md:w-24 lg:w-[100px] text-center cursor-pointer transition-transform ${
        status === 'locked' ? 'opacity-40 cursor-not-allowed' : ''
      }`}
      whileHover={canInteract ? { scale: 1.05 } : {}}
      whileTap={canInteract ? { scale: 0.95 } : {}}
      onClick={canInteract ? onClick : undefined}
    >
      {/* Mastery Badge */}
      {status === 'mastered' && (
        <div className="absolute top-[-8px] left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent bg-[length:200%_auto] px-1.5 md:px-2 py-0.5 rounded-sm text-[8px] md:text-[10px] font-cinzel uppercase tracking-wider text-[var(--bg-dark)] shimmer whitespace-nowrap">
          Mastered
        </div>
      )}

      {/* Node Frame */}
      <div className={`relative ${isBoss ? 'w-[72px] h-[72px] md:w-[80px] md:h-[80px] lg:w-[90px] lg:h-[90px]' : 'w-14 h-14 md:w-16 md:h-16 lg:w-[70px] lg:h-[70px]'} mx-auto mb-1.5 md:mb-2`}>
        {/* Border */}
        <div
          className={`absolute inset-0 rounded-${
            isBoss ? 'full' : 'xl'
          } border-${isBoss ? '4' : '3'} transition-all ${
            status === 'available' ? 'pulse-gold' : ''
          }`}
          style={{ borderColor }}
        />

        {/* Icon */}
        <div
          className={`absolute inset-[3px] bg-[var(--bg-card)] rounded-${
            isBoss ? 'full' : 'xl'
          } flex items-center justify-center ${isBoss ? 'text-3xl md:text-4xl' : 'text-2xl md:text-3xl'} ${
            status === 'mastered'
              ? 'bg-gradient-to-br from-[rgba(212,175,55,0.2)] to-[rgba(212,175,55,0.05)]'
              : ''
          }`}
        >
          {skill.icon}
        </div>

        {/* Points Badge */}
        <div
          className={`absolute bottom-[-4px] right-[-4px] md:bottom-[-5px] md:right-[-5px] px-1.5 md:px-2 py-0.5 rounded-md md:rounded-lg text-[9px] md:text-[11px] font-mono border-2 ${
            status === 'mastered'
              ? 'bg-[var(--bg-card)] border-[var(--gold)] text-[var(--gold)]'
              : status === 'unlocked'
              ? 'bg-[var(--bg-dark)] border-[var(--green)] text-[var(--green-glow)]'
              : 'bg-[var(--bg-dark)] border-[var(--border)] text-[var(--text-dim)]'
          }`}
        >
          {skill.points}
        </div>
      </div>

      {/* Skill Name */}
      <div
        className={`text-[10px] md:text-xs leading-tight ${
          status === 'locked' ? 'text-[var(--text-dim)]' : 'text-[var(--text)]'
        }`}
      >
        {skill.name}
      </div>
    </motion.div>
  );
}

function getBorderColor(status: SkillStatus): string {
  switch (status) {
    case 'locked':
      return 'var(--border)';
    case 'available':
      return 'var(--gold)';
    case 'unlocked':
      return 'var(--green)';
    case 'mastered':
      return 'var(--gold)';
    default:
      return 'var(--border)';
  }
}
