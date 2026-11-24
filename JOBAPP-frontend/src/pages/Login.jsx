import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Target, Sparkles, Mail, Lock, User as UserIcon, AlertCircle, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';

const DEMO_HINT = 'Explore CareerTrack AI instantly with Alex Johnson’s sample data — no sign up needed.';

export default function Login() {
  const { user, login, signup, loginAsDemo } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  // Already logged in? Go straight to the dashboard.
  if (user) return <Navigate to="/" replace />;

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await signup({ name: form.name, email: form.email, password: form.password });
      }
      // Redirect handled by the <Navigate> above once `user` updates.
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await loginAsDemo();
    } catch (err) {
      setError(err.message || 'Could not start the demo session. Please try again.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-purple-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-navy-600 to-purple-500 flex items-center justify-center shadow-lg">
            <Target className="w-6 h-6 text-white" strokeWidth={2.5} />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-white">
            CareerTrack <span className="text-purple-300">AI</span>
          </h1>
          <p className="text-sm text-gray-300 mt-1">Track applications. Land the offer.</p>
        </div>

        <div className="card p-6 sm:p-8">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-gray-100 mb-6">
            {[
              { key: 'login', label: 'Log In' },
              { key: 'signup', label: 'Sign Up' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => switchMode(tab.key)}
                className={`py-2 text-sm font-semibold rounded-md transition-all ${
                  mode === tab.key
                    ? 'bg-white text-navy-700 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <Input
                id="name"
                label="Full name"
                placeholder="Jane Doe"
                value={form.name}
                onChange={update('name')}
                required
              />
            )}

            <div className="relative">
              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={update('email')}
                required
              />
              <Mail className="w-4 h-4 text-gray-400 absolute right-3 top-[38px] pointer-events-none" />
            </div>

            <div className="relative">
              <Input
                id="password"
                label="Password"
                type="password"
                placeholder={mode === 'signup' ? 'At least 8 characters' : '••••••••'}
                value={form.password}
                onChange={update('password')}
                required
              />
              <Lock className="w-4 h-4 text-gray-400 absolute right-3 top-[38px] pointer-events-none" />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={submitting || demoLoading}
              icon={<UserIcon className="w-4 h-4" />}
            >
              {submitting
                ? mode === 'login'
                  ? 'Logging in…'
                  : 'Creating account…'
                : mode === 'login'
                  ? 'Log In'
                  : 'Create Account'}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <span className="flex-1 h-px bg-gray-200" />
            <span className="text-xs font-medium text-gray-400">OR</span>
            <span className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Prominent one-click demo */}
          <button
            type="button"
            onClick={handleDemo}
            disabled={submitting || demoLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-base font-semibold text-white bg-gradient-to-r from-purple-600 to-navy-700 hover:from-purple-700 hover:to-navy-800 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Zap className="w-4 h-4" />
            {demoLoading ? 'Starting demo…' : 'Demo Login (Alex Johnson)'}
          </button>

          <div className="mt-3 flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-500 leading-relaxed">{DEMO_HINT}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
