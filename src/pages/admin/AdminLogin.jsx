import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Lock,
  Mail,
  ArrowRight,
  ShieldAlert,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const { login, isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError('');

    if (!isConfigured) {
      setError(
        'Authentication service is currently unavailable.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setError(
        'Please provide your administrator email and password.'
      );
      return;
    }

    try {
      setSubmitting(true);

      await login(email.trim(), password);

      // AdminGuestRoute will redirect the verified admin.
      setPassword('');
    } catch (err) {
      console.error('Login failed:', err);

      setError(
        err.message ||
          'Invalid administrator login credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col justify-center items-center px-4 py-12">

      {/* Back to Public Store */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#76501F] hover:text-[#281A10] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Public Store</span>
        </Link>
      </div>

      {/* Login Card */}
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E8E3D9] shadow-xl p-8 space-y-6">

        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F7F5F0] border border-[#E8E3D9] flex items-center justify-center text-[#76501F]">
            <Lock className="w-5 h-5" />
          </div>

          <h1 className="font-serif text-3xl text-[#281A10] tracking-tight">
            Buddha
            <span className="text-[#76501F] italic font-normal">
              Home
            </span>
          </h1>

          <p className="text-xs uppercase tracking-[0.2em] text-[#777166] font-semibold">
            Administrator Authentication
          </p>

          <p className="text-sm text-[#777166] pt-2 leading-relaxed">
            Sign in to manage your collections, products
            and portfolio.
          </p>
        </div>

        {/* Authentication Service Unavailable */}
        {!isConfigured && (
          <div
            role="alert"
            className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-900"
          >
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />

            <div className="space-y-1">
              <strong className="font-semibold block">
                Authentication Unavailable
              </strong>

              <p className="text-rose-700 text-[11px] leading-relaxed">
                The authentication service is currently
                unavailable. Please contact the website
                administrator.
              </p>
            </div>
          </div>
        )}

        {/* Login Error */}
        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg leading-relaxed flex items-start gap-2"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* Email */}
          <div>
            <label
              htmlFor="adminEmail"
              className="block text-xs font-semibold uppercase tracking-wider text-[#29251F] mb-1.5"
            >
              Admin Email Address
            </label>

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777166]" />

              <input
                type="email"
                id="adminEmail"
                name="email"
                required
                disabled={submitting || !isConfigured}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#F7F5F0] border border-[#E8E3D9] focus:border-[#76501F] rounded-sm text-sm text-[#29251F] focus:outline-none transition-colors disabled:opacity-60"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="adminPassword"
              className="block text-xs font-semibold uppercase tracking-wider text-[#29251F] mb-1.5"
            >
              Password
            </label>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777166]" />

              <input
                type="password"
                id="adminPassword"
                name="password"
                required
                disabled={submitting || !isConfigured}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                className="w-full pl-10 pr-3.5 py-2.5 bg-[#F7F5F0] border border-[#E8E3D9] focus:border-[#76501F] rounded-sm text-sm text-[#29251F] focus:outline-none transition-colors disabled:opacity-60"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || !isConfigured}
              aria-busy={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#281A10] text-[#F7F5F0] hover:bg-[#76501F] text-xs font-semibold uppercase tracking-wider rounded-sm shadow-xs transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Sign In as Administrator</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Security Footer */}
        <div className="text-center pt-4 border-t border-[#E8E3D9]/60">
          <div className="flex items-center justify-center gap-1.5 text-[#777166]">
            <Lock className="w-3 h-3" />

            <p className="text-[11px]">
              Restricted to authorized administrators.
            </p>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <p className="mt-6 text-[11px] text-[#777166] text-center">
        © {new Date().getFullYear()} BuddhaHome.
        All rights reserved.
      </p>
    </div>
  );
}