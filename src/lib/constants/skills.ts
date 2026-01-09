import { Skill, Tier } from '@/types';

// Tier 1 Skills - Foundations (Levels 1-10)
export const TIER1_SKILLS: Skill[] = [
  {
    id: 't1s1',
    name: 'Accounting Basics',
    icon: '📚',
    status: 'available', // First skills start available
    points: '0/3',
    desc: 'Understand why accounting exists and who uses financial information.',
    xp: 100,
    time: '30 min',
    objectives: [
      'Define accounting purpose',
      'Identify stakeholders',
      'Explain GAAP basics'
    ]
  },
  {
    id: 't1s2',
    name: 'The Equation',
    icon: '⚖️',
    status: 'available',
    points: '0/3',
    desc: 'Master Assets = Liabilities + Equity - the foundation of all accounting.',
    xp: 150,
    time: '45 min',
    objectives: [
      'Apply accounting equation',
      'Classify transactions',
      'Balance simple scenarios'
    ]
  },
  {
    id: 't1s3',
    name: 'Business Types',
    icon: '🏢',
    status: 'available',
    points: '0/2',
    desc: 'Understand sole traders, partnerships, companies, and trusts.',
    xp: 100,
    time: '30 min',
    objectives: [
      'Compare structures',
      'Identify tax implications'
    ]
  },
  {
    id: 't1s4',
    name: 'Double Entry',
    icon: '📐',
    status: 'locked',
    points: '0/3',
    desc: 'Every transaction has two sides. Master debits and credits.',
    xp: 200,
    time: '60 min',
    objectives: [
      'Understand debits and credits',
      'Record basic transactions',
      'Create journal entries',
      'Post to ledger accounts'
    ],
    reqs: ['Accounting Basics', 'The Equation']
  },
  {
    id: 't1s5',
    name: 'Journals & Ledgers',
    icon: '📓',
    status: 'locked',
    points: '0/3',
    desc: 'Learn the books of prime entry and how transactions flow through them.',
    xp: 175,
    time: '50 min',
    objectives: [
      'Create journal entries',
      'Maintain ledger accounts',
      'Trace transaction flow'
    ],
    reqs: ['Double Entry']
  },
  {
    id: 't1s6',
    name: 'Trial Balance',
    icon: '⚖️',
    status: 'locked',
    points: '0/2',
    desc: 'Verify your books balance with this essential checking tool.',
    xp: 150,
    time: '40 min',
    objectives: [
      'Extract trial balance',
      'Identify errors',
      'Correct imbalances'
    ],
    reqs: ['Journals & Ledgers']
  },
  {
    id: 't1s7',
    name: 'Boss: Foundation Test',
    icon: '⚔️',
    status: 'locked',
    points: '0/1',
    desc: 'BOSS FIGHT: Record a full day of TPB Kitchens transactions and produce a balanced trial balance.',
    xp: 500,
    time: '90 min',
    objectives: [
      'Record 15+ transactions',
      'Maintain accuracy',
      'Balance the books'
    ],
    reqs: ['All Tier 1 Skills'],
    boss: true
  }
];

// Tier 1 metadata
export const TIER1: Tier = {
  id: 'tier1',
  number: 1,
  name: 'Foundations',
  levelRange: '1-10',
  description: 'Master the fundamental language of business',
  skills: TIER1_SKILLS,
  completed: 0,
  total: 7
};

// All tiers (Phase 1: only Tier 1)
export const TIERS: Tier[] = [TIER1];

// Helper to get skill by ID
export function getSkillById(id: string): Skill | undefined {
  for (const tier of TIERS) {
    const skill = tier.skills.find(s => s.id === id);
    if (skill) return skill;
  }
  return undefined;
}

// Helper to get tier by number
export function getTierByNumber(tierNumber: number): Tier | undefined {
  return TIERS.find(t => t.number === tierNumber);
}

// Get prerequisites for a skill
export function getPrerequisites(skillId: string): string[] {
  const skill = getSkillById(skillId);
  if (!skill || !skill.reqs) return [];

  // Special case for boss fight "All Tier 1 Skills"
  if (skill.reqs.includes('All Tier 1 Skills')) {
    return TIER1_SKILLS.filter(s => !s.boss).map(s => s.id);
  }

  // Map skill names to IDs
  const prereqIds: string[] = [];
  for (const tier of TIERS) {
    for (const s of tier.skills) {
      if (skill.reqs.includes(s.name)) {
        prereqIds.push(s.id);
      }
    }
  }
  return prereqIds;
}
