import React from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import { Menu, LogOut, Sun, Moon, ShoppingCart, User as UserIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ onMenuClick, cartCount = 0 }) => {
  const { user, logout, isCustomer } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-gray-200/50 dark:border-slate-800/40 bg-white/80 dark:bg-slate-900/80 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          >
            <Menu size={20} />
          </button>
        )}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-400 font-sans tracking-tight">
            Samaaroh
          </span>
          <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold rounded bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-300">
            Marketplace
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        {/* Dark Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Dark Mode"
        >
          {isDark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        {/* Cart Widget (Scoped to Customer) */}
        {isCustomer && (
          <Link
            to="/customer/cart"
            className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            title="Shopping Cart"
          >
            <ShoppingCart size={19} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                {cartCount}
              </span>
            )}
          </Link>
        )}

        {/* User Profile Summary */}
        {user && (
          <div className="flex items-center gap-3 border-l border-gray-200 dark:border-slate-800 pl-4">
            <Link
              to={isCustomer ? '/customer/profile' : user.role === 'vendor' ? '/vendor/profile' : '/admin/profile'}
              className="flex items-center gap-2 text-sm text-gray-700 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
            >
              <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-950/40 flex items-center justify-center border border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-300 font-bold text-xs uppercase shrink-0">
                {user.name ? user.name.charAt(0) : <UserIcon size={14} />}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="font-semibold leading-none">{user.name}</span>
                <span className="text-[10px] text-gray-400 capitalize">{user.role}</span>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
