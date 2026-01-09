import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  UserContext,
  UserRole,
  BusinessContext,
  XeroConnection,
  PrivacySettings,
  DEFAULT_PRIVACY_SETTINGS
} from '@/types';

// Onboarding step tracking
export type OnboardingStep = 'role' | 'business' | 'connection' | 'complete';

interface UserState {
  // User context data
  userContext: UserContext | null;

  // Onboarding flow state
  currentStep: OnboardingStep;
  isOnboarding: boolean;

  // Draft data during onboarding (before completion)
  draftDisplayName: string;
  draftRole: UserRole | null;
  draftHasBusiness: boolean;
  draftBusiness: Partial<BusinessContext>;
  draftXeroConnection: XeroConnection | null;

  // Actions - Onboarding flow
  startOnboarding: () => void;
  setStep: (step: OnboardingStep) => void;
  nextStep: () => void;
  prevStep: () => void;

  // Actions - Draft updates during onboarding
  setDisplayName: (name: string) => void;
  setRole: (role: UserRole) => void;
  setHasBusiness: (hasBusiness: boolean) => void;
  updateBusiness: (business: Partial<BusinessContext>) => void;
  setXeroConnection: (connection: XeroConnection | null) => void;

  // Actions - Complete onboarding
  completeOnboarding: () => void;

  // Actions - Post-onboarding updates
  updateUserContext: (updates: Partial<UserContext>) => void;
  updatePrivacySettings: (settings: Partial<PrivacySettings>) => void;
  disconnectXero: () => void;

  // Getters
  isOnboardingComplete: () => boolean;
  canProceedToNext: () => boolean;
}

const STEP_ORDER: OnboardingStep[] = ['role', 'business', 'connection', 'complete'];

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      // Initial state
      userContext: null,
      currentStep: 'role',
      isOnboarding: false,

      // Draft state
      draftDisplayName: '',
      draftRole: null,
      draftHasBusiness: false,
      draftBusiness: {},
      draftXeroConnection: null,

      // Start onboarding
      startOnboarding: () => {
        set({
          isOnboarding: true,
          currentStep: 'role',
          draftDisplayName: '',
          draftRole: null,
          draftHasBusiness: false,
          draftBusiness: {},
          draftXeroConnection: null
        });
      },

      // Step navigation
      setStep: (step: OnboardingStep) => {
        set({ currentStep: step });
      },

      nextStep: () => {
        const { currentStep } = get();
        const currentIndex = STEP_ORDER.indexOf(currentStep);
        if (currentIndex < STEP_ORDER.length - 1) {
          set({ currentStep: STEP_ORDER[currentIndex + 1] });
        }
      },

      prevStep: () => {
        const { currentStep } = get();
        const currentIndex = STEP_ORDER.indexOf(currentStep);
        if (currentIndex > 0) {
          set({ currentStep: STEP_ORDER[currentIndex - 1] });
        }
      },

      // Draft updates
      setDisplayName: (name: string) => {
        set({ draftDisplayName: name });
      },

      setRole: (role: UserRole) => {
        set({ draftRole: role });
      },

      setHasBusiness: (hasBusiness: boolean) => {
        set({
          draftHasBusiness: hasBusiness,
          // Clear business data if user says no business
          draftBusiness: hasBusiness ? get().draftBusiness : {}
        });
      },

      updateBusiness: (business: Partial<BusinessContext>) => {
        set({
          draftBusiness: { ...get().draftBusiness, ...business }
        });
      },

      setXeroConnection: (connection: XeroConnection | null) => {
        set({ draftXeroConnection: connection });
      },

      // Complete onboarding - save all draft data to user context
      completeOnboarding: () => {
        const {
          draftDisplayName,
          draftRole,
          draftHasBusiness,
          draftBusiness,
          draftXeroConnection
        } = get();

        if (!draftDisplayName || !draftRole) {
          console.error('Cannot complete onboarding: missing required fields');
          return;
        }

        const userContext: UserContext = {
          displayName: draftDisplayName,
          role: draftRole,
          hasBusiness: draftHasBusiness,
          business: draftHasBusiness && draftBusiness.name
            ? draftBusiness as BusinessContext
            : undefined,
          xeroConnection: draftXeroConnection || undefined,
          privacySettings: DEFAULT_PRIVACY_SETTINGS,
          onboardingCompleted: true,
          onboardingCompletedAt: new Date().toISOString()
        };

        set({
          userContext,
          isOnboarding: false,
          currentStep: 'complete'
        });
      },

      // Post-onboarding updates
      updateUserContext: (updates: Partial<UserContext>) => {
        const { userContext } = get();
        if (userContext) {
          set({
            userContext: { ...userContext, ...updates }
          });
        }
      },

      updatePrivacySettings: (settings: Partial<PrivacySettings>) => {
        const { userContext } = get();
        if (userContext) {
          set({
            userContext: {
              ...userContext,
              privacySettings: { ...userContext.privacySettings, ...settings }
            }
          });
        }
      },

      disconnectXero: () => {
        const { userContext } = get();
        if (userContext) {
          set({
            userContext: {
              ...userContext,
              xeroConnection: undefined
            }
          });
        }
      },

      // Getters
      isOnboardingComplete: () => {
        return get().userContext?.onboardingCompleted ?? false;
      },

      canProceedToNext: () => {
        const { currentStep, draftDisplayName, draftRole, draftHasBusiness, draftBusiness } = get();

        switch (currentStep) {
          case 'role':
            return draftDisplayName.trim().length > 0 && draftRole !== null;

          case 'business':
            // Can always proceed - business is optional
            // But if they said they have a business, require basic info
            if (draftHasBusiness) {
              return !!(draftBusiness.name && draftBusiness.industry && draftBusiness.structure);
            }
            return true;

          case 'connection':
            // Can always proceed - connection is optional
            return true;

          default:
            return false;
        }
      }
    }),
    {
      name: 'ledgermaster-user',
      partialize: (state) => ({
        userContext: state.userContext
      })
    }
  )
);
