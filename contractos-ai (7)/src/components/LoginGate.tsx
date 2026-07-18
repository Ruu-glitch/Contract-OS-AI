import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  Mail, 
  User, 
  Building, 
  ArrowRight, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  KeyRound, 
  Sparkles, 
  Loader2, 
  Timer, 
  RefreshCw, 
  CheckCircle2, 
  ArrowLeft 
} from 'lucide-react';

interface LoginGateProps {
  onAuthenticated: (user: { name: string; email: string; org?: string }) => void;
}

export default function LoginGate({ onAuthenticated }: LoginGateProps) {
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [isSignUp, setIsSignUp] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [org, setOrg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasRegisteredAccount, setHasRegisteredAccount] = useState(false);

  // OTP-specific states
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(''));
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [otpTimer, setOtpTimer] = useState<number>(30);
  const [canResend, setCanResend] = useState<boolean>(false);
  const [otpNotification, setOtpNotification] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<{
    name: string;
    email: string;
    password?: string;
    org?: string;
  } | null>(null);

  // Input refs for auto-shifting focus in the OTP digit boxes
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Check if an account already exists in localStorage on mount
  useEffect(() => {
    const existingUser = localStorage.getItem('contract_os_registered_user');
    if (existingUser) {
      setHasRegisteredAccount(true);
      setIsSignUp(false); // Default to login if account exists
    } else {
      setHasRegisteredAccount(false);
      setIsSignUp(true); // Force sign up (account setup) if none exists
    }
  }, []);

  // OTP Resend Countdown Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 'otp' && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step, otpTimer]);

  // Handle focus shifting when OTP is in focus
  useEffect(() => {
    if (step === 'otp' && inputRefs.current[0]) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
    }
  }, [step]);

  // Dispatches an OTP via the server-side security engine
  const dispatchOtpViaApi = async (
    targetEmail: string,
    payloadDetails?: { name: string; org?: string; password?: string }
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: targetEmail,
          name: payloadDetails?.name,
          org: payloadDetails?.org,
          password: payloadDetails?.password,
          isSignUp,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to dispatch security code.');
      }

      const activeCode = data.otp;
      setGeneratedOtp(activeCode || '');

      if (data.isTestAccount && data.previewUrl) {
        console.log(`[Developer Test] Dispatched secure email preview URL: ${data.previewUrl}`);
      }

      setOtpNotification(
        data.isSimulated 
          ? `Delivery offline fallback activated! Code: ${activeCode}` 
          : `Secure access code dispatched! Use: ${activeCode}`
      );
      
      setTimeout(() => {
        setOtpNotification(null);
      }, 20000); // Keep floating notification visible for 20s

      setOtpTimer(45);
      setCanResend(false);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'An error occurred during verification code generation.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Basic Validations
    if (isSignUp) {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }

      const activeEmail = email.trim().toLowerCase();
      const activeName = name.trim();
      const activeOrg = org.trim() || 'General Enterprise';

      // Save user temporarily and trigger OTP step
      setPendingUser({
        name: activeName,
        email: activeEmail,
        password,
        org: activeOrg,
      });
      
      // Dispatch OTP via Server API
      await dispatchOtpViaApi(activeEmail, {
        name: activeName,
        org: activeOrg,
        password,
      });
    } else {
      // Login validation
      if (!email.trim()) {
        setError('Please enter your email.');
        return;
      }
      if (!password) {
        setError('Please enter your password.');
        return;
      }

      setIsLoading(true);

      const existingUserStr = localStorage.getItem('contract_os_registered_user');
      if (!existingUserStr) {
        setError('No account found. Please sign up first.');
        setIsLoading(false);
        setIsSignUp(true);
        return;
      }

      const existingUser = JSON.parse(existingUserStr);
      if (existingUser.email !== email.trim().toLowerCase()) {
        setError('Account email not found.');
        setIsLoading(false);
        return;
      }

      if (existingUser.password !== password) {
        setError('Incorrect password. Please try again.');
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      
      // Store pending user from existing record for OTP screen
      setPendingUser({
        name: existingUser.name,
        email: existingUser.email,
        org: existingUser.org,
      });

      // Dispatch OTP via Server API
      await dispatchOtpViaApi(existingUser.email, {
        name: existingUser.name,
        org: existingUser.org,
      });
    }
  };

  // Handle OTP Digit Inputs
  const handleOtpChange = (index: number, value: string) => {
    const cleanValue = value.replace(/[^0-9]/g, '');
    if (!cleanValue) {
      const newDigits = [...otpDigits];
      newDigits[index] = '';
      setOtpDigits(newDigits);
      return;
    }

    const newDigits = [...otpDigits];
    // Grab only the last entered character if multiple pasted/typed
    newDigits[index] = cleanValue.substring(cleanValue.length - 1);
    setOtpDigits(newDigits);

    // Auto-advance to next input
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Backspacing
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      } else {
        const newDigits = [...otpDigits];
        newDigits[index] = '';
        setOtpDigits(newDigits);
      }
    }
  };

  // Handle Pasting Code
  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text').trim().replace(/[^0-9]/g, '');
    if (pastedText.length >= 6) {
      const pastedDigits = pastedText.split('').slice(0, 6);
      const newDigits = [...otpDigits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pastedDigits[i] || '';
      }
      setOtpDigits(newDigits);
      inputRefs.current[5]?.focus();
    }
  };

  // Resend OTP trigger
  const handleResendOtp = async () => {
    if (!canResend || !pendingUser) return;
    setError(null);
    setOtpDigits(Array(6).fill(''));
    await dispatchOtpViaApi(pendingUser.email, {
      name: pendingUser.name,
      org: pendingUser.org,
      password: pendingUser.password,
    });
  };

  // Verify OTP action
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const enteredCode = otpDigits.join('');
    if (enteredCode.length < 6) {
      setError('Please fill in all 6 verification digits.');
      return;
    }

    if (!pendingUser) {
      setError('Authentication context lost. Please try logging in again.');
      setStep('credentials');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: pendingUser.email,
          otp: enteredCode,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Invalid verification code. Please check the code and try again.');
      }

      // Success! Save user record if it was a sign-up
      if (isSignUp) {
        const finalUser = {
          name: data.user.name,
          email: data.user.email,
          password: data.user.password || pendingUser.password || '',
          org: data.user.org,
        };
        localStorage.setItem('contract_os_registered_user', JSON.stringify(finalUser));
      }

      // Save current active session
      localStorage.setItem('contract_os_session_user', JSON.stringify({
        name: data.user.name,
        email: data.user.email,
        org: data.user.org,
      }));

      onAuthenticated({
        name: data.user.name,
        email: data.user.email,
        org: data.user.org,
      });
    } catch (err: any) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-fills standard demo credentials
  const handleUseDemo = () => {
    setName('Alexander Wright');
    setEmail('alex.wright@contractos.ai');
    setPassword('demo123');
    setOrg('Apex Global Ventures');
    setError(null);
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Decorative subtle vector grids & lights in background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.12),transparent_40%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.08),transparent_35%)]" />
      <div className="absolute -top-[30%] -left-[10%] w-[60%] h-[60%] rounded-full bg-blue-500/5 blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-[30%] -right-[10%] w-[60%] h-[60%] rounded-full bg-indigo-500/5 blur-[140px] pointer-events-none" />

      {/* Persistent OTP notification banner displayed floating at the top */}
      <AnimatePresence>
        {otpNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4"
          >
            <div className="bg-blue-950/90 border border-blue-500/30 backdrop-blur-md text-blue-200 px-4 py-3.5 rounded-xl shadow-xl flex items-center gap-3">
              <div className="p-1.5 bg-blue-500/20 rounded-lg text-blue-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="flex-1 text-xs">
                <p className="font-bold text-white mb-0.5">Mock Security Dispatch</p>
                <p className="text-blue-300">Your secure access code is: <span className="font-mono font-bold text-yellow-400 bg-yellow-500/10 px-1.5 py-0.5 rounded border border-yellow-500/20 text-sm tracking-wider">{generatedOtp}</span></p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-slate-950/80 backdrop-blur-md rounded-2xl border border-slate-800/80 p-8 shadow-2xl relative z-10 flex flex-col"
        id="login-main-card"
      >
        <AnimatePresence mode="wait">
          {step === 'credentials' ? (
            <motion.div
              key="credentials-view"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.25 }}
            >
              {/* Brand Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center p-3 bg-blue-600/10 rounded-2xl border border-blue-500/20 mb-4 shadow-inner">
                  <ShieldCheck className="h-8 w-8 text-blue-500" />
                </div>
                <h2 className="text-2xl font-display font-bold tracking-tight text-white flex items-center justify-center gap-2">
                  ContractOS <span className="text-blue-500 text-xs px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded font-sans font-bold">AI</span>
                </h2>
                <p className="text-sm text-slate-400 mt-1.5 font-medium">
                  {isSignUp ? 'Setup your secure auditor account to begin' : 'Welcome back, sign in to continue'}
                </p>
              </div>

              {/* Form Container */}
              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {isSignUp && (
                    <motion.div
                      key="name-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      {/* Name */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                            <User className="h-4 w-4" />
                          </span>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. John Doe"
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition duration-150"
                          />
                        </div>
                      </div>

                      {/* Organization */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Organization / Company</label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                            <Building className="h-4 w-4" />
                          </span>
                          <input
                            type="text"
                            value={org}
                            onChange={(e) => setOrg(e.target.value)}
                            placeholder="e.g. Acme Corporation"
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition duration-150"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition duration-150"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-11 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition duration-150"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 transition"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl flex items-start gap-2 text-xs text-red-400"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{isSignUp ? 'Checking Record...' : 'Authenticating...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{isSignUp ? 'Request Access Code' : 'Sign In'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Switch View Trigger */}
              <div className="mt-6 text-center text-xs text-slate-500">
                {isSignUp ? (
                  <p>
                    Already configured your account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setIsSignUp(false);
                      }}
                      className="text-blue-500 hover:underline font-semibold"
                    >
                      Sign In
                    </button>
                  </p>
                ) : (
                  <p>
                    New user?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setIsSignUp(true);
                      }}
                      className="text-blue-500 hover:underline font-semibold"
                    >
                      Set up Account
                    </button>
                  </p>
                )}
              </div>

              {/* Evaluation Helper Bar */}
              <div className="mt-8 pt-4 border-t border-slate-900 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseDemo}
                  className="text-[10px] text-slate-400 hover:text-blue-400 transition flex items-center gap-1.5 px-3 py-1 bg-slate-900/60 rounded-full border border-slate-800 hover:border-blue-500/20"
                >
                  <Sparkles className="h-3 w-3 text-blue-500" />
                  <span>Pre-fill Demo Auditor Credentials</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="otp-view"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.25 }}
            >
              {/* Back button */}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('credentials');
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition mb-6"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to credentials</span>
              </button>

              {/* Header */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center p-3 bg-blue-600/10 rounded-2xl border border-blue-500/20 mb-4">
                  <KeyRound className="h-8 w-8 text-blue-500 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-white">Enter Security Token</h3>
                <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                  To safeguard company documents, we have sent a 6-digit access code to <span className="text-blue-400 font-semibold">{pendingUser?.email}</span>
                </p>
              </div>

              {/* OTP Inputs form */}
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="flex justify-between gap-2.5" id="otp-input-row">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      maxLength={1}
                      ref={(el) => { inputRefs.current[index] = el; }}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={handleOtpPaste}
                      className="w-12 h-14 bg-slate-900 border border-slate-800 text-center text-xl font-bold font-mono text-blue-400 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all shadow-inner"
                      placeholder="•"
                    />
                  ))}
                </div>

                {/* Error Banner inside OTP Screen */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl flex items-start gap-2 text-xs text-red-400"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Resend actions */}
                <div className="flex flex-col items-center gap-3 text-xs">
                  {otpTimer > 0 ? (
                    <div className="text-slate-400 flex items-center gap-1.5 font-medium">
                      <Timer className="h-3.5 w-3.5 text-blue-500/80 animate-spin" />
                      <span>Resend code in <strong className="text-white">{otpTimer}s</strong></span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      className="text-blue-500 hover:text-blue-400 font-bold transition flex items-center gap-1.5 hover:underline cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Resend Verification Code</span>
                    </button>
                  )}
                </div>

                {/* Submit OTP */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/10 cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying Token...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify & Continue</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Demo Helper Bar within OTP Screen */}
              <div className="mt-8 pt-4 border-t border-slate-900 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => {
                    setOtpDigits(generatedOtp ? generatedOtp.split('') : ['1', '2', '3', '4', '5', '6']);
                    setError(null);
                  }}
                  className="text-[10px] text-slate-400 hover:text-blue-400 transition flex items-center gap-1.5 px-3 py-1 bg-slate-900/60 rounded-full border border-slate-800 hover:border-blue-500/20"
                >
                  <Sparkles className="h-3 w-3 text-blue-500" />
                  <span>Auto-fill security code</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Footer Creds */}
      <div className="absolute bottom-6 text-[10px] font-mono text-slate-600 tracking-wider">
        SECURE END-TO-END CONTRACT INTELLIGENCE ENGINE
      </div>
    </div>
  );
}

