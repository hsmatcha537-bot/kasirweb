import React from 'react';
import {
  ShoppingBag,
  PlusCircle,
  MessageSquare,
  Clock,
  Users,
  Settings,
  ShieldCheck,
  ChevronRight,
  Smartphone,
} from 'lucide-react';

export const Sidebar = ({ activeTab, onSelectTab }) => {
  const menuItems = [
    {
      id: 'shopee',
      label: 'Pembeli & Lisensi Shopee',
      icon: ShoppingBag,
      desc: 'Kelola pembeli, blokir, reset HP',
      badge: 'Utama',
    },
    {
      id: 'new-order',
      label: 'Input Pesanan Shopee',
      icon: PlusCircle,
      desc: 'Generate lisensi & chat Shopee',
      highlight: true,
    },
    {
      id: 'templates',
      label: 'Link APK & Template Chat',
      icon: MessageSquare,
      desc: 'Setting link download APK',
    },
    {
      id: 'shifts',
      label: 'Monitoring Shift Kasir',
      icon: Clock,
      desc: 'Kasir yang sedang buka shift',
    },
    {
      id: 'users',
      label: 'Akun Super Admin',
      icon: Users,
      desc: 'Pengaturan akun internal staf',
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-[#E2E8F0] flex flex-col flex-shrink-0 min-h-[calc(100vh-4rem)]">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0A3981] flex items-center justify-center text-white shadow-brand-sm">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-[#0A3981] text-base tracking-tight leading-none">
              KasirWeb Vendor
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">
              Super Admin Shopee
            </span>
          </div>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="p-3 flex-1 flex flex-col gap-1">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Menu Vendor Shopee
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all duration-150 group ${
                isActive
                  ? 'bg-[#0A3981] text-white shadow-brand-sm font-semibold'
                  : item.highlight
                  ? 'bg-blue-50/70 text-[#0A3981] hover:bg-[#E8F1FD]'
                  : 'text-slate-600 hover:bg-[#E8F1FD] hover:text-[#0A3981]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    isActive ? 'text-white' : item.highlight ? 'text-[#0A3981]' : 'text-slate-400 group-hover:text-[#0A3981]'
                  }`}
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className={`text-sm leading-tight ${isActive ? 'font-bold text-white' : 'font-medium'}`}>
                      {item.label}
                    </p>
                    {item.badge && !isActive && (
                      <span className="text-[9px] bg-orange-100 text-orange-800 font-bold px-1.5 py-0.2 rounded">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[11px] line-clamp-1 ${
                      isActive ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 transition-transform ${
                  isActive ? 'text-white' : 'text-slate-300 group-hover:translate-x-0.5 group-hover:text-[#0A3981]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Shopee Integration Card */}
      <div className="p-4 m-3 rounded-xl bg-[#E8F1FD] border border-[#CBD5E1]/40">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-[#16A34A] animate-ping" />
          <p className="text-xs font-bold text-[#0A3981]">Shopee POS Licensing</p>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          Kode aktivasi yang dibuat di sini langsung aktif dan bisa diverifikasi saat pembeli membuka file APK di HP Android mereka.
        </p>
      </div>
    </aside>
  );
};
