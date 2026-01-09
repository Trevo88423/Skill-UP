'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/stores/userStore';

export default function HomePage() {
  const router = useRouter();
  const isOnboardingComplete = useUserStore(state => state.isOnboardingComplete);

  useEffect(() => {
    // Check if onboarding is complete
    if (isOnboardingComplete()) {
      router.push('/dashboard');
    } else {
      router.push('/onboarding');
    }
  }, [isOnboardingComplete, router]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen bg-[var(--bg-dark)] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] rounded-xl flex items-center justify-center font-cinzel font-bold text-3xl text-[var(--bg-dark)] mx-auto mb-4 animate-pulse">
          ₿
        </div>
        <div className="text-[var(--text-dim)]">Loading...</div>
      </div>
    </div>
  );
}
