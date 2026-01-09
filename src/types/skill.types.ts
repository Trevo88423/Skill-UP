// Skill status types
export type SkillStatus = 'locked' | 'available' | 'unlocked' | 'mastered';

// Individual skill definition
export interface Skill {
  id: string; // e.g., 't1s1', 't1s2'
  name: string;
  icon: string; // Emoji
  status: SkillStatus;
  points: string; // e.g., '3/3', '1/3'
  desc: string;
  xp: number; // XP reward
  time: string; // Estimated time (e.g., '30 min')
  objectives: string[]; // Learning objectives
  reqs?: string[]; // Prerequisites (skill names)
  boss?: boolean; // Is this a boss fight?
}

// Tier metadata
export interface Tier {
  id: string; // e.g., 'tier1', 'tier2'
  number: number; // 1, 2, 3, 4, 5
  name: string;
  levelRange: string; // e.g., '1-10'
  description: string;
  skills: Skill[];
  completed: number; // Number of completed skills
  total: number; // Total skills in tier
}

// Tier navigation button data
export interface TierButton {
  tier: number;
  name: string;
  icon: string;
  completed: number;
  total: number;
  locked: boolean;
}
