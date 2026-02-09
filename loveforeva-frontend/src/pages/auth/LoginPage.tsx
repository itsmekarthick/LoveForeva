import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import type { AppDispatch, RootState } from '../../redux/store';
import { signIn } from '../../redux/slices/authSlice';
import { setUser } from '../../redux/slices/userSlice';

const LoginPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await dispatch(signIn({ email, password })).unwrap();
      dispatch(setUser(result.user));
      navigate('/dashboard');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50">
      <div className="pointer-events-none absolute -top-28 -left-20 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-fuchsia-300/25 blur-3xl" />

      <div className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-8 p-5 md:grid-cols-2 md:p-10">
        <section className="hidden rounded-3xl border border-rose-200/60 bg-white/70 p-10 backdrop-blur md:block">
          <p className="mb-5 inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-700">
            LoveForeva
          </p>
          <h1 className="mb-4 text-4xl font-extrabold leading-tight text-slate-900">
            Welcome back to your
            <span className="block text-rose-600">relationship hub</span>
          </h1>
          <p className="mb-8 text-slate-600">
            Capture moments, plan meaningful dates, and stay in sync with your partner.
          </p>
          <div className="grid gap-3 text-sm text-slate-700">
            <div className="rounded-xl border border-rose-100 bg-white px-4 py-3 shadow-sm">
              Shared memory timeline
            </div>
            <div className="rounded-xl border border-rose-100 bg-white px-4 py-3 shadow-sm">
              Smart date recommendations
            </div>
            <div className="rounded-xl border border-rose-100 bg-white px-4 py-3 shadow-sm">
              Gifts and proposal planning
            </div>
          </div>
        </section>

        <section className="w-full">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-rose-200/70 bg-white/95 p-7 shadow-xl shadow-rose-100 md:p-8">
            <div className="mb-7 text-center">
              <h2 className="text-3xl font-extrabold text-slate-900">Sign In</h2>
              <p className="mt-2 text-sm text-slate-500">Access your LoveForeva account</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 w-full rounded-xl border border-rose-200 bg-white px-4 text-slate-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 w-full rounded-xl border border-rose-200 bg-white px-4 pr-20 text-slate-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-200"
                    placeholder="********"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2 rounded-md px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 font-semibold text-white transition hover:from-rose-600 hover:to-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              <p className="text-center text-sm text-slate-600">
                New here?{' '}
                <Link to="/signup" className="font-semibold text-rose-600 hover:text-rose-700">
                  Create account
                </Link>
              </p>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
