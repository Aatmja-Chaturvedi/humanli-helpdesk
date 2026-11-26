import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, Zap, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import BrandLogo from '../components/BrandLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(email.trim(), password);
      toast.success(`Welcome back, ${loggedInUser.name}!`);
      navigate(
        loggedInUser.role === 'admin' ? '/admin/dashboard' : '/dashboard',
        { replace: true }
      );
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid email or password.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F6F4FA]">
      {/* Left Brand Showcase */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#17143A] p-12 text-white">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#7657E8]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#20BFA9]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <BrandLogo dark />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#C8C3E6] ring-1 ring-white/15">
            <Zap className="h-3.5 w-3.5 text-[#20BFA9]" aria-hidden="true" />
            Modern Support Operations
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">
            Resolve customer issues with clarity and speed.
          </h1>
          <p className="text-sm leading-relaxed text-[#B8B3D8]">
            HUMANLI HELPDESK brings role-based ticket workflows, real-time comment threads, and event-driven activity auditing together in one streamlined workspace.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl bg-white/6 p-4 ring-1 ring-white/10">
              <ShieldCheck className="h-5 w-5 text-[#20BFA9]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">Role-Based Access</p>
              <p className="mt-0.5 text-xs text-[#A5A0C9]">
                Strict ownership &amp; admin controls
              </p>
            </div>
            <div className="rounded-2xl bg-white/6 p-4 ring-1 ring-white/10">
              <Activity className="h-5 w-5 text-[#FF8B70]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">Live Audit Trail</p>
              <p className="mt-0.5 text-xs text-[#A5A0C9]">
                EventEmitter activity tracking
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-[#8E89B4]">
          HUMANLI HELPDESK &bull; Support Ticket Management System
        </p>
      </div>

      {/* Right Sign-In Card */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden flex justify-center">
            <BrandLogo dark={false} />
          </div>

          <div className="rounded-3xl border border-[#E9E5F1] bg-white p-8 sm:p-10 shadow-xl shadow-[#17143A]/6">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#25233D]">
                Sign in to your account
              </h2>
              <p className="mt-1.5 text-sm text-[#77758E]">
                Enter your credentials to access your helpdesk portal.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-[#FFD4C9] bg-[#FFF1ED] px-4 py-3 text-sm font-medium text-[#C85337]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Email address <span aria-hidden="true" className="text-[#FF8B70]">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aditi.sharma@humanli.ai"
                  className="mt-1.5 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-2.5 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Password <span aria-hidden="true" className="text-[#FF8B70]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 py-2.5 pl-4 pr-11 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#77758E] hover:bg-[#EFEBFD] hover:text-[#7657E8]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7657E8] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-[#7657E8]/25 hover:bg-[#6242D6] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8] disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#77758E]">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#7657E8] hover:text-[#6242D6]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
