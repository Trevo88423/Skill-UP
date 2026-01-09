import { SkillStatus } from './skill.types';

// User profile data
export interface UserProfile {
  id: string;
  email?: string;
  displayName: string;
  avatarUrl?: string;

  // Progression
  currentLevel: number;
  currentXP: number;
  skillPoints: number;

  // Stats
  totalSkillsMastered: number;
  totalBossFightsWon: number;
  totalTimeInvestedMinutes: number;
  currentStreakDays: number;

  createdAt: string;
  updatedAt: string;
}

// Skill progress for a specific user
export interface SkillProgress {
  skillId: string;
  status: SkillStatus;
  pointsEarned: number;
  pointsTotal: number;

  startedAt?: string;
  completedAt?: string;
  lastAccessedAt: string;
}

// Objective progress for a specific skill
export interface ObjectiveProgress {
  skillId: string;
  objectiveIndex: number;
  completed: boolean;
  completedAt?: string;
}

// User stats displayed in sidebar
export interface UserStats {
  totalSkills: string; // e.g., '3 / 36'
  bossFightsWon: string; // e.g., '0 / 5'
  timeInvested: string; // e.g., '4h 32m'
  currentStreak: string; // e.g., '3 days 🔥'
}

// XP progress data
export interface XPProgress {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
  progressPercentage: number; // 0-100
}

// Boss fight attempt
export interface BossAttempt {
  id: string;
  userId: string;
  bossSkillId: string;
  passed: boolean;
  score: number; // 0-100
  feedback: string;
  attemptedAt: string;
}
