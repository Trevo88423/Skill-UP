import { create } from 'zustand';
import { Skill } from '@/types';

interface UIState {
  // Selected tier/skill
  currentTier: number;
  selectedSkillId: string | null;

  // Tooltip
  tooltipVisible: boolean;
  tooltipPosition: { x: number; y: number };
  tooltipSkill: Skill | null;

  // Modals
  activeModal: 'lesson' | 'practice' | 'assessment' | null;

  // Chat
  chatOpen: boolean;
  chatSkillId: string | null;

  // Actions
  setCurrentTier: (tier: number) => void;
  selectSkill: (skillId: string | null) => void;
  showTooltip: (skill: Skill, position: { x: number; y: number }) => void;
  hideTooltip: () => void;
  openModal: (modal: UIState['activeModal']) => void;
  closeModal: () => void;
  openChat: (skillId: string) => void;
  closeChat: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  currentTier: 1,
  selectedSkillId: null,

  tooltipVisible: false,
  tooltipPosition: { x: 0, y: 0 },
  tooltipSkill: null,

  activeModal: null,

  chatOpen: false,
  chatSkillId: null,

  setCurrentTier: (tier) => set({ currentTier: tier }),

  selectSkill: (skillId) => set({ selectedSkillId: skillId }),

  showTooltip: (skill, position) =>
    set({
      tooltipVisible: true,
      tooltipSkill: skill,
      tooltipPosition: position
    }),

  hideTooltip: () => set({ tooltipVisible: false }),

  openModal: (modal) => set({ activeModal: modal }),

  closeModal: () => set({ activeModal: null }),

  openChat: (skillId) => set({ chatOpen: true, chatSkillId: skillId, selectedSkillId: skillId }),

  closeChat: () => set({ chatOpen: false })
}));
