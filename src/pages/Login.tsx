import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification
} from 'firebase/auth';
import { Mail, Key, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import Toast from '../components/Toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string | null; type: 'success' | 'info' | 'sparkle' }>({
    message: null,
    type: 'success',
  });
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    // If user is already logged in, redirect to dashboard
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        navigate('/dashboard');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (isSignUp) {
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setLoading(false);
          return;
        }

        // Firebase Auth Create User
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await sendEmailVerification(userCredential.user);
        setToast({
          message: '✨ Account created! Please verify your email. Check your inbox! 📬',
          type: 'sparkle',
        });
        setTimeout(() => {
          navigate('/verify-email');
        }, 1500);
      } else {
        // Firebase Auth Sign In
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setToast({
          message: '✨ Signed in successfully! Redirecting...',
          type: 'success',
        });
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      }
    } catch (err: any) {
      console.error('Authentication error:', err);
      let errorMsg = 'Authentication failed. Please check your credentials.';
      if (err.code === 'auth/email-already-in-use') {
        errorMsg = 'This email is already registered. Please sign in.';
      } else if (err.code === 'auth/weak-password') {
        errorMsg = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-credential') {
        errorMsg = 'Invalid email or password.';
      } else if (err.message) {
        errorMsg = err.message;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setToast({
        message: '✨ Signed in with Google! Redirecting...',
        type: 'sparkle',
      });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } catch (err: any) {
      console.error('Google Sign In error:', err);
      let errorMsg = 'Google authentication failed.';
      if (err.code === 'auth/popup-closed-by-user') {
        errorMsg = 'Sign in popup was closed. Please try again.';
      } else if (err.message) {
        errorMsg = err.message;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dynamic-screen w-full relative bg-gradient-to-tr from-rose-100 via-pink-100 to-amber-100 flex flex-col items-center justify-center p-6 pb-safe pt-safe select-none overflow-hidden">
      {/* Decorative items */}
      <div className="absolute top-[10%] left-[10%] w-72 h-72 bg-pink-300/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[10%] right-[10%] w-72 h-72 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Card */}
      <div className="w-full max-w-md bg-white/60 backdrop-blur-xl border border-white rounded-[40px] p-8 sm:p-10 shadow-2xl z-10 flex flex-col">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-tr from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-pink-200 mb-4 animate-bounce" style={{ animationDuration: '3s' }}>
            <span className="text-white text-2xl">🍰</span>
          </div>
          <h1 className="font-display text-3xl font-black text-slate-800 tracking-tight uppercase">
            Wishes Hub
          </h1>
          <p className="text-xs text-slate-400 font-sans tracking-widest font-black uppercase mt-1">
            Premium Card Creator
          </p>
        </div>

        {/* Auth Body */}
        <form onSubmit={handleAuth} className="flex flex-col gap-5 w-full">
          
          {/* Email Field */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
              Creator Email Address
            </label>
            
            <div className="relative w-full">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-400 pointer-events-none" />
              <input
                id="login-email-input"
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                inputMode="email"
                className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-6 py-4 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm pl-12"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
              Creator Password
            </label>
            
            <div className="relative w-full">
              <Key size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-400 pointer-events-none" />
              <input
                id="login-password-input"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-6 py-4 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm pl-12 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-500 transition-colors focus:outline-none cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password Field (Only in Sign Up mode) */}
          {isSignUp && (
            <div className="flex flex-col gap-1.5 animate-fade-in">
              <label htmlFor="login-confirm-password-input" className="text-[10px] font-sans font-black tracking-widest text-slate-400 uppercase">
                Confirm Password
              </label>
              
              <div className="relative w-full">
                <Key size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-400 pointer-events-none" />
                <input
                  id="login-confirm-password-input"
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="Repeat your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className="w-full bg-white border-2 border-pink-100/80 rounded-2xl px-6 py-4 text-slate-800 font-bold focus:outline-none focus:border-pink-300 shadow-sm transition-colors text-sm pl-12 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-500 transition-colors focus:outline-none cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 rounded-xl p-3.5 border border-red-100 w-full font-medium">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold uppercase tracking-widest rounded-2xl shadow-xl shadow-pink-200 hover:scale-103 active:scale-98 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer focus:outline-none"
          >
            {loading ? (
              <span>Processing... ⏳</span>
            ) : (
              <>
                <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center my-1 text-slate-400 text-[9px] font-sans font-black uppercase tracking-widest">
            <div className="flex-grow h-px bg-pink-100/60" />
            <span className="px-3">or</span>
            <div className="flex-grow h-px bg-pink-100/60" />
          </div>

          {/* Google Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3.5 bg-white hover:bg-slate-50 border-2 border-pink-100/80 rounded-2xl text-slate-700 text-xs font-bold uppercase tracking-widest shadow-sm hover:scale-102 active:scale-98 disabled:opacity-50 transition-all flex items-center justify-center gap-2.5 cursor-pointer focus:outline-none"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Mode Switch Toggle */}
          <div className="text-center mt-2">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
                setPassword('');
                setConfirmPassword('');
              }}
              className="text-xs font-bold uppercase tracking-wider text-pink-500 hover:text-pink-650 cursor-pointer focus:outline-none hover:underline"
            >
              {isSignUp ? 'Already have an account? Sign In 🔑' : 'Need a creator account? Sign Up ✨'}
            </button>
          </div>

        </form>

        {/* Footer info */}
        <p className="text-[10px] text-slate-400 font-sans leading-relaxed text-center mt-6">
          {isSignUp 
            ? 'Create a secure creator account with your email and password. No credit card required, standard terms apply.'
            : 'Enter your creator credentials to access, modify, and share your custom birthday surprise cards.'
          }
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
