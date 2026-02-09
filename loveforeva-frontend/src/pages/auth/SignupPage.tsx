import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import type { AppDispatch, RootState } from '../../redux/store';
import { signUp } from '../../redux/slices/authSlice';
import { setUser } from '../../redux/slices/userSlice';
import Input from '../../components/Input';

const SignupPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setPasswordMatch(value === confirmPassword || confirmPassword === '');
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    setPasswordMatch(password === value);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setPasswordMatch(false);
      return;
    }
    try {
      const result = await dispatch(signUp({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
      } as any)).unwrap();
      dispatch(setUser(result.user));
      navigate('/dashboard');
    } catch (err) {
      console.error('Signup failed:', err);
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
              Start your
              <span className="block bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                love story
              </span>
            </h1>
            <p className="mb-6 text-slate-600 text-sm leading-relaxed">
              Create an account to celebrate your relationship with shared memories.
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="grid gap-3 text-sm">
            {[
              { icon: '💭', text: 'Treasure memories', desc: 'Build your timeline' },
              { icon: '🎭', text: 'Plan together', desc: 'Discover date ideas' },
              { icon: '🎁', text: 'Celebrate love', desc: 'Plan surprises' }
            ].map((benefit, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-rose-100/50 bg-white/50 px-3 py-2 hover:bg-white/80 hover:border-rose-200 transition-all"
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg">{benefit.icon}</span>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{benefit.text}</p>
                    <p className="text-xs text-slate-500">{benefit.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Testimonial */}
          <div className="mt-6 rounded-lg border border-rose-100 bg-rose-50/50 p-3">
            <p className="text-xs text-slate-700 italic mb-1">
              "LoveForeva helped us celebrate every moment together."
            </p>
            <p className="text-xs font-semibold text-slate-600">— Sarah & Mike</p>
          </div>
        </section>

        {/* Right Panel - Signup Form */}
        <section className="flex items-start justify-center overflow-y-auto pt-6">
          <div className="w-full max-w-sm">
            {/* Card */}
            <div className="rounded-3xl border border-rose-200/70 bg-white/95 p-6 shadow-xl shadow-rose-100/50 backdrop-blur-sm">
              {/* Header */}
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-extrabold text-slate-900 font-poppins">Create Account</h2>
                <p className="mt-1 text-sm text-slate-500">Join us today</p>
              </div>

              {/* Form */}
              <form onSubmit={handleSignup} className="space-y-3">
                {/* Error Message */}
                {error && (
                  <div className="rounded-lg border-2 border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 flex items-center gap-2">
                    <span>⚠️</span>
                    <span className="text-xs">{error}</span>
                  </div>
                )}

                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border-2 border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all duration-200 font-poppins bg-white text-sm"
                      placeholder="John"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border-2 border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all duration-200 font-poppins bg-white text-sm"
                      placeholder="Doe"
                      required
                    />
                  </div>
                </div>

                {/* Email */}
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />

                {/* Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border-2 border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition-all duration-200 font-poppins bg-white text-sm"
                    placeholder="••••••••"
                    required
                  />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Confirm <span className="text-red-500">*</span>
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border-2 transition-all duration-200 font-poppins bg-white text-sm ${
                      !passwordMatch && confirmPassword
                        ? 'border-red-500 focus:border-red-600 focus:ring-2 focus:ring-red-100'
                        : 'border-gray-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-100'
                    }`}
                    placeholder="••••••••"
                    required
                  />
                  {!passwordMatch && confirmPassword && (
                    <p className="text-red-600 text-xs mt-0.5">Passwords do not match</p>
                  )}
                </div>

                {/* Show Password */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="w-4 h-4 rounded accent-pink-500"
                  />
                  <span className="text-sm text-gray-700">Show password</span>
                </label>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || !passwordMatch}
                  className="w-full h-10 rounded-lg bg-gradient-to-r from-rose-500 to-pink-500 font-semibold text-white transition hover:from-rose-600 hover:to-pink-600 disabled:cursor-not-allowed disabled:opacity-60 shadow-lg hover:shadow-xl mt-4"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white border-r-transparent" />
                      Creating...
                    </span>
                  ) : (
                    'Create Account'
                  )}
                </button>

                {/* Divider */}
                <div className="relative my-3">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-2 text-slate-500">or</span>
                  </div>
                </div>

                {/* Sign In Link */}
                <p className="text-center text-sm text-slate-600">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-rose-600 hover:text-rose-700 transition"
                  >
                    Sign in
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

export default SignupPage;
