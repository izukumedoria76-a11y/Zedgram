import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { LogIn, UserPlus, Globe } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black p-4 text-white">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm space-y-10 rounded-[32px] bg-[#0A0A0A] p-10 shadow-[0_0_50px_rgba(139,92,246,0.1)] border border-[#262626]"
      >
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tighter text-brand italic">LUMINA</h1>
          <p className="text-zinc-500 text-xs font-medium tracking-wide uppercase">Generative social ecosystem</p>
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Access Protocol</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl bg-[#1A1A1A] border border-[#262626] p-4 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-fuchsia-500 transition-all font-mono"
                placeholder="USER@LUMINA.NETWORK"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Secure Key</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl bg-[#1A1A1A] border border-[#262626] p-4 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-fuchsia-500 transition-all font-mono"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] text-red-500 font-bold uppercase tracking-tighter text-center">
              System Error: {error}
            </motion.p>
          )}

          <button
            type="submit"
            className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-white p-4 font-black transition-transform active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-start to-brand-end opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <span className="relative z-10 text-black group-hover:text-white uppercase tracking-tighter text-sm flex items-center gap-2">
              {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
              {isLogin ? 'Initialize Session' : 'Register Identity'}
            </span>
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#262626]" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
            <span className="bg-[#0A0A0A] px-4 text-zinc-600">Cross-Cloud Login</span>
          </div>
        </div>

        <button
          onClick={handleGoogleAuth}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#262626] p-4 text-xs font-bold text-white hover:bg-[#1A1A1A] transition-all uppercase tracking-tight"
        >
          <Globe size={18} className="text-brand-start" />
          Continue with Google
        </button>

        <div className="text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[10px] font-bold text-zinc-500 hover:text-white uppercase tracking-widest transition-colors"
          >
            {isLogin ? "Need a network identity? Create one" : "Identity exists? Return to login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
