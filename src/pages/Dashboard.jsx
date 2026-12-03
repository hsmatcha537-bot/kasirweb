import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  Clock,
  Smartphone,
  ShieldCheck,
  TrendingUp,
  Store,
  CheckCircle,
  AlertTriangle,
  ArrowUpRight,
  Activity,
  UserPlus,
  Key,
  RefreshCw,
} from 'lucide-react';

export const Dashboard = ({ onSelectTab, onShowToast }) => {
  const { store } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    activeShifts: [],
    totalLicenses: 0,
    activeLicenses: 0,
    loading: true,
  });

  const loadDashboardData = async () => {
    try {
      setStats((prev) => ({ ...prev, loading: true }));
      const [usersRes, shiftsRes, licensesRes] = await Promise.all([
        api.get('/auth/users'),
        api.get('/shifts/active-store'),
        api.get('/licenses'),
      ]);

      const users = usersRes?.data || [];
      const activeShifts = shiftsRes?.data || [];
      const licenses = licensesRes?.data || [];

      setStats({
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.is_active).length,
        inactiveUsers: users.filter((u) => !u.is_active).length,
        activeShifts,
        totalLicenses: licenses.length,
        activeLicenses: licenses.filter((l) => l.is_active && l.device_id).length,
        loading: false,
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      onShowToast('Gagal memuat ringkasan data dashboard', 'error');
      setStats((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0A3981] via-[#1565C0] to-[#07265B] rounded-2xl p-6 text-white shadow-brand-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-100 text-xs font-semibold mb-2 backdrop-blur-sm">
            <Activity className="w-3.5 h-3.5 text-[#DCFCE7] animate-pulse" />
            <span>Sistem POS Realtime Terhubung</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Pusat Kontrol Kasir & Manajemen User
          </h2>
          <p className="text-sm text-blue-100 mt-1 max-w-xl">
            Kelola staf, hak akses, kasir yang sedang shift aktif di toko, dan aktivasi perangkat HP kasir cabang.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadDashboardData}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold transition text-white"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${stats.loading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>
          <button
            onClick={() => onSelectTab('users')}
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-[#0A3981] hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Tambah Kasir</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: User Aktif */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm hover:shadow-brand-md transition">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-xl bg-[#E8F1FD] flex items-center justify-center text-[#0A3981]">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-[#DCFCE7] px-2 py-0.5 rounded-full">
              {stats.activeUsers} Aktif
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Staf / Kasir
            </p>
            <h3 className="text-2xl font-black text-[#1E293B] mt-0.5">
              {stats.loading ? '...' : stats.totalUsers}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              <span className="font-semibold text-slate-700">{stats.activeUsers}</span> diizinkan login •{' '}
              <span className="text-rose-600 font-semibold">{stats.inactiveUsers}</span> nonaktif
            </p>
          </div>
        </div>

        {/* Card 2: Shift Sedang Aktif */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm hover:shadow-brand-md transition">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-[#F59E0B]">
              <Clock className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-amber-800 bg-[#FEF3C7] px-2 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-ping" />
              Live Shift
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Kasir Sedang Bertugas
            </p>
            <h3 className="text-2xl font-black text-[#1E293B] mt-0.5">
              {stats.loading ? '...' : stats.activeShifts.length}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {stats.activeShifts.length > 0
                ? `${stats.activeShifts.length} kasir membuka laci hari ini`
                : 'Tidak ada kasir yang buka shift'}
            </p>
          </div>
        </div>

        {/* Card 3: Lisensi Perangkat */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm hover:shadow-brand-md transition">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#1565C0]">
              <Smartphone className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-blue-800 bg-[#E8F1FD] px-2 py-0.5 rounded-full">
              {stats.activeLicenses} Terikat HP
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Lisensi Perangkat
            </p>
            <h3 className="text-2xl font-black text-[#1E293B] mt-0.5">
              {stats.loading ? '...' : stats.totalLicenses}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Kunci aktivasi untuk smartphone Android kasir
            </p>
          </div>
        </div>

        {/* Card 4: Toko & Status POS */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm hover:shadow-brand-md transition">
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-[#16A34A]">
              <Store className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-emerald-800 bg-[#DCFCE7] px-2 py-0.5 rounded-full">
              Retail & Grosir
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Toko Terdaftar
            </p>
            <h3 className="text-base font-bold text-[#1E293B] mt-0.5 truncate">
              {store?.name || 'Toko Berkah'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 truncate">
              Owner: {store?.owner_name || 'Ahmad Dani'}
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Live Active Shifts & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left (2 cols): Kasir yang Sedang Shift Aktif */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] shadow-brand-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-ping" />
              <h3 className="font-bold text-base text-[#1E293B]">
                Kasir yang Sedang Bertugas (Shift Aktif)
              </h3>
            </div>
            <button
              onClick={() => onSelectTab('shifts')}
              className="text-xs text-[#0A3981] font-bold hover:underline flex items-center gap-1"
            >
              <span>Lihat Detail Shift</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {stats.activeShifts.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">
                Saat ini belum ada kasir yang membuka shift
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Kasir akan muncul di sini secara otomatis saat login dan membuka kas di aplikasi mobile.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 font-bold">Kasir</th>
                    <th className="py-2.5 font-bold">Jam Buka</th>
                    <th className="py-2.5 font-bold">Modal Awal</th>
                    <th className="py-2.5 font-bold">Penjualan Berjalan</th>
                    <th className="py-2.5 font-bold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.activeShifts.map((shift) => (
                    <tr key={shift.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 font-semibold text-slate-800">
                        {shift.user_name || 'Kasir'}
                        <span className="block text-[11px] text-slate-400 font-normal">
                          {shift.user_email || shift.device_id || 'Terminal HP'}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600">
                        {shift.opened_at ? new Date(shift.opened_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}
                      </td>
                      <td className="py-3 font-mono font-medium text-slate-700">
                        Rp {Number(shift.opening_cash || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 font-mono font-bold text-emerald-600">
                        Rp {Number(shift.current_sales || 0).toLocaleString('id-ID')}
                        <span className="block text-[10px] text-slate-400 font-normal">
                          {shift.tx_count || 0} transaksi
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                          Bertugas
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right (1 col): Navigasi Cepat & Petunjuk Penggunaan */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-brand-sm p-5">
            <h3 className="font-bold text-sm text-[#1E293B] mb-3">Aksi Cepat Manajemen</h3>
            <div className="space-y-2">
              <button
                onClick={() => onSelectTab('users')}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#F5F7FA] hover:bg-[#E8F1FD] text-slate-700 hover:text-[#0A3981] transition text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-[#0A3981]">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Manajemen Akun Kasir</p>
                    <p className="text-[11px] text-slate-400">Aktifkan / nonaktifkan kasir</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0A3981]" />
              </button>

              <button
                onClick={() => onSelectTab('licenses')}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#F5F7FA] hover:bg-[#E8F1FD] text-slate-700 hover:text-[#0A3981] transition text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-[#1565C0]">
                    <Key className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Buat Kunci Lisensi Baru</p>
                    <p className="text-[11px] text-slate-400">Untuk aktivasi HP baru kasir</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0A3981]" />
              </button>

              <button
                onClick={() => onSelectTab('shifts')}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#F5F7FA] hover:bg-[#E8F1FD] text-slate-700 hover:text-[#0A3981] transition text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-[#F59E0B]">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Rekonsiliasi & Tutup Shift</p>
                    <p className="text-[11px] text-slate-400">Pantau kas laci realtime</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0A3981]" />
              </button>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-[#E8F1FD] border border-[#CBD5E1]/50 rounded-2xl p-5 text-slate-700">
            <h4 className="font-bold text-xs text-[#0A3981] uppercase tracking-wider mb-1">
              💡 Catatan Keamanan
            </h4>
            <p className="text-xs leading-relaxed text-slate-600">
              Menonaktifkan user kasir di web ini akan langsung mencegah user tersebut melakukan login di aplikasi Android KasirMobile.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
