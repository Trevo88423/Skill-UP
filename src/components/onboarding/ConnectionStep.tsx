'use client';

import { motion } from 'framer-motion';
import { useUserStore } from '@/stores/userStore';

export default function ConnectionStep() {
  const draftXeroConnection = useUserStore(state => state.draftXeroConnection);
  const setXeroConnection = useUserStore(state => state.setXeroConnection);
  const draftHasBusiness = useUserStore(state => state.draftHasBusiness);

  const isConnected = draftXeroConnection?.status === 'connected';
  const isConnecting = draftXeroConnection?.status === 'connecting';

  const handleConnectXero = () => {
    // For now, this is a placeholder. In production, this would:
    // 1. Redirect to Xero OAuth flow
    // 2. Handle callback with tokens
    // 3. Store connection securely

    // Simulate connecting
    setXeroConnection({ status: 'connecting' });

    // Simulate OAuth flow (in production, this would be a redirect)
    setTimeout(() => {
      // For demo purposes, show as connected
      // In production, this would happen after OAuth callback
      setXeroConnection({
        status: 'connected',
        tenantName: 'Demo Organisation',
        connectedAt: new Date().toISOString(),
        scopes: ['accounting.transactions.read', 'accounting.reports.read']
      });
    }, 2000);
  };

  const handleDisconnect = () => {
    setXeroConnection(null);
  };

  const handleSkip = () => {
    setXeroConnection(null);
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <p className="text-sm text-[var(--text-dim)]">
          {draftHasBusiness
            ? 'Learn with your real business data for a practical experience'
            : 'Connect software to practice with real transactions'
          }
        </p>
      </div>

      {/* Xero Connection Card */}
      <motion.div
        className={`
          p-6 rounded-xl border-2 transition-all
          ${isConnected
            ? 'bg-[rgba(61,139,64,0.1)] border-[var(--green)]'
            : 'bg-[var(--bg-panel)] border-[var(--border)]'
          }
        `}
      >
        <div className="flex items-center gap-4">
          {/* Xero Logo */}
          <div className="w-16 h-16 bg-[#13B5EA] rounded-xl flex items-center justify-center text-white font-bold text-2xl">
            X
          </div>

          <div className="flex-1">
            <div className="font-cinzel font-semibold text-lg text-[var(--text)]">
              Xero
            </div>
            {isConnected ? (
              <div className="text-sm text-[var(--green)]">
                ✓ Connected to {draftXeroConnection?.tenantName}
              </div>
            ) : (
              <div className="text-sm text-[var(--text-dim)]">
                Cloud accounting software
              </div>
            )}
          </div>

          {/* Action Button */}
          {isConnected ? (
            <button
              onClick={handleDisconnect}
              className="px-4 py-2 rounded-lg border border-[var(--border)] text-sm text-[var(--text-dim)] hover:border-[var(--red)] hover:text-[var(--red)] transition-colors"
            >
              Disconnect
            </button>
          ) : (
            <motion.button
              onClick={handleConnectXero}
              disabled={isConnecting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-2 rounded-lg bg-[#13B5EA] text-white font-semibold text-sm hover:bg-[#0ea5d9] transition-colors disabled:opacity-50"
            >
              {isConnecting ? (
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    ⟳
                  </motion.span>
                  Connecting...
                </span>
              ) : (
                'Connect Xero'
              )}
            </motion.button>
          )}
        </div>

        {/* What you'll get */}
        {!isConnected && (
          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <div className="text-xs text-[var(--text-dim)] uppercase tracking-wider mb-2">
              What you&apos;ll get access to:
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm text-[var(--text-dim)]">
              <div>📊 Real transactions</div>
              <div>📈 Actual reports</div>
              <div>🧾 Your invoices</div>
              <div>🏦 Bank data</div>
            </div>
          </div>
        )}

        {/* Connected permissions */}
        {isConnected && (
          <div className="mt-4 pt-4 border-t border-[var(--border)]">
            <div className="text-xs text-[var(--text-dim)] uppercase tracking-wider mb-2">
              Permissions granted (read-only):
            </div>
            <div className="flex flex-wrap gap-2">
              {draftXeroConnection?.scopes?.map((scope) => (
                <span
                  key={scope}
                  className="px-2 py-1 bg-[var(--bg-card)] rounded text-xs text-[var(--text-dim)]"
                >
                  {scope.replace('accounting.', '').replace('.read', '')}
                </span>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* MYOB - Coming Soon */}
      <div className="p-6 rounded-xl border-2 border-[var(--border)] bg-[var(--bg-panel)] opacity-60">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-[#6D2077] rounded-xl flex items-center justify-center text-white font-bold text-lg">
            MYOB
          </div>
          <div className="flex-1">
            <div className="font-cinzel font-semibold text-lg text-[var(--text)]">
              MYOB
            </div>
            <div className="text-sm text-[var(--text-dim)]">
              Coming soon
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-[var(--bg-card)] text-xs text-[var(--text-dim)]">
            Coming Soon
          </span>
        </div>
      </div>

      {/* Skip Option */}
      {!isConnected && (
        <div className="text-center">
          <button
            onClick={handleSkip}
            className="text-sm text-[var(--text-dim)] hover:text-[var(--gold)] transition-colors"
          >
            Skip for now - I&apos;ll use demo data
          </button>
          <p className="text-xs text-[var(--text-dim)] mt-2">
            You can always connect your software later from settings
          </p>
        </div>
      )}

      {/* Privacy Note */}
      <div className="p-4 rounded-lg bg-[var(--bg-card)] border border-[var(--border)]">
        <div className="flex items-start gap-3">
          <span className="text-lg">🔒</span>
          <div className="text-xs text-[var(--text-dim)]">
            <strong className="text-[var(--text)]">Your data is safe.</strong> We only request read-only access
            to help you learn. We never modify your accounting data. You can disconnect anytime.
          </div>
        </div>
      </div>
    </div>
  );
}
