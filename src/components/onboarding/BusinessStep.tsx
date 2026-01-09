'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '@/stores/userStore';
import { Industry, BusinessStructure, INDUSTRY_LABELS } from '@/types';

const STRUCTURE_INFO: Record<BusinessStructure, { label: string; description: string }> = {
  sole_trader: { label: 'Sole Trader', description: 'Individual operating a business' },
  company: { label: 'Company', description: 'Pty Ltd or Ltd company' },
  partnership: { label: 'Partnership', description: 'Two or more people in business together' },
  trust: { label: 'Trust', description: 'Family or discretionary trust' }
};

export default function BusinessStep() {
  const draftHasBusiness = useUserStore(state => state.draftHasBusiness);
  const draftBusiness = useUserStore(state => state.draftBusiness);
  const setHasBusiness = useUserStore(state => state.setHasBusiness);
  const updateBusiness = useUserStore(state => state.updateBusiness);

  const industries = Object.entries(INDUSTRY_LABELS) as [Industry, string][];
  const structures = Object.entries(STRUCTURE_INFO) as [BusinessStructure, typeof STRUCTURE_INFO[BusinessStructure]][];

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      {/* Has Business Toggle */}
      <div className="space-y-4">
        <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider text-center">
          Do you have a business to practice with?
        </label>
        <div className="flex gap-4">
          <motion.button
            onClick={() => setHasBusiness(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              flex-1 p-4 rounded-lg border-2 text-center transition-all
              ${draftHasBusiness
                ? 'bg-[var(--bg-card)] border-[var(--gold)] text-[var(--gold)]'
                : 'bg-[var(--bg-panel)] border-[var(--border)] text-[var(--text)]'
              }
            `}
          >
            <div className="text-2xl mb-1">🏢</div>
            <div className="font-semibold">Yes, I have a business</div>
            <div className="text-xs text-[var(--text-dim)]">Learn with relevant examples</div>
          </motion.button>

          <motion.button
            onClick={() => setHasBusiness(false)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              flex-1 p-4 rounded-lg border-2 text-center transition-all
              ${!draftHasBusiness
                ? 'bg-[var(--bg-card)] border-[var(--gold)] text-[var(--gold)]'
                : 'bg-[var(--bg-panel)] border-[var(--border)] text-[var(--text)]'
              }
            `}
          >
            <div className="text-2xl mb-1">📚</div>
            <div className="font-semibold">No, just learning</div>
            <div className="text-xs text-[var(--text-dim)]">Use generic examples</div>
          </motion.button>
        </div>
      </div>

      {/* Business Details (conditional) */}
      <AnimatePresence>
        {draftHasBusiness && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-5 overflow-hidden"
          >
            {/* Business Name */}
            <div className="space-y-2">
              <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider">
                Business Name
              </label>
              <input
                type="text"
                value={draftBusiness.name || ''}
                onChange={(e) => updateBusiness({ name: e.target.value })}
                placeholder="e.g., Smith Plumbing"
                className="w-full bg-[var(--bg-card)] border-2 border-[var(--border)] rounded-lg px-4 py-3 text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--gold)] focus:outline-none transition-colors"
              />
            </div>

            {/* Industry */}
            <div className="space-y-2">
              <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider">
                Industry
              </label>
              <div className="grid grid-cols-2 gap-2">
                {industries.map(([industry, label]) => (
                  <button
                    key={industry}
                    onClick={() => updateBusiness({ industry })}
                    className={`
                      p-3 rounded-lg border-2 text-sm text-left transition-all
                      ${draftBusiness.industry === industry
                        ? 'bg-[var(--bg-card)] border-[var(--gold)] text-[var(--gold)]'
                        : 'bg-[var(--bg-panel)] border-[var(--border)] text-[var(--text)] hover:border-[var(--gold-dark)]'
                      }
                    `}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {draftBusiness.industry === 'other' && (
                <input
                  type="text"
                  value={draftBusiness.industryOther || ''}
                  onChange={(e) => updateBusiness({ industryOther: e.target.value })}
                  placeholder="Describe your industry"
                  className="w-full mt-2 bg-[var(--bg-card)] border-2 border-[var(--border)] rounded-lg px-4 py-2 text-sm text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--gold)] focus:outline-none transition-colors"
                />
              )}
            </div>

            {/* Business Structure */}
            <div className="space-y-2">
              <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider">
                Business Structure
              </label>
              <div className="grid grid-cols-2 gap-2">
                {structures.map(([structure, info]) => (
                  <button
                    key={structure}
                    onClick={() => updateBusiness({ structure })}
                    className={`
                      p-3 rounded-lg border-2 text-left transition-all
                      ${draftBusiness.structure === structure
                        ? 'bg-[var(--bg-card)] border-[var(--gold)]'
                        : 'bg-[var(--bg-panel)] border-[var(--border)] hover:border-[var(--gold-dark)]'
                      }
                    `}
                  >
                    <div className={`font-semibold text-sm ${draftBusiness.structure === structure ? 'text-[var(--gold)]' : 'text-[var(--text)]'}`}>
                      {info.label}
                    </div>
                    <div className="text-xs text-[var(--text-dim)]">
                      {info.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* GST Registration */}
            <div className="space-y-2">
              <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider">
                Registered for GST?
              </label>
              <div className="flex gap-2">
                {[
                  { value: true, label: 'Yes' },
                  { value: false, label: 'No' },
                  { value: null, label: 'Not sure' }
                ].map((option) => (
                  <button
                    key={String(option.value)}
                    onClick={() => updateBusiness({ registeredForGST: option.value })}
                    className={`
                      flex-1 p-3 rounded-lg border-2 text-sm transition-all
                      ${draftBusiness.registeredForGST === option.value
                        ? 'bg-[var(--bg-card)] border-[var(--gold)] text-[var(--gold)]'
                        : 'bg-[var(--bg-panel)] border-[var(--border)] text-[var(--text)] hover:border-[var(--gold-dark)]'
                      }
                    `}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Business Description (optional) */}
            <div className="space-y-2">
              <label className="block text-sm text-[var(--text-dim)] uppercase tracking-wider">
                Brief Description <span className="text-[var(--text-dim)]">(optional)</span>
              </label>
              <textarea
                value={draftBusiness.description || ''}
                onChange={(e) => updateBusiness({ description: e.target.value })}
                placeholder="e.g., We install and repair residential plumbing systems"
                rows={2}
                className="w-full bg-[var(--bg-card)] border-2 border-[var(--border)] rounded-lg px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-dim)] focus:border-[var(--gold)] focus:outline-none transition-colors resize-none"
              />
              <p className="text-xs text-[var(--text-dim)]">
                This helps us create more relevant examples for your learning
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
