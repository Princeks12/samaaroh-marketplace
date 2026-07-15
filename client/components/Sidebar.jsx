import React from 'react';
import { NavLink } from 'react-router-dom';
import { X, LayoutDashboard, ShoppingBag, Store, ShieldCheck, ClipboardList, UserCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  // Define links based on user role
  const getLinks = () => {
    switch (user.role) {
      case 'customer':
        return [
          { to: '/customer/dashboard', label: 'Browse Products', icon: <ShoppingBag size={18} /> },
          { to: '/customer/orders', label: 'Order History', icon: <ClipboardList size={18} /> },
          { to: '/customer/profile', label: 'My Profile', icon: <UserCircle size={18} /> },
        ];
      case 'vendor':
        return [
          { to: '/vendor/dashboard', label: 'Store Profile', icon: <Store size={18} /> },
          { to: '/vendor/products', label: 'Products', icon: <ShoppingBag size={18} /> },
          { to: '/vendor/orders', label: 'Orders', icon: <ClipboardList size={18} /> },
          { to: '/vendor/profile', label: 'My Profile', icon: <UserCircle size={18} /> },
        ];
      case 'admin':
        return [
          { to: '/admin/dashboard', label: 'Stats Dashboard', icon: <LayoutDashboard size={18} /> },
          { to: '/admin/vendors', label: 'Vendor Approvals', icon: <ShieldCheck size={18} /> },
          { to: '/admin/stores', label: 'Stores List', icon: <Store size={18} /> },
          { to: '/admin/products', label: 'Products List', icon: <ShoppingBag size={18} /> },
          { to: '/admin/orders', label: 'Platform Orders', icon: <ClipboardList size={18} /> },
          { to: '/admin/profile', label: 'My Profile', icon: <UserCircle size={18} /> },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  const activeClass = "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold bg-brand-600 text-white shadow-md shadow-brand-600/10 transition-all duration-200";
  const inactiveClass = "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all duration-200";

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-45 bg-black/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar drawer container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r border-gray-200/50 dark:border-slate-800/40 bg-white dark:bg-slate-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200/50 dark:border-slate-800/40">
          <div className="flex flex-col">
            <span className="font-sans text-xs font-bold text-gray-400 tracking-wider uppercase">Portal Panel</span>
            <span className="font-bold text-gray-800 dark:text-slate-200 capitalize text-sm">{user.role} Dashboard</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Sidebar Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) => (isActive ? activeClass : inactiveClass)}
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer info widget */}
        <div className="p-4 border-t border-gray-200/50 dark:border-slate-800/40 text-center">
          <p className="text-[10px] text-gray-400">© 2026 Samaaroh Tech.</p>
          <p className="text-[9px] text-gray-400 font-mono">Phase 1 Release</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
