import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { sendEmailVerification, onAuthStateChanged } from 'firebase/auth';
import { MailOpen, RefreshCw, LogOut, AlertCircle } from 'lucide-react';
import Toast from '../components/Toast';

export default function VerifyEmail() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string | null; type: 'success' | 'info' | 'sparkle' }>({
    message: null,
    type: 'success',
  });
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate('/login');
      } else if (currentUser.emailVerified) {
        navigate('/dashboard');
      } else {
        setUser(currentUser);
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleReloadStatus = async () => {
    if (!auth.currentUser) return;
    try {
      setLoading(true);
      setError(null);
      
      // Reload user profile to fetch fresh emailVerified status from Firebase
      await auth.currentUser.reload();
      
      if (auth.currentUser.emailVerified) {
        setToast({
          message: '✨ Email verified successfully! Redirecting...',
          type: 'success',
        });
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        setToast({
          message: 'Verification link not clicked yet. Please check your inbox (and spam folder).',
          type: 'info',
        });
      }
    } catch (err: any) {
      console.error('Error reloading user:', err);
      setError(err.message || 'Failed to refresh verification status.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!auth.currentUser) return;
    try {
      setResending(true);
      setError(null);
      await sendEmailVerification(auth.currentUser);
      setToast({
        message: '✨ Verification link resent! Check your inbox. 📬',
        type: 'sparkle',
      });
    } catch (err: any) {
      console.error('Error resending verification:', err);
      setError(err.message || 'Failed to resend verification email.');
    } finally {
      setResending(false);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="min-h-dynamic-screen w-full bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 flex items-center justify-center p-6 pb-safe pt-safe">
        <div className="w-10 h-10 rounded-full border-4 border-pink-200 border-t-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dynamic-screen w-full relative bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 flex flex-col items-center justify-center p-6 pb-safe pt-safe select-none overflow-hidden">
      {/* Decorative items */}
      <div className="absolute top-[10%] left-[10%] w-72 h-72 bg-pink-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[10%] right-[10%] w-72 h-72 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Card */}
      <div className="w-full max-w-md bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-8 sm:p-10 shadow-2xl z-10 flex flex-col items-center text-center">
        
        {/* Verification Icon */}
        <div className="w-16 h-16 bg-gradient-to-tr from-pink-500 to-rose-500 rounded-3xl flex items-center justify-center shadow-lg shadow-pink-200 mb-6 animate-pulse">
          <MailOpen className="text-white" size={28} />
        </div>

        <h1 className="font-display text-2xl font-black text-slate-800 uppercase tracking-tight mb-2">
          Verify Your Email
        </h1>
        <p className="text-xs text-slate-400 font-sans tracking-widest font-black uppercase mb-4">
          Wishes Hub Account
        </p>

        <p className="text-sm text-slate-500 leading-relaxed max-w-xs mb-6 font-medium">
          We sent a verification link to <strong className="text-slate-700">{user.email}</strong>. Please click the link in the email to activate your account.
        </p>

        {error && (
          <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 rounded-xl p-3.5 border border-red-100 w-full font-medium mb-5 text-left">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col gap-3.5 w-full">
          {/* I've Verified Button */}
          <button
            onClick={handleReloadStatus}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-xl shadow-pink-200 hover:scale-103 active:scale-98 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none"
          >
            {loading ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Checking...</span>
              </>
            ) : (
              <>
                <RefreshCw size={14} />
                <span>I have clicked the link</span>
              </>
            )}
          </button>

          {/* Resend Link */}
          <button
            onClick={handleResendEmail}
            disabled={resending}
            className="w-full py-3.5 bg-white hover:bg-slate-50 border-2 border-pink-100/80 rounded-2xl text-slate-700 text-xs font-bold uppercase tracking-widest shadow-sm hover:scale-102 active:scale-98 disabled:opacity-50 transition-all flex items-center justify-center gap-2.5 cursor-pointer focus:outline-none"
          >
            {resending ? 'Resending... ⏳' : 'Resend Verification Email'}
          </button>

          {/* Sign Out / Change Email */}
          <button
            onClick={handleLogout}
            className="text-xs font-bold uppercase tracking-wider text-pink-500 hover:text-pink-650 mt-2 cursor-pointer focus:outline-none hover:underline flex items-center justify-center gap-1.5 self-center"
          >
            <LogOut size={12} />
            <span>Sign out / Change email</span>
          </button>
        </div>

        {/* Footer info */}
        <p className="text-[10px] text-slate-400 font-sans leading-relaxed text-center mt-6">
          If you don't see the email within a couple minutes, make sure to check your spam/junk folder.
        </p>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: null, type: 'success' })}
      />
    </div>
  );
}
