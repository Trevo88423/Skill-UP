'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore, OnboardingStep } from '@/stores/userStore';
import { RoleStep, BusinessStep, ConnectionStep } from '@/components/onboarding';

const STEP_INFO: Record<OnboardingStep, { number: number; title: string; subtitle: string }> = {
  role: {
    number: 1,
    title: 'About You',
    subtitle: 'Tell us who you are'
  },
  business: {
    number: 2,
    title: 'Your Business',
    subtitle: 'Optional business context'
  },
  connection: {
    number: 3,
    title: 'Connect Software',
    subtitle: 'Link your accounting data'
  },
  complete: {
    number: 4,
    title: 'Ready!',
    subtitle: 'Start your journey'
  }
};

export default function OnboardingPage() {
  const router = useRouter();

  const currentStep = useUserStore(state => state.currentStep);
  const isOnboarding = useUserStore(state => state.isOnboarding);
  const startOnboarding = useUserStore(state => state.startOnboarding);
  const nextStep = useUserStore(state => state.nextStep);
  const prevStep = useUserStore(state => state.prevStep);
  const completeOnboarding = useUserStore(state => state.completeOnboarding);
  const isOnboardingComplete = useUserStore(state => state.isOnboardingComplete);

  // Subscribe to draft values to trigger re-renders for button state
  const draftDisplayName = useUserStore(state => state.draftDisplayName);
  const draftRole = useUserStore(state => state.draftRole);
  const draftHasBusiness = useUserStore(state => state.draftHasBusiness);
  const draftBusiness = useUserStore(state => state.draftBusiness);

  // Start onboarding on mount if not already
  useEffect(() => {
    if (!isOnboarding && !isOnboardingComplete()) {
      startOnboarding();
    }
  }, [isOnboarding, isOnboardingComplete, startOnboarding]);

  // Redirect if already completed
  useEffect(() => {
    if (isOnboardingComplete()) {
      router.push('/dashboard');
    }
  }, [isOnboardingComplete, router]);

  const handleNext = () => {
    if (currentStep === 'connection') {
      // Complete onboarding
      completeOnboarding();
      router.push('/dashboard');
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    prevStep();
  };

  const stepInfo = STEP_INFO[currentStep];

  // Compute canProceed based on current step and draft values
  const canProceed = (() => {
    switch (currentStep) {
      case 'role':
        return draftDisplayName.trim().length > 0 && draftRole !== null;
      case 'business':
        if (draftHasBusiness) {
          return !!(draftBusiness.name && draftBusiness.industry && draftBusiness.structure);
        }
        return true;
      case 'connection':
        return true;
      default:
        return false;
    }
  })();

  return (
    <div className="min-h-screen bg-[var(--bg-dark)] text-[var(--text)] flex flex-col">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(107,76,154,0.08)_0%,transparent_50%),radial-gradient(ellipse_at_80%_80%,rgba(212,175,55,0.05)_0%,transparent_50%),radial-gradient(ellipse_at_50%_50%,rgba(10,10,15,1)_0%,rgba(10,10,15,1)_100%)]" />
      </div>

      {/* Header */}
      <header className="relative z-10 p-6 flex items-center justify-center border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)] rounded-lg flex items-center justify-center font-cinzel font-bold text-xl text-[var(--bg-dark)]">
            ₿
          </div>
          <h1 className="font-cinzel text-2xl font-bold text-[var(--gold)] tracking-[0.1em]">
            LEDGERMASTER
          </h1>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="relative z-10 px-6 py-6">
        <div className="max-w-md mx-auto">
          {/* Steps row */}
          <div className="flex items-center justify-between">
            {(['role', 'business', 'connection'] as OnboardingStep[]).map((step, index) => {
              const info = STEP_INFO[step];
              const isActive = step === currentStep;
              const isComplete = info.number < stepInfo.number;

              return (
                <div key={step} className="flex items-center flex-1">
                  {/* Circle */}
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all shrink-0
                      ${isComplete
                        ? 'bg-[var(--gold)] text-[var(--bg-dark)]'
                        : isActive
                          ? 'bg-[var(--bg-card)] border-2 border-[var(--gold)] text-[var(--gold)]'
                          : 'bg-[var(--bg-panel)] border-2 border-[var(--border)] text-[var(--text-dim)]'
                      }
                    `}
                  >
                    {isComplete ? '✓' : info.number}
                  </div>

                  {/* Connector line */}
                  {index < 2 && (
                    <div className={`flex-1 h-0.5 mx-2 ${isComplete ? 'bg-[var(--gold)]' : 'bg-[var(--border)]'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Labels row */}
          <div className="flex justify-between mt-2">
            <span className={`text-xs w-10 text-center ${currentStep === 'role' ? 'text-[var(--gold)]' : 'text-[var(--text-dim)]'}`}>About You</span>
            <span className={`text-xs w-10 text-center ${currentStep === 'business' ? 'text-[var(--gold)]' : 'text-[var(--text-dim)]'}`}>Business</span>
            <span className={`text-xs w-10 text-center ${currentStep === 'connection' ? 'text-[var(--gold)]' : 'text-[var(--text-dim)]'}`}>Connect</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-6 py-8">
        <div className="max-w-2xl w-full flex-1 flex flex-col">
          {/* Step Header */}
          <div className="text-center mb-8">
            <h2 className="font-cinzel text-2xl font-bold text-[var(--gold)] mb-2">
              {stepInfo.title}
            </h2>
            <p className="text-[var(--text-dim)]">
              {stepInfo.subtitle}
            </p>
          </div>

          {/* Step Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {currentStep === 'role' && <RoleStep />}
                {currentStep === 'business' && <BusinessStep />}
                {currentStep === 'connection' && <ConnectionStep />}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation */}
          <div className="mt-8 flex items-center justify-between">
            {/* Back Button */}
            {currentStep !== 'role' ? (
              <button
                onClick={handleBack}
                className="px-6 py-3 rounded-lg border border-[var(--border)] text-[var(--text-dim)] hover:border-[var(--gold-dark)] hover:text-[var(--text)] transition-colors"
              >
                ← Back
              </button>
            ) : (
              <div />
            )}

            {/* Next/Complete Button */}
            <motion.button
              onClick={handleNext}
              disabled={!canProceed}
              whileHover={canProceed ? { scale: 1.02 } : {}}
              whileTap={canProceed ? { scale: 0.98 } : {}}
              className={`
                px-8 py-3 rounded-lg font-cinzel font-semibold transition-all
                ${canProceed
                  ? 'bg-gradient-to-r from-[var(--gold)] to-[var(--gold-dark)] text-[var(--bg-dark)] shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]'
                  : 'bg-[var(--bg-panel)] text-[var(--text-dim)] cursor-not-allowed'
                }
              `}
            >
              {currentStep === 'connection' ? 'Start Learning →' : 'Continue →'}
            </motion.button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-4 text-center text-xs text-[var(--text-dim)] border-t border-[var(--border)]">
        Step {stepInfo.number} of 3
      </footer>
    </div>
  );
}
