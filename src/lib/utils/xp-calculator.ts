import { LEVEL_THRESHOLDS } from '../constants/levels';
import { XPProgress } from '@/types';

/**
 * Get XP required for a specific level
 */
export function getXPForLevel(level: number): number {
  return LEVEL_THRESHOLDS[level] || 0;
}

/**
 * Calculate current level from total XP
 */
export function getLevelFromXP(xp: number): number {
  let level = 1;
  for (const [lvl, requiredXP] of Object.entries(LEVEL_THRESHOLDS)) {
    if (xp >= requiredXP) {
      level = parseInt(lvl);
    } else {
      break;
    }
  }
  return level;
}

/**
 * Get detailed XP progress information
 */
export function getXPProgress(currentXP: number): XPProgress {
  const currentLevel = getLevelFromXP(currentXP);
  const currentLevelXP = LEVEL_THRESHOLDS[currentLevel];
  const nextLevelXP = LEVEL_THRESHOLDS[currentLevel + 1] || currentLevelXP;

  const xpIntoCurrentLevel = currentXP - currentLevelXP;
  const xpRequiredForNextLevel = nextLevelXP - currentLevelXP;
  const progressPercentage = xpRequiredForNextLevel > 0
    ? (xpIntoCurrentLevel / xpRequiredForNextLevel) * 100
    : 100;

  return {
    currentLevel,
    currentXP,
    nextLevelXP,
    progressPercentage: Math.min(100, Math.max(0, progressPercentage))
  };
}

/**
 * Calculate XP reward for completing an objective
 */
export function calculateObjectiveXP(skillTotalXP: number, totalObjectives: number): number {
  return Math.floor(skillTotalXP / totalObjectives);
}

/**
 * Calculate bonus XP for mastering a skill (20% bonus)
 */
export function calculateMasteryBonusXP(skillTotalXP: number): number {
  return Math.floor(skillTotalXP * 0.2);
}

/**
 * Format time in minutes to human-readable string
 */
export function formatTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
