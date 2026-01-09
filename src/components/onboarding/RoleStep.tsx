'use client';

import { motion } from 'framer-motion';
import { useUserStore } from '@/stores/userStore';
import { UserRole, ROLE_INFO } from '@/types';

const ROLE_ICONS: Record<UserRole, string> = {
  business_owner: '🏪',
  bookkeeper: '📊',
  employee: '💼',
  student: '📚'
};

export default function RoleStep() {
  const draftDisplayName = useUserStore(state => state.draftDisplayName);
  const draftRole = useUserStore(state => state.draftRole);
  const setDisplayName = useUserStore(state => state.setDisplayName);
  const setRole = useUserStore(state => state.setRole);

  const roles = Object.entries(ROLE_INFO) as [UserRole, typeof ROLE_INFO[UserRole]][];

  return (
    <div className="space-y-8 max-w-xl mx-auto">
      {/* Name Input */}
      <div className="space-y-3">
        <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider text-center">
          What should we call you?
        </label>
        <input
          type="text"
          value={draftDisplayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Enter your name"
          className="w-full bg-[var(--bg-card)] border-2 border-[var(--border)] rounded-lg px-4 py-4 text-lg text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--gold)] focus:outline-none transition-colors text-center"
          autoFocus
        />
      </div>

      {/* Role Selection */}
      <div className="space-y-4">
        <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider text-center">
          What best describes you?
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {roles.map(([role, info]) => (
            <motion.button
              key={role}
              onClick={() => setRole(role)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                relative w-full p-4 rounded-xl border-2 text-center transition-all
                ${draftRole === role
                  ? 'bg-[var(--bg-card)] border-[var(--gold)] shadow-[0_0_20px_rgba(212,175,55,0.2)]'
                  : 'bg-[var(--bg-panel)] border-[var(--border)] hover:border-[var(--gold-dark)]'
                }
              `}
            >
              {/* Selection indicator */}
              {draftRole === role && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--gold)] flex items-center justify-center text-[var(--bg-dark)] text-sm"
                >
                  ✓
                </motion.div>
              )}

              {/* Icon */}
              <div className={`
                text-3xl w-14 h-14 mx-auto mb-3 flex items-center justify-center rounded-xl
                ${draftRole === role
                  ? 'bg-gradient-to-br from-[var(--gold)] to-[var(--gold-dark)]'
                  : 'bg-[var(--bg-card)]'
                }
              `}>
                {ROLE_ICONS[role]}
              </div>

              {/* Text */}
              <div className={`
                font-cinzel font-semibold mb-1
                ${draftRole === role ? 'text-[var(--gold)]' : 'text-[var(--text)]'}
              `}>
                {info.label}
              </div>
              <div className="text-xs text-[var(--text-dim)] leading-tight">
                {info.description}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
