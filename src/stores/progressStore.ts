import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  UserProfile,
  SkillProgress,
  ObjectiveProgress,
  UserStats
} from '@/types';
import { DEFAULT_PROFILE } from '@/lib/constants/levels';
import {
  getLevelFromXP,
  getXPProgress,
  calculateObjectiveXP,
  calculateMasteryBonusXP,
  formatTime
} from '@/lib/utils/xp-calculator';
import { TIER1_SKILLS } from '@/lib/constants/skills';

interface ProgressState {
  // User profile
  profile: UserProfile | null;

  // Skill progress (indexed by skill_id)
  skillProgress: Map<string, SkillProgress>;

  // Objective progress (indexed by skill_id)
  objectiveProgress: Map<string, ObjectiveProgress[]>;

  // Loading state
  isLoading: boolean;

  // Actions
  initializeProfile: (displayName: string) => void;
  completeObjective: (skillId: string, objectiveIndex: number) => void;
  awardXP: (amount: number) => void;
  updateStats: () => void;

  // Getters
  getSkillProgress: (skillId: string) => SkillProgress | undefined;
  getObjectiveProgress: (skillId: string) => ObjectiveProgress[];
  getStats: () => UserStats;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      profile: null,
      skillProgress: new Map(),
      objectiveProgress: new Map(),
      isLoading: false,

      initializeProfile: (displayName: string) => {
        const profile: UserProfile = {
          id: 'local-user',
          displayName,
          ...DEFAULT_PROFILE,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        set({ profile });
      },

      completeObjective: (skillId: string, objectiveIndex: number) => {
        const { profile, objectiveProgress, skillProgress } = get();
        if (!profile) return;

        // Get current objectives for this skill
        const currentObjectives = objectiveProgress.get(skillId) || [];

        // Check if already completed
        const existing = currentObjectives.find(o => o.objectiveIndex === objectiveIndex);
        if (existing?.completed) return;

        // Create new objective progress
        const newObjective: ObjectiveProgress = {
          skillId,
          objectiveIndex,
          completed: true,
          completedAt: new Date().toISOString()
        };

        // Update objectives
        const updatedObjectives = existing
          ? currentObjectives.map(o =>
              o.objectiveIndex === objectiveIndex ? newObjective : o
            )
          : [...currentObjectives, newObjective];

        objectiveProgress.set(skillId, updatedObjectives);

        // Award XP for completing objective
        const skill = TIER1_SKILLS.find(s => s.id === skillId);
        if (skill) {
          const xpReward = calculateObjectiveXP(skill.xp, skill.objectives.length);
          get().awardXP(xpReward);

          // Update skill progress
          const completedCount = updatedObjectives.filter(o => o.completed).length;
          const totalObjectives = skill.objectives.length;
          const pointsString = `${completedCount}/${totalObjectives}`;

          const skillProg = skillProgress.get(skillId) || {
            skillId,
            status: 'unlocked',
            pointsEarned: 0,
            pointsTotal: totalObjectives,
            lastAccessedAt: new Date().toISOString()
          };

          skillProgress.set(skillId, {
            ...skillProg,
            pointsEarned: completedCount,
            startedAt: skillProg.startedAt || new Date().toISOString(),
            lastAccessedAt: new Date().toISOString()
          });

          // Check if skill is now mastered
          if (completedCount === totalObjectives) {
            skillProgress.set(skillId, {
              ...skillProgress.get(skillId)!,
              status: 'mastered',
              completedAt: new Date().toISOString()
            });

            // Award mastery bonus XP
            const bonusXP = calculateMasteryBonusXP(skill.xp);
            get().awardXP(bonusXP);

            // Update stats
            set(state => ({
              profile: state.profile ? {
                ...state.profile,
                totalSkillsMastered: state.profile.totalSkillsMastered + 1,
                skillPoints: state.profile.skillPoints + 1
              } : null
            }));
          }
        }

        set({
          objectiveProgress: new Map(objectiveProgress),
          skillProgress: new Map(skillProgress)
        });

        get().updateStats();
      },

      awardXP: (amount: number) => {
        set(state => {
          if (!state.profile) return state;

          const newXP = state.profile.currentXP + amount;
          const newLevel = getLevelFromXP(newXP);
          const leveledUp = newLevel > state.profile.currentLevel;

          return {
            profile: {
              ...state.profile,
              currentXP: newXP,
              currentLevel: newLevel,
              skillPoints: leveledUp
                ? state.profile.skillPoints + 1
                : state.profile.skillPoints,
              updatedAt: new Date().toISOString()
            }
          };
        });
      },

      updateStats: () => {
        const { profile } = get();
        if (profile) {
          set({
            profile: {
              ...profile,
              updatedAt: new Date().toISOString()
            }
          });
        }
      },

      getSkillProgress: (skillId: string) => {
        return get().skillProgress.get(skillId);
      },

      getObjectiveProgress: (skillId: string) => {
        return get().objectiveProgress.get(skillId) || [];
      },

      getStats: (): UserStats => {
        const { profile, skillProgress } = get();
        if (!profile) {
          return {
            totalSkills: '0 / 7',
            bossFightsWon: '0 / 1',
            timeInvested: '0h',
            currentStreak: '0 days'
          };
        }

        const masteredSkills = Array.from(skillProgress.values()).filter(
          p => p.status === 'mastered'
        ).length;

        return {
          totalSkills: `${masteredSkills} / 7`,
          bossFightsWon: `${profile.totalBossFightsWon} / 1`,
          timeInvested: formatTime(profile.totalTimeInvestedMinutes),
          currentStreak: profile.currentStreakDays > 0
            ? `${profile.currentStreakDays} days 🔥`
            : '0 days'
        };
      }
    }),
    {
      name: 'ledgermaster-progress',
      partialize: (state) => ({
        profile: state.profile,
        skillProgress: Array.from(state.skillProgress.entries()),
        objectiveProgress: Array.from(state.objectiveProgress.entries())
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Convert arrays back to Maps
          state.skillProgress = new Map(state.skillProgress as any);
          state.objectiveProgress = new Map(state.objectiveProgress as any);
        }
      }
    }
  )
);
