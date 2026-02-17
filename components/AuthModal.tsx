import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, ArrowRight, Loader2, User as UserIcon, CheckCircle, AlertCircle, Settings, PlayCircle, Clock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { User } from '../types';
import { ADMIN_EMAIL } from '../constants';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (user: User) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLogin }) => {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  
  // Form State
  const [email, setEmail] = useState('');
  const [name, setName] = useState(''); 
  const [otp, setOtp] = useState('');
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Resend Timer State
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Validate Email Regex
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleDemoLogin = () => {
    // Create a mock user for demonstration purposes
    const demoUser: User = {
      email: 'demo@example.com',
      name: 'Demo User',
      role: 'customer',
      isLoggedIn: true
    };
    onLogin(demoUser);
    onClose();
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isSupabaseConfigured()) {
      setError('System Error: Database configuration missing.');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          data: name ? { full_name: name } : undefined,
          // We set this to prevent Supabase from defaulting to localhost
          // effectively asking for a code-based flow
          emailRedirectTo: window.location.origin, 
        },
      });

      if (error) throw error;

      setLoading(false);
      setStep('otp');
      setResendTimer(60); // Start 60s countdown
      setSuccessMsg(`Code sent to ${email}`);
    } catch (err: any) {
      console.error('Login error:', err);
      setLoading(false);
      
      // Specific handling for Rate Limits
      if (err.status === 429 || err.message?.includes("Rate limit") || err.message?.includes("security purposes")) {
        setError("Too many login attempts. Please wait 60s or use a different email.");
      } else {
        setError(err.message || 'Failed to send code.');
      }
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    
    setLoading(true);
    setError('');
    setSuccessMsg('');
    
    try {
      const { error } = await supabase.auth.signInWithOtp({ 
        email,
        options: {
          emailRedirectTo: window.location.origin
        }
      });
      if (error) throw error;
      
      setResendTimer(60); // Reset timer
      setSuccessMsg(`New code sent to ${email}`);
    } catch (err: any) {
      if (err.message?.includes("Rate limit") || err.status === 429) {
         setError("Too many attempts. Please wait a while.");
      } else {
         setError(err.message || 'Failed to resend code.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter the full 6-digit code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'email',
      });

      if (error) throw error;

      if (data.session && data.user) {
        if (name && !data.user.user_metadata?.full_name) {
          await supabase.auth.updateUser({
            data: { full_name: name }
          });
        }

        const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
        const displayName = data.user.user_metadata?.full_name || name || email.split('@')[0];

        const user: User = {
          email: data.user.email || email,
          name: displayName,
          role,
          isLoggedIn: true
        };

        onLogin(user);
        onClose();
      } else {
        setError('Verification failed. Please try again.');
      }
    } catch (err: any) {
      console.error('Verify error:', err);
      setLoading(false);
      
      // Provide more specific feedback for common errors
      if (err.message?.includes("Token has expired") || err.message?.includes("Invalid login credentials")) {
        setError("Code expired or invalid. Did you request a new one? Always use the most recent code.");
      } else {
        setError(err.message || 'Invalid code.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-8 pb-4">
          <h2 className="text-2xl font-bold text-white mb-2 text-center">
             {step === 'email' ? 'Sign In' : 'Enter Code'}
          </h2>
          <p className="text-gray-400 text-sm text-center mb-6">
             {step === 'email' 
               ? 'Enter your email to receive a secure code' 
               : `Please check ${email} for your code`}
          </p>
        </div>

        <div className="px-8 pb-8">
          {!isSupabaseConfigured() && !error && (
            <div className="mb-6 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 text-yellow-500 text-sm">
              <div className="flex items-start gap-2 mb-3">
                <Settings className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span><strong>Setup Required:</strong> Configuration missing.</span>
              </div>
              <button 
                onClick={handleDemoLogin}
                className="w-full bg-yellow-500 text-black font-bold py-2.5 rounded-lg transition-all hover:bg-yellow-400 flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-4 h-4" />
                Enter Demo Mode
              </button>
            </div>
          )}

          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-red-500 text-xs font-medium flex items-start gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span className="break-words leading-tight">{error}</span>
            </div>
          )}
          
          {successMsg && (
            <div className="mb-4 bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-green-500 text-sm text-center flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          )}

          {step === 'email' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white placeholder-zinc-600 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Name (Optional)</label>
                <div className="relative group">
                  <UserIcon className="absolute left-3 top-3.5 w-5 h-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white placeholder-zinc-600 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-3.5 rounded-xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Send Code <ArrowRight className="w-5 h-5" /></>}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6 animate-slideInRight">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Verification Code</label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-500 group-focus-within:text-red-500 transition-colors" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={otp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val.length <= 6) setOtp(val);
                    }}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full bg-black border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-white placeholder-zinc-600 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all tracking-[0.5em] text-center text-xl font-bold font-mono"
                    autoFocus
                  />
                </div>
                
                <div className="bg-zinc-800/50 p-3 rounded-lg border border-zinc-800 text-xs text-gray-400">
                  <p className="mb-2">1. Check your email (and Spam folder).</p>
                  <p>2. Enter the 6-digit code above.</p>
                  <p className="mt-2 text-yellow-500">Note: Requesting a new code will make the previous one invalid immediately.</p>
                </div>

                <div className="flex justify-end">
                  <button 
                    type="button" 
                    onClick={handleResendOtp}
                    disabled={resendTimer > 0 || loading}
                    className="text-xs font-medium text-red-500 hover:text-red-400 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                  >
                    {resendTimer > 0 ? (
                      <><Clock className="w-3 h-3" /> Resend available in {resendTimer}s</>
                    ) : (
                      'Resend Code'
                    )}
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => { setStep('email'); setError(''); setSuccessMsg(''); }}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-gray-300 font-semibold py-3.5 rounded-xl transition-colors"
                >
                  Change Email
                </button>
                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold py-3.5 rounded-xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Code'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;