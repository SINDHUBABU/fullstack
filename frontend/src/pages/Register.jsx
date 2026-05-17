import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, User as UserIcon, Mail, KeyRound, Eye, EyeOff, ShieldAlert, Sparkles, Coins } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errMessage, setErrMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !username || !password) return;

    setLoading(true);
    setErrMessage('');

    const payload = { firstName, lastName, email, username, password };

    try {
      // Register
      await authAPI.register(payload);
      
      // Auto Login
      await login(username, password);
      
      navigate('/marketplace');
    } catch (err) {
      console.error(err);
      if (err.response?.data?.validationErrors) {
        const validationMsgs = Object.values(err.response.data.validationErrors).join(" | ");
        setErrMessage(validationMsgs);
      } else {
        setErrMessage(err.response?.data?.message || "Registration failed. Username or email might be taken.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] grid grid-cols-1 lg:grid-cols-2 relative bg-[#070708] overflow-hidden">
      
      {/* Background glow lights */}
      <div className="ambient-light-purple top-[10%] left-[-15%] z-0" />

      {/* 1. LEFT SIDE: PREMIUM GLASS FORM */}
      <div className="flex items-center justify-center p-8 sm:p-12 lg:p-16 z-10 relative">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="w-full max-w-md space-y-8"
        >
          {/* Header */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 border border-purple-500/20 px-3.5 py-1 text-[10px] font-bold text-purple-400 uppercase tracking-widest">
              <Sparkles className="h-3 w-3" />
              Secure Registration
            </span>
            <h2 className="font-sans text-3xl font-extrabold text-white sm:text-4xl">Register Keys</h2>
            <p className="text-slate-400 text-xs">Verify your profile coordinates. All new wallets are dynamically seeded with a mock balance of **₹1,00,000.00**.</p>
          </div>

          {/* Alert messages */}
          <AnimatePresence>
            {errMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs font-bold text-rose-400"
              >
                <ShieldAlert className="h-4.5 w-4.5" />
                <span>{errMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Split Name row */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold text-slate-500 tracking-wider">FIRST NAME</label>
                <input 
                  type="text" required placeholder="John"
                  value={firstName} onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[9px] font-bold text-slate-500 tracking-wider">LAST NAME</label>
                <input 
                  type="text" required placeholder="Doe"
                  value={lastName} onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-3.5 text-xs text-white placeholder-slate-700 outline-none focus:border-purple-500/50"
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-500 tracking-wider">SECURE EMAIL COORDINATES</label>
              <div className="relative rounded-2xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-3.5 flex items-center focus-within:border-purple-500/50">
                <Mail className="h-4.5 w-4.5 text-slate-600 mr-2.5 shrink-0" />
                <input 
                  type="email" required placeholder="collector@artverse.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent text-xs text-white placeholder-slate-700 outline-none"
                />
              </div>
            </div>

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-500 tracking-wider">SECURE ACCOUNT ID</label>
              <div className="relative rounded-2xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-3.5 flex items-center focus-within:border-purple-500/50">
                <UserIcon className="h-4.5 w-4.5 text-slate-600 mr-2.5 shrink-0" />
                <input 
                  type="text" required placeholder="john_doe"
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-transparent text-xs text-white placeholder-slate-700 outline-none"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-500 tracking-wider">SECRET PASSCODE</label>
              <div className="relative rounded-2xl border border-white/5 bg-[#0c0c0e]/60 px-4 py-3.5 flex items-center focus-within:border-purple-500/50">
                <KeyRound className="h-4.5 w-4.5 text-slate-600 mr-2.5 shrink-0" />
                <input 
                  type={showPassword ? "text" : "password"} required placeholder="••••••••"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent text-xs text-white placeholder-slate-700 outline-none"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full inline-flex justify-center items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 py-4.5 text-xs font-bold text-white shadow-xl shadow-purple-500/10 hover:shadow-cyan-500/25 transition-all disabled:opacity-50"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>{loading ? 'Initializing Wallet...' : 'Initialize Secure Wallet'}</span>
            </button>

          </form>

          <p className="text-center text-[10px] text-slate-500 font-medium">
            Already verified your keys?{' '}
            <Link to="/login" className="text-purple-400 hover:underline">
              Access account logs
            </Link>
          </p>

        </motion.div>
      </div>

      {/* 2. RIGHT SIDE: SEEDED WALLET METRIC BANNER */}
      <div className="hidden lg:flex relative items-center justify-center p-16 bg-[#0c0c0e]/40 border-l border-white/5 z-10">
        <div className="max-w-md space-y-6 text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-[4/3] rounded-3xl bg-[#070708] border border-white/5 p-8 flex flex-col justify-center gap-4 glow-gold"
          >
            <Coins className="h-10 w-10 text-yellow-500 mx-auto animate-bounce" />
            <h3 className="font-sans text-lg font-bold text-white leading-tight">"₹1,00,000.00 mock currency automatically seeded on wallet birth."</h3>
            <p className="text-[10px] text-slate-500">Every newly registered collector is allocated immediate simulated currency to explore live bidding actions instantly.</p>
          </motion.div>
        </div>
      </div>

    </div>
  );
}
