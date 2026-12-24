import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, Unlock, X } from 'lucide-react';
import { AUTHORIZED_HELP_ADMIN_EMAIL } from '../types/helpAdmin';

interface HelpAdminSignInModalProps {
  isOpen: boolean;
  expectedPasscode: string;
  onSuccess: (email: string) => void;
  onClose: () => void;
}

export const HelpAdminSignInModal: React.FC<HelpAdminSignInModalProps> = ({
  isOpen,
  expectedPasscode,
  onSuccess,
  onClose,
}) => {
  const [email, setEmail] = useState(AUTHORIZED_HELP_ADMIN_EMAIL);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== AUTHORIZED_HELP_ADMIN_EMAIL.toLowerCase()) {
      setError(
        `Access denied. Only authorized admin account ${AUTHORIZED_HELP_ADMIN_EMAIL} can sign in.`
      );
      return;
    }
    if (passcode !== expectedPasscode) {
      setError('Incorrect admin passcode. Default passcode is admin123.');
      return;
    }
    setError('');
    setPasscode('');
    onSuccess(AUTHORIZED_HELP_ADMIN_EMAIL);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-admin-signin-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#003366] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-blue-200 shrink-0" />
            <div>
              <h3 id="help-admin-signin-title" className="text-sm font-bold">
                Help Center Admin Sign-In
              </h3>
              <p className="text-[11px] text-blue-100">
                Full content management for EN, IT, PL &amp; CS guides
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close sign-in dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 text-xs text-slate-700">
            Authorized administrator account:{' '}
            <strong className="font-mono text-[#003366]">
              {AUTHORIZED_HELP_ADMIN_EMAIL}
            </strong>
          </div>

          <div>
            <label
              htmlFor="help-admin-email"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Admin Account Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="help-admin-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder={AUTHORIZED_HELP_ADMIN_EMAIL}
                className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="help-admin-passcode"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Admin Passcode
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="help-admin-passcode"
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter passcode (default: admin123)"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                autoFocus
                required
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Default passcode is <span className="font-mono font-semibold">admin123</span>. You can change it inside Admin Studio after signing in.
            </p>
          </div>

          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-lg transition-colors cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" />
              Sign In as Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
