import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/admin/Toast';
import { Lock, User, ArrowLeft, Loader2, Shield, KeyRound, Unlock } from 'lucide-react';
import { devUnlock } from '../../services/api';
import MagneticButton from '../../components/common/MagneticButton';

const loginSchema = z.object({
  username: z.string().min(1, 'Username or email is required'),
  password: z.string().min(1, 'Password is required'),
});

export default function AdminLogin() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleUnlock = async () => {
    setUnlocking(true);
    try {
      await devUnlock();
      setErrorMsg(null);
      addToast('Account unlocked successfully! You may now sign in.', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to unlock account.', 'error');
    } finally {
      setUnlocking(false);
    }
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await login(data.username, data.password);
      addToast('Authenticated successfully. Welcome back, Pranav.', 'success');
      navigate('/admin');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Authentication rejected.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Authentication - Pranav Bandagle</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-bg text-text flex flex-col justify-between p-6 sm:p-12">
        {/* Top bar */}
        <div className="flex justify-between items-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public Portfolio</span>
          </Link>
          <span className="mono-label text-accent">PRANAV_CMS // SECURE</span>
        </div>

        {/* Center Card */}
        <div className="w-full max-w-md mx-auto my-12">
          <div className="border border-border bg-surface p-8 sm:p-10 rounded-lg shadow-2xl space-y-8">
            <div className="space-y-2 text-center">
              <div className="inline-flex p-3 rounded-full bg-surface-subtle border border-border text-accent mb-2">
                <Shield className="w-6 h-6" />
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-text tracking-tight">
                Control Management
              </h1>
              <p className="text-muted text-xs font-mono">
                RESTRICTED AREA &bull; JWT ENCRYPTED GATEWAY
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-xs font-mono space-y-2">
                <p>{errorMsg}</p>
                {errorMsg.toLowerCase().includes('lock') && (
                  <button
                    type="button"
                    onClick={handleUnlock}
                    disabled={unlocking}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent/20 hover:bg-accent/30 text-accent border border-accent/40 rounded text-[11px] font-mono uppercase tracking-wider font-semibold transition-colors mt-1"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>{unlocking ? 'Unlocking...' : 'Unlock Account Now (Dev Mode)'}</span>
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div className="space-y-2">
                <label className="mono-label block text-text">
                  ADMIN IDENTIFIER / EMAIL
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-muted absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="admin or email address"
                    {...register('username')}
                    className="w-full pl-10 pr-4 py-2.5 rounded border border-border bg-bg text-text text-sm focus:border-accent outline-none font-mono"
                  />
                </div>
                {errors.username && (
                  <p className="text-xs font-mono text-red-400 mt-1">{errors.username.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="mono-label block text-text">
                  ENCRYPTED PASSPHRASE
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    {...register('password')}
                    className="w-full pl-10 pr-4 py-2.5 rounded border border-border bg-bg text-text text-sm focus:border-accent outline-none font-mono"
                  />
                </div>
                {errors.password && (
                  <p className="text-xs font-mono text-red-400 mt-1">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 bg-accent hover:bg-accent-hover text-bg font-mono text-xs uppercase tracking-widest font-semibold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <span>Access CMS Control</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
