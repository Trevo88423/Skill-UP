'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useProgressStore } from '@/stores/progressStore';
import { useUserStore } from '@/stores/userStore';
import { useUIStore } from '@/stores/uiStore';
import { getTierByNumber, getSkillById } from '@/lib/constants/skills';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import SkillTree from '@/components/skill-tree/SkillTree';
import TutorChat from '@/components/chat/TutorChat';

export default function DashboardPage() {
  const router = useRouter();
  const profile = useProgressStore(state => state.profile);
  const initializeProfile = useProgressStore(state => state.initializeProfile);
  const currentTier = useUIStore(state => state.currentTier);
  const selectSkill = useUIStore(state => state.selectSkill);

  // Chat state
  const chatOpen = useUIStore(state => state.chatOpen);
  const chatSkillId = useUIStore(state => state.chatSkillId);
  const closeChat = useUIStore(state => state.closeChat);

  // User context from onboarding
  const userContext = useUserStore(state => state.userContext);
  const isOnboardingComplete = useUserStore(state => state.isOnboardingComplete);

  // Get skill for chat
  const chatSkill = chatSkillId ? getSkillById(chatSkillId) : null;

  // Redirect to onboarding if not completed
  useEffect(() => {
    if (!isOnboardingComplete()) {
      router.push('/onboarding');
    }
  }, [isOnboardingComplete, router]);

  // Initialize profile if doesn't exist (use name from user context)
  useEffect(() => {
    if (!profile && userContext) {
      initializeProfile(userContext.displayName);
      // Auto-select first skill
      selectSkill('t1s1');
    }
  }, [profile, userContext, initializeProfile, selectSkill]);

  const tier = getTierByNumber(currentTier);

  if (!tier) {
    return <div>Loading...</div>;
  }

  return (
    <div className="h-screen flex flex-col bg-[var(--bg-dark)] text-[var(--text)] overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(107,76,154,0.08)_0%,transparent_50%),radial-gradient(ellipse_at_80%_80%,rgba(212,175,55,0.05)_0%,transparent_50%),radial-gradient(ellipse_at_50%_50%,rgba(10,10,15,1)_0%,rgba(10,10,15,1)_100%)]" />
      </div>

      {/* Decorative Corners - Hidden on mobile */}
      <div className="hidden lg:block fixed top-0 left-0 w-[150px] h-[150px] border-t-2 border-l-2 border-[var(--gold)] opacity-10 pointer-events-none z-[5]" />
      <div className="hidden lg:block fixed bottom-0 right-0 w-[150px] h-[150px] border-b-2 border-r-2 border-[var(--gold)] opacity-10 pointer-events-none z-[5]" />

      {/* Header */}
      <Header />

      {/* Main Content - fills remaining height */}
      <main className="flex flex-1 relative z-10 overflow-hidden">
        {/* Sidebar - hidden on mobile, collapsible */}
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        {/* Skill Tree - takes remaining space */}
        <SkillTree tier={tier} />
      </main>

      {/* Tutor Chat Modal */}
      <TutorChat
        skillId={chatSkillId || undefined}
        skillName={chatSkill?.name}
        objectiveName={chatSkill?.objectives[0]}
        isOpen={chatOpen}
        onClose={closeChat}
      />
    </div>
  );
}
