import { Skill, SkillStatus, SkillProgress, ObjectiveProgress } from '@/types';
import { getPrerequisites } from '../constants/skills';

/**
 * Calculate skill status based on progress and prerequisites
 */
export function calculateSkillStatus(
  skill: Skill,
  skillProgressMap: Map<string, SkillProgress>,
  objectiveProgressMap: Map<string, ObjectiveProgress[]>
): SkillStatus {
  const progress = skillProgressMap.get(skill.id);
  const objectives = objectiveProgressMap.get(skill.id) || [];

  // 1. Check if mastered (all objectives complete)
  const completedObjectives = objectives.filter(o => o.completed).length;
  const totalObjectives = skill.objectives.length;

  if (completedObjectives === totalObjectives && totalObjectives > 0) {
    return 'mastered';
  }

  // 2. Check if unlocked (some progress made)
  if (progress && completedObjectives > 0) {
    return 'unlocked';
  }

  // 3. Check prerequisites
  const prereqIds = getPrerequisites(skill.id);
  const allPrereqsMastered = prereqIds.every(prereqId => {
    const prereqProgress = skillProgressMap.get(prereqId);
    const prereqObjectives = objectiveProgressMap.get(prereqId) || [];
    const prereqSkill = skill; // We'd need to look this up, but for now we check objectives

    // A prereq is mastered if all its objectives are complete
    const prereqCompleted = prereqObjectives.filter(o => o.completed).length;
    // We need to know the total objectives for the prereq skill
    // For now, we'll check if the progress status is mastered
    return prereqProgress?.status === 'mastered' ||
      (prereqObjectives.length > 0 && prereqCompleted === prereqObjectives.length);
  });

  if (allPrereqsMastered) {
    return 'available';
  }

  // 4. Locked (default)
  return 'locked';
}

/**
 * Update skill points string based on completed objectives
 */
export function calculateSkillPoints(
  completedObjectives: number,
  totalObjectives: number
): string {
  return `${completedObjectives}/${totalObjectives}`;
}

/**
 * Check if a skill can be started (not locked)
 */
export function canStartSkill(status: SkillStatus): boolean {
  return status === 'available' || status === 'unlocked';
}

/**
 * Check if a skill is complete
 */
export function isSkillMastered(status: SkillStatus): boolean {
  return status === 'mastered';
}

/**
 * Get CSS class for skill status
 */
export function getSkillStatusClass(status: SkillStatus): string {
  const baseClasses = 'skill-node';
  const statusClasses = {
    locked: 'opacity-40 cursor-not-allowed',
    available: 'cursor-pointer pulse-gold',
    unlocked: 'cursor-pointer',
    mastered: 'cursor-pointer'
  };

  return `${baseClasses} ${statusClasses[status]}`;
}
