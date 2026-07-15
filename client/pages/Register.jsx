import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useToast } from '../components/Toast.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import { Mail, Lock, User as UserIcon, Phone, MapPin, Eye, EyeOff, ShieldCheck, Sun, Moon } from 'lucide-react';
import { checkPasswordStrength, isValidEmail } from '../utils/helpers.js';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('customer'); // default customer
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();

  // Password strength calculation helper hook/state
  const strengthInfo = checkPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Required Fields Validation
    if (!name || !email || !password || !phone || !address) {
      return toast.error('All fields are required');
    }

    // Email format validation
    if (!isValidEmail(email)) {
      return toast.error('Please enter a valid email address');
    }

    // Password strength check
    if (strengthInfo.score < 4) {
      return toast.error('Please choose a stronger password (must contain letter, number, and special character)');
    }

    setLoading(true);
    const result = await register({ name, email, password, role, phone, address });
    setLoading(false);

    if (result.success) {
      if (role === 'vendor') {
        toast.success('Registration submitted! Awaiting Admin Approval.');
        navigate('/login');
      } else {
        toast.success('Registration successful! Logged in.');
        navigate('/customer/dashboard');
      }
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-400/10 dark:bg-brand-500/5 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-400/10 dark:bg-indigo-500/5 blur-[120px]" />

      <div className="absolute top-5 right-5">
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 shadow-sm text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <h2 className="text-3xl font-extrabold font-sans tracking-tight text-gray-900 dark:text-slate-100">
          Create Account
        </h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
          Or{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400 dark:hover:text-brand-300"
          >
            log in to existing account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl z-10 px-4">
        <div className="bg-white dark:bg-slate-900/90 py-8 px-6 shadow-xl border border-gray-100 dark:border-slate-800/40 rounded-3xl sm:px-10 glass-card">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Role Switcher */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">
                I want to register as a:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    role === 'customer'
                      ? 'border-brand-600 bg-brand-50/50 text-brand-700 dark:border-brand-500 dark:bg-brand-950/20 dark:text-brand-300'
                      : 'border-gray-200 dark:border-slate-800 text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-850'
                  }`}
                >
                  🛒 Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('vendor')}
                  className={`py-3 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    role === 'vendor'
                      ? 'border-brand-600 bg-brand-50/50 text-brand-700 dark:border-brand-500 dark:bg-brand-950/20 dark:text-brand-300'
                      : 'border-gray-200 dark:border-slate-800 text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-850'
                  }`}
                >
                  🏪 Vendor (Seller)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Full Name
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <UserIcon size={16} />
                  </div>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-800 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Email Address
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Mail size={16} />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-800 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                    placeholder="name@example.com"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Phone Number
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Phone size={16} />
                  </div>
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-800 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                    placeholder="9999999999"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700 dark:text-slate-300">
                  Password
                </label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <Lock size={16} />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-800 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Live Password Strength Meter */}
            {password && (
              <div className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-semibold text-gray-500 dark:text-slate-400">Password Strength:</span>
                  <span className={`text-[10px] font-bold ${
                    strengthInfo.score === 4 ? 'text-green-500' : strengthInfo.score === 3 ? 'text-yellow-500' : 'text-rose-500'
                  }`}>{strengthInfo.text}</span>
                </div>
                <div className="h-1.5 w-full bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden flex gap-1">
                  <div className={`h-full flex-1 ${strengthInfo.score >= 1 ? strengthInfo.color : 'bg-transparent'}`} />
                  <div className={`h-full flex-1 ${strengthInfo.score >= 2 ? strengthInfo.color : 'bg-transparent'}`} />
                  <div className={`h-full flex-1 ${strengthInfo.score >= 3 ? strengthInfo.color : 'bg-transparent'}`} />
                  <div className={`h-full flex-1 ${strengthInfo.score >= 4 ? strengthInfo.color : 'bg-transparent'}`} />
                </div>
                <p className="text-[8px] text-gray-400 mt-1">Must contain at least 6 characters, including a letter, a number, and a special character.</p>
              </div>
            )}

            <div>
              <label htmlFor="address" className="block text-sm font-semibold text-gray-700 dark:text-slate-300">
                Billing/Delivery Address
              </label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 pt-3.5 flex items-start pointer-events-none text-gray-400">
                  <MapPin size={16} />
                </div>
                <textarea
                  id="address"
                  name="address"
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-800 dark:border-slate-700/60 dark:text-slate-200 transition-colors resize-none"
                  placeholder="Apartment, Street Name, City, Pincode"
                />
              </div>
            </div>

            {role === 'vendor' && (
              <div className="flex gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/40 rounded-2xl text-xs text-amber-800 dark:text-amber-300">
                <ShieldCheck size={18} className="shrink-0" />
                <span>
                  <strong>Note:</strong> Vendor stores are pending moderation. You will be able to log in and configure your products only after an Admin approves your application.
                </span>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-55 disabled:cursor-not-allowed hover:shadow-brand-600/10 transition-all"
              >
                {loading ? 'Creating account...' : 'Register'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
