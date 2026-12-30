import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';

interface LoginPageProps {
  onBackToHome: () => void;
  onLogin: (role: LoginRole, email: string) => void;
}

export type LoginRole =
  | 'school-admin'
  | 'transport-coordinator'
  | 'driver'
  | 'parent';

const ROLES: { value: LoginRole; label: string }[] = [
  { value: 'school-admin', label: 'School Administrator' },
  { value: 'transport-coordinator', label: 'Transport Coordinator' },
  { value: 'driver', label: 'Driver' },
  { value: 'parent', label: 'Parent / Guardian' },
];

export function LoginPage({ onBackToHome, onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<LoginRole>(ROLES[1].value);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetNotice, setResetNotice] = useState('');

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onLogin(role, email.trim());
  };

  const handlePasswordReset = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setResetNotice(
      'Password recovery is not connected in this demo. Please contact your school administrator.'
    );
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f8fc] px-4 py-8 sm:px-6 lg:py-12">
      <div className="w-full max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_30px_90px_-40px_rgba(16,33,59,0.28)]">
        <div className="grid min-h-[620px] lg:grid-cols-[0.88fr_1.12fr]">
          <aside className="relative hidden overflow-hidden bg-navy-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
            <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" />
            <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />
            <div className="relative">
              <button
                onClick={onBackToHome}
                className="inline-flex items-center gap-2 rounded-xl text-sm font-medium text-slate-300 transition hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to home
              </button>
              <div className="mt-16 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-400 text-navy-950 shadow-lg shadow-brand-400/20">
                <Bus className="h-6 w-6" />
              </div>
              <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-brand-300">
                SchoolRide Track
              </p>
              <h1 className="mt-3 max-w-sm text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
                Your school day, in motion.
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">
                A shared view of routes, arrivals, and the people who make every school journey happen.
              </p>
            </div>

            <div className="relative space-y-3">
              {[
                'Live fleet and route overview',
                'Student and driver coordination',
                'Safety updates for your team',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-slate-200">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-brand-300">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </div>
              ))}
              <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-5 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-brand-300" />
                One workspace for your school transport team
              </div>
            </div>
          </aside>

          <section className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14 xl:px-16">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <button
                type="button"
                onClick={onBackToHome}
                className="flex items-center gap-2.5 text-left"
                aria-label="SchoolRide Track home"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-navy-900 text-brand-300">
                  <Bus className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-navy-900">SchoolRide</span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-brand-700">Track & Safety</span>
                </span>
              </button>
              <button
                onClick={onBackToHome}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Home
              </button>
            </div>

            {forgotPassword ? (
              <div className="mx-auto w-full max-w-md">
                <button
                  onClick={() => {
                    setForgotPassword(false);
                    setResetNotice('');
                  }}
                  className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-navy-900"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to login
                </button>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-brand-700">
                  <Mail className="h-5 w-5" />
                </div>
                <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
                  Forgot your password?
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Enter your school email address and we’ll help you get back into your account.
                </p>
                <form onSubmit={handlePasswordReset} className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="reset-email" className="mb-2 block text-sm font-semibold text-slate-700">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setResetNotice('');
                        }}
                        placeholder="you@school.edu"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200"
                  >
                    Send reset link <ArrowRight className="h-4 w-4" />
                  </button>
                  {resetNotice && (
                    <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900">
                      {resetNotice}
                    </p>
                  )}
                </form>
              </div>
            ) : (
              <div className="mx-auto w-full max-w-md">
                <div className="mb-8 hidden h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-brand-700 lg:flex">
                  <LockKeyhole className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Welcome back</p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950">
                  Sign in to your account
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Use your school account to continue to SchoolRide.
                </p>

                <form onSubmit={handleLogin} className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-slate-700">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@school.edu"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <label htmlFor="login-password" className="text-sm font-semibold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotPassword(true);
                          setResetNotice('');
                        }}
                        className="text-xs font-semibold text-brand-700 transition hover:text-brand-800"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="login-password"
                        type={passwordVisible ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-12 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                      />
                      <button
                        type="button"
                        onClick={() => setPasswordVisible((visible) => !visible)}
                        aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-navy-800"
                      >
                        {passwordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="login-role" className="mb-2 block text-sm font-semibold text-slate-700">
                      Sign in as
                    </label>
                    <select
                      id="login-role"
                      value={role}
                      onChange={(event) => {
                        const selectedRole = ROLES.find((option) => option.value === event.target.value);
                        if (selectedRole) setRole(selectedRole.value);
                      }}
                      className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-navy-900 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
                    >
                      {ROLES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-brand-200"
                  >
                    Login <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
                  Demo access: this form opens the sample dashboard. Account credentials and role permissions are not validated.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
