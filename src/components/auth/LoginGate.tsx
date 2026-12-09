import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, Sparkles, ArrowRight, AlertCircle, UserPlus, LogIn } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';
import { signInWithPassword, signUpWithPassword } from '../../services/authService';

interface LoginGateProps {
  onSuccess?: () => void;
}

export default function LoginGate({ onSuccess }: LoginGateProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('Rafie Armansyah');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!isSupabaseConfigured) {
      setErrorMsg(
        'Konfigurasi Supabase belum lengkap. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY tersedia di .env.local.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithPassword(email, password);
        onSuccess?.();
      } else {
        const res = await signUpWithPassword(email, password, fullName);
        if (!res.session) {
          setInfoMsg(
            'Akun berhasil didaftarkan! Silakan cek email konfirmasi Anda atau langsung masuk jika konfirmasi dinonaktifkan.'
          );
          setMode('signin');
        } else {
          onSuccess?.();
        }
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Autentikasi gagal. Periksa kembali email & kata sandi Anda.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#07090E] text-[#F1F5F9] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient Obsidian Radial Glows */}
      <div className="pointer-events-none absolute -top-36 -left-36 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-36 -right-36 w-[520px] h-[520px] rounded-full bg-violet-600/15 blur-[130px]" />

      <div className="w-full max-w-md obsidian-card p-7 sm:p-8 relative z-10 border border-[#262D3E]">
        {/* Brand Header */}
        <div className="flex items-center gap-3.5 mb-7">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-[#041410] font-extrabold text-base tracking-tight shadow-glow-emerald">
            AX
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-white">AEUX OS</h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">
                Phase 1
              </span>
            </div>
            <p className="text-xs text-slate-400">Personal Study &amp; Learning Command Center</p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0B0E16] border border-[#1E2536] mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'signin'
                ? 'bg-[#141926] text-white border border-[#262D3E] shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5 text-emerald-400" />
            <span>Masuk</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'signup'
                ? 'bg-[#141926] text-white border border-[#262D3E] shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5 text-violet-400" />
            <span>Daftar Baru</span>
          </button>
        </div>

        {/* Alerts */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Rafie Armansyah"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/70 transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Email Supabase
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="rafie@aeux.os"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/70 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#0B0E16] border border-[#1E2536] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/70 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                aria-label="Toggle visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#041410] font-bold text-sm shadow-glow-emerald transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>
              {loading
                ? 'Menghubungkan ke AEUX OS...'
                : mode === 'signin'
                ? 'Masuk ke Command Center'
                : 'Buat Akun AEUX OS'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#1E2536] flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10B981]" />
            <span>RLS Strict Owner Security</span>
          </span>
          <span className="font-mono">auth.uid() = user_id</span>
        </div>
      </div>
    </div>
  );
}
