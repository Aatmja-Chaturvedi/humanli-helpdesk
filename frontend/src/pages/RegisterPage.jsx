import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import BrandLogo from '../components/BrandLogo';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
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
      const user = await register(name.trim(), email.trim(), password);
      toast.success(`Welcome to Humanli Helpdesk, ${user.name}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Registration failed.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F6F4FA]">
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#17143A] p-12 text-white">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#7657E8]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#FF8B70]/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <BrandLogo dark />
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">
            Start tracking your support requests in seconds.
          </h1>
          <p className="text-sm leading-relaxed text-[#B8B3D8]">
            Create a standard support account to raise tickets, prioritize urgent issues, and collaborate directly with Humanli administrators.
          </p>
          <ul className="space-y-3 pt-2 text-sm text-[#D7D2EE]">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#20BFA9]" aria-hidden="true" />
              Real-time status tracking from Open to Resolved
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#20BFA9]" aria-hidden="true" />
              Edit or remove eligible tickets prior to triage
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#20BFA9]" aria-hidden="true" />
              Chronological reply threads with support engineers
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-[#8E89B4]">
          HUMANLI HELPDESK &bull; Support Ticket Management System
        </p>
      </div>

      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden flex justify-center">
            <BrandLogo dark={false} />
          </div>

          <div className="rounded-3xl border border-[#E9E5F1] bg-white p-8 sm:p-10 shadow-xl shadow-[#17143A]/6">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#25233D]">
                Create your account
              </h2>
              <p className="mt-1.5 text-sm text-[#77758E]">
                Register to submit and track support tickets.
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
                  htmlFor="name"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Full name <span aria-hidden="true" className="text-[#FF8B70]">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aditi Sharma"
                  className="mt-1.5 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-2.5 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                />
              </div>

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
                  placeholder="aditi.sharma@company.com"
                  className="mt-1.5 w-full rounded-xl border border-[#E9E5F1] bg-[#F6F4FA]/60 px-4 py-2.5 text-sm text-[#25233D] placeholder:text-[#77758E] transition-colors focus:border-[#7657E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-sm font-semibold text-[#25233D]"
                >
                  Password <span aria-hidden="true" className="text-[#FF8B70]">*</span>
                </label>
                <span id="password-hint" className="mt-0.5 block text-xs text-[#77758E]">
                  Minimum 6 characters
                </span>
                <div className="relative mt-1.5">
                  <input
                    id="new-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    required
                    minLength={6}
                    aria-describedby="password-hint"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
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
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#77758E]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#7657E8] hover:text-[#6242D6]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
