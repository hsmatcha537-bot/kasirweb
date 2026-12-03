import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShoppingBag, LogOut, ShieldCheck, Sparkles } from 'lucide-react';

export const Navbar = ({ activeTabTitle }) => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 bg-[#0A3981] text-white flex items-center justify-between px-6 shadow-md border-b border-[#07265B] sticky top-0 z-30">
      {/* Left: Store / Vendor Brand */}
      <div className="flex items-center gap-3">
        <div className="bg-[#1565C0] p-2 rounded-xl text-white shadow-sm flex items-center justify-center">
          <ShoppingBag className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-black text-base tracking-tight text-white leading-tight">
              Portal Vendor Kasir POS
            </h1>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#F59E0B]/20 text-[#FEF3C7] px-2 py-0.5 rounded-full border border-[#F59E0B]/40">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse"></span>
              Shopee Super Admin
            </span>
          </div>
          <p className="text-xs text-blue-200">{activeTabTitle}</p>
        </div>
      </div>

      {/* Right: User Profile & Actions */}
      <div className="flex items-center gap-4">
        {/* User Info Badge */}
        <div className="flex items-center gap-3 bg-[#07265B] px-3.5 py-1.5 rounded-xl border border-blue-900/40">
          <div className="w-8 h-8 rounded-lg bg-[#1565C0] flex items-center justify-center font-bold text-sm text-white">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'V'}
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-bold text-white leading-tight">{user?.name || 'Vendor Admin'}</p>
            <div className="flex items-center gap-1">
              <span className="text-[10px] uppercase font-semibold text-blue-300 tracking-wider">
                Software Owner
              </span>
              <span className="text-[10px] text-blue-400">•</span>
              <span className="text-[10px] text-emerald-400 font-medium">Online</span>
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          title="Keluar dari Portal"
          className="flex items-center gap-2 text-xs font-semibold bg-white/10 hover:bg-[#EF4444] text-white px-3 py-2 rounded-xl border border-white/10 hover:border-[#EF4444] transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden md:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
};
