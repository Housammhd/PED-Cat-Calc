import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';

interface DesignerAuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'register';
  onClose: () => void;
  onSuccessToast: (msg: string) => void;
}

export const DesignerAuthModal: React.FC<DesignerAuthModalProps> = ({
  isOpen,
  initialMode = 'signin',
  onClose,
  onSuccessToast,
}) => {
  const {
    user,
    isSignedIn,
    isAdmin,
    userDisplayName,
    isSigningIn,
    authError,
    clearAuthError,
    signInWithEmail,
    registerDesigner,
    sendPasswordReset,
    signOutUser,
  } = useFirebaseAuth();

  const [mode, setMode] = useState<'signin' | 'register' | 'reset'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setLocalError(null);
      setResetSent(false);
      clearAuthError();
    }
  }, [isOpen, initialMode]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  const activeError = localError || authError;

  const handleClose = () => {
    clearAuthError();
    setLocalError(null);
    setPassword('');
    setConfirmPassword('');
    onClose();
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError('Please enter your email address and password.');
      return;
    }
    const ok = await signInWithEmail(email, password);
    if (ok) {
      onSuccessToast(`Signed in as ${email.trim()}. Your Saved History is now synced privately to your cloud account.`);
      handleClose();
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!displayName.trim()) {
      setLocalError('Please enter your full name or designer name.');
      return;
    }
    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    const ok = await registerDesigner(email, password, displayName);
    if (ok) {
      onSuccessToast(`Designer account created for ${email.trim()}. Your personal Saved History is ready.`);
      handleClose();
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setResetSent(false);
    if (!email.trim()) {
      setLocalError('Enter your registered email address to receive a password reset link.');
      return;
    }
    const res = await sendPasswordReset(email);
    if (res.ok) {
      setResetSent(true);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="designer-auth-modal-title"
      onClick={handleClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl shadow-2xl w-full max-w-md max-h-[94dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#003366] text-white px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {isSignedIn ? (
              <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0" />
            ) : (
              <UserIcon className="w-5 h-5 text-blue-200 shrink-0" />
            )}
            <div className="min-w-0">
              <h2 id="designer-auth-modal-title" className="text-sm font-bold">
                {isSignedIn
                  ? 'Designer Account'
                  : mode === 'register'
                  ? 'Create Designer Account'
                  : mode === 'reset'
                  ? 'Reset Designer Password'
                  : 'Designer Sign-In'}
              </h2>
              <p className="text-[11px] text-blue-100">
                {isSignedIn
                  ? 'Personal Saved History is synced privately to your account'
                  : 'Private cloud Saved History for engineers & designers'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-blue-200 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
            aria-label="Close sign-in modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Already Signed-In Account Summary */}
        {isSignedIn ? (
          <div className="p-4 sm:p-5 pb-safe space-y-4 overflow-y-auto overscroll-contain">
            <div className="p-4 rounded-xl bg-[#f2f6fb] border border-[#003366]/15 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 font-medium shrink-0">Signed in as</span>
                <span className="font-bold text-[#003366] text-right">{userDisplayName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 font-medium shrink-0">Email</span>
                <span className="font-mono text-slate-800 break-all text-right">{user?.email}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 font-medium shrink-0">Role</span>
                <span className="font-semibold text-emerald-700 text-right">
                  {isAdmin ? 'Administrator (Full Access)' : 'Designer (Private History)'}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed space-y-1">
              <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-[#003366]" />
                How Saving Works
              </div>
              <p>
                <strong>Submit (Save to History)</strong> saves privately to <em>your own</em> account.{' '}
                <strong>Save to Database</strong> submits a calculation to the shared engineering database for Admin review and export.
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  onSuccessToast('Signed out of your account.');
                  handleClose();
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] sm:min-h-0 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-5 pb-safe space-y-4 overflow-y-auto overscroll-contain">
            {/* Mode Switcher Tabs (Sign In vs Create Account) */}
            {mode !== 'reset' && (
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setLocalError(null);
                    clearAuthError();
                  }}
                  className={`py-2.5 min-h-[40px] rounded-md transition-colors cursor-pointer ${
                    mode === 'signin'
                      ? 'bg-[#003366] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setLocalError(null);
                    clearAuthError();
                  }}
                  className={`py-2.5 min-h-[40px] rounded-md transition-colors cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[#003366] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {/* SIGN IN FORM */}
            {mode === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-3.5 text-xs">
                <div>
                  <label
                    htmlFor="designer-signin-email"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="designer-signin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="designer@company.com"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="designer-signin-password"
                      className="font-semibold text-slate-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setLocalError(null);
                        clearAuthError();
                      }}
                      className="text-[11px] font-semibold text-[#003366] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="designer-signin-password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      required
                    />
                  </div>
                </div>

                {activeError && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{activeError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSigningIn}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {isSigningIn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  Sign In to My History
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3 text-xs">
                <div>
                  <label
                    htmlFor="designer-reg-name"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Full Name / Designer Name
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="designer-reg-name"
                      type="text"
                      autoComplete="name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Marco Rossi"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="designer-reg-email"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Work Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="designer-reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="designer@company.com"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="designer-reg-password"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Password (min 6)
                    </label>
                    <input
                      id="designer-reg-password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="designer-reg-confirm"
                      className="block font-semibold text-slate-700 mb-1"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="designer-reg-confirm"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                      required
                    />
                  </div>
                </div>

                {activeError && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{activeError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSigningIn}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {isSigningIn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  Create Designer Account
                </button>
              </form>
            )}

            {/* PASSWORD RESET FORM */}
            {mode === 'reset' && (
              <form onSubmit={handlePasswordReset} className="space-y-3.5 text-xs">
                <p className="text-slate-600 leading-relaxed">
                  Enter the email address associated with your Designer account and we will send a Firebase password reset link.
                </p>
                <div>
                  <label
                    htmlFor="designer-reset-email"
                    className="block font-semibold text-slate-700 mb-1"
                  >
                    Registered Email Address
                  </label>
                  <input
                    id="designer-reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="designer@company.com"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
                    required
                  />
                </div>

                {resetSent && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      Password reset email sent to <strong>{email}</strong>. Check your inbox (and spam folder).
                    </span>
                  </div>
                )}

                {activeError && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{activeError}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setLocalError(null);
                      setResetSent(false);
                      clearAuthError();
                    }}
                    className="py-2 min-h-[40px] text-xs font-semibold text-slate-600 hover:text-[#003366] cursor-pointer"
                  >
                    ← Back to Sign In
                  </button>
                  <button
                    type="submit"
                    disabled={isSigningIn}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] sm:min-h-0 text-xs font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    {isSigningIn ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <KeyRound className="w-3.5 h-3.5" />
                    )}
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}

            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              <strong>Privacy note:</strong> Your <em>Saved History</em> is private to your account. Use <strong>Save to Database</strong> in the calculator when submitting a record to the shared engineering database.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
