'use client';

import { Tier } from '@/types';
import { useUIStore } from '@/stores/uiStore';
import { useProgressStore } from '@/stores/progressStore';
import SkillNode from './SkillNode';
import { calculateSkillStatus } from '@/lib/utils/skill-calculator';

interface SkillTreeProps {
  tier: Tier;
}

export default function SkillTree({ tier }: SkillTreeProps) {
  const selectedSkillId = useUIStore(state => state.selectedSkillId);
  const openChat = useUIStore(state => state.openChat);
  const skillProgress = useProgressStore(state => state.skillProgress);
  const objectiveProgress = useProgressStore(state => state.objectiveProgress);

  // Update skill statuses based on actual progress
  const skillsWithStatus = tier.skills.map(skill => {
    const status = calculateSkillStatus(skill, skillProgress, objectiveProgress);
    const objectives = objectiveProgress.get(skill.id) || [];
    const completedCount = objectives.filter(o => o.completed).length;
    const points = `${completedCount}/${skill.objectives.length}`;

    return {
      ...skill,
      status,
      points
    };
  });

  // Group skills into rows (3 per row, boss alone at end)
  const rows: typeof skillsWithStatus[][] = [];
  let currentRow: typeof skillsWithStatus[] = [];

  skillsWithStatus.forEach((skill, index) => {
    if (skill.boss) {
      if (currentRow.length > 0) {
        rows.push(currentRow);
        currentRow = [];
      }
      rows.push([skill]);
    } else {
      currentRow.push(skill);
      if (currentRow.length >= 3 || index === skillsWithStatus.length - 1) {
        rows.push(currentRow);
        currentRow = [];
      }
    }
  });

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
      {/* Tier Header */}
      <div className="text-center mb-6 md:mb-8">
        <h2 className="font-cinzel text-2xl md:text-3xl lg:text-4xl text-[var(--gold)] mb-2 [text-shadow:0_0_30px_rgba(212,175,55,0.3)]">
          {tier.name}
        </h2>
        <p className="text-[var(--text-dim)] text-sm md:text-base lg:text-lg mb-3 md:mb-4 px-4">{tier.description}</p>
        <span className="inline-block mt-2 px-3 md:px-4 py-1 md:py-1.5 bg-[var(--bg-card)] border border-[var(--border)] rounded-full font-mono text-xs md:text-sm text-[var(--gold)]">
          Levels {tier.levelRange}
        </span>
      </div>

      {/* Skill Tree */}
      <div className="flex flex-col items-center gap-8 md:gap-10 lg:gap-12 py-4 md:py-6 lg:py-8">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="relative">
            {/* Connection Line */}
            {rowIndex > 0 && (
              <div className="absolute top-[-1.5rem] left-1/2 transform -translate-x-1/2 w-0.5 h-6 bg-[var(--border)]" />
            )}

            {/* Skill Row */}
            <div className="flex justify-center gap-4 md:gap-6 lg:gap-8">
              {row.map(skill => (
                <SkillNode
                  key={skill.id}
                  skill={skill}
                  isSelected={selectedSkillId === skill.id}
                  onClick={() => openChat(skill.id)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
