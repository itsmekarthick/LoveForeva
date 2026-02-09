import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import type { AppDispatch, RootState } from '../../redux/store';
import { signIn } from '../../redux/slices/authSlice';
import { setUser } from '../../redux/slices/userSlice';
import Input from '../../components/Input';

const LoginPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  const [email, setEmail] = useState('sarah@example.com');
  const [password, setPassword] = useState('password123');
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
    <div className="relative h-screen overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50">
      {/* Animated Blobs */}
      <div className="pointer-events-none absolute -top-28 -left-20 h-72 w-72 rounded-full bg-rose-300/30 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-fuchsia-300/25 blur-3xl animate-pulse" />

      <div className="h-screen grid w-full grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-10">
        {/* Left Panel - Features */}
        <section className="hidden rounded-3xl border border-rose-200/60 bg-white/70 p-8 backdrop-blur md:flex flex-col justify-center">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-100 to-rose-100 px-4 py-2 mb-4">
              <span className="text-2xl">💕</span>
              <span className="text-sm font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                LoveForeva
              </span>
            </div>
            <h1 className="mb-3 text-3xl font-extrabold leading-tight text-slate-900">
              Welcome to your
              <span className="block bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                relationship hub
              </span>
            </h1>
            <p className="mb-6 text-slate-600 text-sm leading-relaxed">
              Celebrate your love story together with shared memories and meaningful moments.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid gap-3 text-sm">
            {[
              { icon: '💭', text: 'Shared memory timeline', desc: 'Capture your best moments' },
              { icon: '🎭', text: 'Smart date ideas', desc: 'Get personalized recommendations' },
              { icon: '🎁', text: 'Gift & proposal planning', desc: 'Plan special surprises' }
            ].map((feature, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-rose-100/50 bg-white/50 px-3 py-2 hover:bg-white/80 hover:border-rose-200 transition-all"
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg">{feature.icon}</span>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{feature.text}</p>
                    <p className="text-xs text-slate-500">{feature.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Panel - Login Form */}
        <section className="flex items-center justify-center">
          <div className="w-full max-w-sm">
            {/* Card */}
            <div className="rounded-3xl border border-rose-200/70 bg-white/95 p-7 shadow-xl shadow-rose-100/50 backdrop-blur-sm">
              {/* Header */}
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-extrabold text-slate-900 font-poppins">Sign In</h2>
                <p className="mt-1 text-sm text-slate-500">Access your account</p>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="space-y-4">
                {/* Error Message */}
                {error && (
                  <div className="rounded-lg border-2 border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{error}</span>
                  </div>
                )}

                {/* Email Input */}
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah@example.com"
                  required
                />

                {/* Password Input */}
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-10 w-full rounded-lg border-2 border-rose-200 bg-white px-4 pr-16 text-slate-900 outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-xs font-semibold text-rose-600 hover:text-rose-700"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {/* Forgot Password Link */}
                <div className="text-right">
                  <Link
                    to="#"
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="h-10 w-full rounded-lg bg-gradient-to-r from-rose-500 to-pink-500 font-semibold text-white transition hover:from-rose-600 hover:to-pink-600 disabled:cursor-not-allowed disabled:opacity-60 shadow-lg hover:shadow-xl"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white border-r-transparent" />
                      Signing in...
                    </span>
                  ) : (
                    'Sign In'
                  )}
                </button>

                {/* Divider */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-2 text-slate-500">or</span>
                  </div>
                </div>

                {/* Demo Credentials */}
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-2.5 text-xs text-blue-700">
                  <p className="font-semibold mb-1">Demo:</p>
                  <p className="text-xs">sarah@example.com</p>
                  <p className="text-xs">password123</p>
                </div>

                {/* Sign Up Link */}
                <p className="text-center text-sm text-slate-600">
                  New here?{' '}
                  <Link
                    to="/signup"
                    className="font-semibold text-rose-600 hover:text-rose-700 transition"
                  >
                    Create account
                  </Link>
                </p>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
