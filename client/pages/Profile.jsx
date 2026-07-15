import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useToast } from '../components/Toast.jsx';
import { authService } from '../services/api.js';
import { User, Phone, MapPin, KeyRound, Save } from 'lucide-react';
import { checkPasswordStrength } from '../utils/helpers.js';

const Profile = () => {
  const { user, refreshProfile } = useAuth();
  const toast = useToast();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
    }
  }, [user]);

  const strengthInfo = checkPasswordStrength(password);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!name || !phone || !address) {
      return toast.error('Name, phone, and address are required');
    }

    const updatePayload = { name, phone, address };

    if (password) {
      if (password !== confirmPassword) {
        return toast.error('Passwords do not match');
      }
      if (strengthInfo.score < 4) {
        return toast.error('Please choose a stronger password (must contain letter, number, and special character)');
      }
      updatePayload.password = password;
    }

    setLoading(true);
    try {
      const res = await authService.updateProfile(updatePayload);
      if (res.success) {
        toast.success('Profile updated successfully');
        setPassword('');
        setConfirmPassword('');
        refreshProfile();
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold font-sans tracking-tight dark:text-slate-100">My Profile</h1>
        <p className="text-sm text-gray-500 dark:text-slate-400">View and update your personal credentials and options.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Avatar Panel */}
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-6 flex flex-col items-center justify-center text-center glass-card shadow-sm h-fit">
          <div className="w-24 h-24 rounded-full bg-brand-100 dark:bg-brand-950/40 flex items-center justify-center border-2 border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-300 font-extrabold text-3xl uppercase mb-4 shadow-inner">
            {user.name ? user.name.charAt(0) : 'U'}
          </div>
          <h2 className="text-xl font-bold dark:text-slate-200">{user.name}</h2>
          <p className="text-sm text-gray-400 font-mono mb-2">{user.email}</p>
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300 border border-brand-200/30 capitalize">
            {user.role} Account
          </span>
          {user.role === 'vendor' && (
            <span className="mt-2 px-3 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200/20 uppercase">
              {user.status || 'approved'}
            </span>
          )}
        </div>

        {/* Right Side: Fields Form */}
        <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-3xl p-6 md:col-span-2 glass-card shadow-sm">
          <form onSubmit={handleUpdate} className="space-y-5">
            <h3 className="text-lg font-bold border-b border-gray-100 dark:border-slate-800 pb-3 dark:text-slate-200">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">Full Name</label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">Phone Number</label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Phone size={16} />
                  </div>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">Default Address</label>
              <div className="mt-1 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none text-gray-400">
                  <MapPin size={16} />
                </div>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="block w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors resize-none"
                />
              </div>
            </div>

            <h3 className="text-lg font-bold border-b border-gray-100 dark:border-slate-800 pt-3 pb-3 dark:text-slate-200">
              Change Password
            </h3>
            <p className="text-[11px] text-gray-450 dark:text-slate-400 -mt-2">Leave blank if you don't want to change it.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">New Password</label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <KeyRound size={16} />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300">Confirm Password</label>
                <div className="mt-1 relative rounded-xl shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <KeyRound size={16} />
                  </div>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 dark:bg-slate-850 dark:border-slate-700/60 dark:text-slate-200 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Strength meter inside profile */}
            {password && (
              <div className="p-3 bg-gray-50 dark:bg-slate-850/50 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold text-gray-500 dark:text-slate-400">Strength:</span>
                  <span className={`text-[10px] font-bold ${
                    strengthInfo.score === 4 ? 'text-green-500' : 'text-rose-500'
                  }`}>{strengthInfo.text}</span>
                </div>
                <div className="h-1.5 w-full bg-gray-250 dark:bg-slate-700 rounded-full overflow-hidden flex gap-1">
                  <div className={`h-full flex-1 ${strengthInfo.score >= 1 ? strengthInfo.color : 'bg-transparent'}`} />
                  <div className={`h-full flex-1 ${strengthInfo.score >= 2 ? strengthInfo.color : 'bg-transparent'}`} />
                  <div className={`h-full flex-1 ${strengthInfo.score >= 3 ? strengthInfo.color : 'bg-transparent'}`} />
                  <div className={`h-full flex-1 ${strengthInfo.score >= 4 ? strengthInfo.color : 'bg-transparent'}`} />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 py-2.5 px-6 border border-transparent rounded-xl shadow-md text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-60 transition-all cursor-pointer"
              >
                <Save size={16} />
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
