'use client';

import { useState } from 'react';
import { useUIStore } from '@/stores/uiStore';
import { useProgressStore } from '@/stores/progressStore';
import { getSkillById } from '@/lib/constants/skills';
import { canStartSkill } from '@/lib/utils/skill-calculator';
import TutorChat from '@/components/chat/TutorChat';

export default function DetailPanel() {
  const [showChat, setShowChat] = useState(false);
  const selectedSkillId = useUIStore(state => state.selectedSkillId);
  const completeObjective = useProgressStore(state => state.completeObjective);
  const getObjectiveProgress = useProgressStore(state => state.getObjectiveProgress);

  if (!selectedSkillId) {
    return (
      <aside className="w-80 xl:w-[380px] bg-[var(--bg-panel)] border-l border-[var(--border)] p-4 xl:p-6 flex items-center justify-center">
        <div className="text-center text-[var(--text-dim)]">
          <div className="text-4xl mb-4">📚</div>
          <p className="text-sm">Select a skill to view details</p>
        </div>
      </aside>
    );
  }

  const skill = getSkillById(selectedSkillId);
  if (!skill) return null;

  const objectiveProgress = getObjectiveProgress(skill.id);

  const canStart = canStartSkill(skill.status);
  const isBoss = skill.boss || false;

  const handleObjectiveClick = (index: number) => {
    if (canStart && !isObjectiveComplete(index)) {
      completeObjective(skill.id, index);
    }
  };

  const isObjectiveComplete = (index: number): boolean => {
    return objectiveProgress.some(o => o.objectiveIndex === index && o.completed);
  };

  return (
    <>
      {/* Tutor Chat Modal */}
      <TutorChat
        skillName={skill.name}
        objectiveName={skill.objectives[0]}
        isOpen={showChat}
        onClose={() => setShowChat(false)}
      />

      {/* Detail Panel */}
    <aside className="w-80 xl:w-[380px] bg-[var(--bg-panel)] border-l border-[var(--border)] p-4 xl:p-6 flex flex-col gap-4 xl:gap-6 overflow-y-auto">
      {/* Header */}
      <div className="text-center pb-4 border-b border-[var(--border)]">
        <div className="w-16 xl:w-20 h-16 xl:h-20 mx-auto mb-3 xl:mb-4 bg-[var(--bg-card)] border-3 border-[var(--gold)] rounded-xl flex items-center justify-center text-4xl xl:text-5xl shadow-[0_0_30px_rgba(212,175,55,0.2)]">
          {skill.icon}
        </div>
        <h3 className="font-cinzel text-xl xl:text-2xl text-[var(--gold)] mb-1">{skill.name}</h3>
        <p className="text-xs xl:text-sm text-[var(--text-dim)]">
          {isBoss ? 'Boss Fight' : 'Skill'} • {skill.points}
        </p>
      </div>

      {/* Description */}
      <div className="text-sm text-[var(--text)] leading-relaxed">
        {skill.desc}
      </div>

      {/* Learning Objectives */}
      <div>
        <h4 className="font-cinzel text-sm text-[var(--text)] mb-3 uppercase tracking-wider">
          Learning Objectives
        </h4>
        <div className="space-y-3">
          {skill.objectives.map((objective, index) => {
            const isComplete = isObjectiveComplete(index);
            return (
              <div
                key={index}
                onClick={() => handleObjectiveClick(index)}
                className={`flex items-center gap-3 ${
                  canStart && !isComplete ? 'cursor-pointer' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded flex items-center justify-center text-sm flex-shrink-0 ${
                    isComplete
                      ? 'bg-[rgba(61,139,64,0.1)] border border-[var(--green)] text-[var(--green)]'
                      : 'bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-dim)]'
                  }`}
                >
                  {isComplete ? '✓' : '◯'}
                </div>
                <span
                  className={`flex-1 text-sm ${
                    isComplete ? 'text-[var(--green-glow)]' : 'text-[var(--text)]'
                  }`}
                >
                  {objective}
                </span>
                <span
                  className={`font-mono text-xs ${
                    isComplete ? 'text-[var(--green)]' : 'text-[var(--text-dim)]'
                  }`}
                >
                  {isComplete ? 'Done' : 'Pending'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 xl:space-y-3 mt-auto">
        <button
          onClick={() => setShowChat(true)}
          className={`w-full py-3 xl:py-4 px-3 xl:px-4 font-cinzel text-sm xl:text-base font-semibold rounded-lg uppercase tracking-wider transition-all ${
            skill.status === 'mastered'
              ? 'bg-[var(--bg-card)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--gold-dark)]'
              : canStart
              ? 'bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-[var(--bg-dark)] shadow-[0_4px_15px_rgba(212,175,55,0.3)] hover:-translate-y-0.5 hover:shadow-[0_6px_25px_rgba(212,175,55,0.4)]'
              : 'bg-[var(--bg-card)] text-[var(--text-dim)] border border-[var(--border)] opacity-50 cursor-not-allowed'
          }`}
          disabled={!canStart && skill.status !== 'mastered'}
        >
          {skill.status === 'mastered'
            ? 'Review Skill'
            : isBoss
            ? 'Attempt Boss Fight'
            : 'Start Learning'}
        </button>

        <button className="w-full py-2.5 xl:py-3 px-3 xl:px-4 bg-[var(--bg-card)] text-[var(--text)] border border-[var(--border)] rounded-lg font-cinzel font-semibold uppercase tracking-wider text-xs xl:text-sm hover:border-[var(--gold-dark)] transition-colors">
          Practice with TPB Data
        </button>
      </div>

      {/* Skill Info */}
      <div className="text-xs text-[var(--text-dim)] flex justify-between pt-4 border-t border-[var(--border)]">
        <span>XP Reward: <span className="text-[var(--gold)]">{skill.xp}</span></span>
        <span>Est. Time: <span className="text-[var(--gold)]">{skill.time}</span></span>
      </div>
    </aside>
    </>
  );
}
