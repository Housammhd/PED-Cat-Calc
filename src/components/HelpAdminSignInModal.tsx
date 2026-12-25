import React from 'react';
import { AlertCircle, Cloud, Loader2, ShieldCheck, X } from 'lucide-react';
import { useFirebaseAuth } from '../contexts/FirebaseAuthContext';
import { AUTHORIZED_ADMIN_EMAIL, FIREBASE_PROJECT_ID } from '../firebase';

interface HelpAdminSignInModalProps {
  isOpen: boolean;
  onSuccess: (email: string) => void;
  onClose: () => void;
}

export const HelpAdminSignInModal: React.FC<HelpAdminSignInModalProps> = ({
  isOpen,
  onSuccess,
  onClose,
}) => {
  const { isSigningIn, authError, clearAuthError, signInWithGoogle } =
    useFirebaseAuth();

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    const ok = await signInWithGoogle();
    if (ok) {
      onSuccess(AUTHORIZED_ADMIN_EMAIL);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-admin-signin-title"
      onClick={() => {
        clearAuthError();
        onClose();
      }}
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
                Admin Google Sign-In
              </h3>
              <p className="text-[11px] text-blue-100">
                Unlocks Help Center Admin Studio &amp; Admin Settings together
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              onClose();
            }}
            className="p-1 rounded-md text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close sign-in dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="p-3.5 rounded-lg bg-[#f2f6fb] border border-[#003366]/15 space-y-1.5 text-xs text-slate-700">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-600">Authorized Account:</span>
              <span className="font-mono font-bold text-[#003366]">
                {AUTHORIZED_ADMIN_EMAIL}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-600">Firebase Project:</span>
              <span className="inline-flex items-center gap-1 font-mono text-slate-800">
                <Cloud className="w-3.5 h-3.5 text-[#003366]" />
                {FIREBASE_PROJECT_ID}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Sign in with your verified Google account to edit Help guides in EN / IT / PL / CS, upload large PDFs, images, GIFs, and videos, and save Admin Settings directly to Firebase Cloud.
          </p>

          {authError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={isSigningIn}
            onClick={handleGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
          >
            {isSigningIn ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Opening Google Sign-In…
              </>
            ) : (
              <>
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#ffffff"
                    d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.46-1.69 4.28-5.27 4.28-3.17 0-5.76-2.63-5.76-5.86s2.59-5.86 5.76-5.86c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.1 14.69 3.2 12.17 3.2 7.21 3.2 3.2 7.21 3.2 12.5s4.01 9.3 8.97 9.3c5.18 0 8.61-3.64 8.61-8.77 0-.59-.07-1.26-.16-1.93z"
                  />
                </svg>
                Sign in with Google ({AUTHORIZED_ADMIN_EMAIL})
              </>
            )}
          </button>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                clearAuthError();
                onClose();
              }}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
