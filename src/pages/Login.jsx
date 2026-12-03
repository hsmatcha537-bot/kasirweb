import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Store, ArrowRight, Settings2 } from 'lucide-react';
import { getApiBaseUrl, setApiBaseUrl, resetApiBaseUrl } from '../services/api';

export const Login = ({ onShowToast }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [apiUrl, setApiUrl] = useState(getApiBaseUrl());

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      onShowToast('Email dan password wajib diisi.', 'error');
      return;
    }

    try {
      setLoading(true);
      await login(email.trim(), password);
      onShowToast('Login berhasil! Selamat datang di Kasir POS Web.', 'success');
    } catch (err) {
      onShowToast(err.message || 'Gagal login. Periksa email dan password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    setEmail('owner@tokoberkah.com');
    setPassword('Password123!');
    onShowToast('Kredensial akun demo berhasil diisi.', 'info');
  };

  const handleSaveApiUrl = (e) => {
    e.preventDefault();
    const saved = setApiBaseUrl(apiUrl);
    setApiUrl(saved);
    onShowToast(`API Base URL diperbarui: ${saved}`, 'success');
    setShowApiConfig(false);
  };

  const handleResetApiUrl = () => {
    const defaultUrl = resetApiBaseUrl();
    setApiUrl(defaultUrl);
    onShowToast(`API Base URL dikembalikan ke default: ${defaultUrl}`, 'info');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full">
        {/* Top Header Card matching mobile SigninScreen */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#0A3981] text-white shadow-brand-md mb-4 ring-8 ring-blue-50">
            <Store className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0A3981] tracking-tight">
            Kasir POS Web Admin
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Portal Manajemen User, Kasir, & Lisensi Perangkat
          </p>
        </div>

        {/* Main Login Card */}
        <div className="bg-white rounded-2xl shadow-brand-md border border-[#E2E8F0] p-8">
          {/* Active License Badge Banner */}
          <div className="mb-6 flex items-center justify-between p-3 rounded-xl bg-[#E8F1FD] border border-[#CBD5E1]/50 text-[#0A3981]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span className="text-xs font-bold">Lisensi Sistem Terhubung</span>
            </div>
            <span className="text-[11px] font-mono font-semibold bg-white px-2 py-0.5 rounded-md text-[#0A3981] border border-blue-200">
              POS-ONLINE
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Akun / ID Pemilik / Kasir
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@tokoberkah.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#0A3981] focus:border-transparent text-sm text-slate-800 placeholder-slate-400 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password Akun
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#0A3981] focus:border-transparent text-sm text-slate-800 placeholder-slate-400 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Quick Fill Demo Helper */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleQuickFill}
                className="text-xs text-[#1565C0] hover:text-[#0A3981] font-semibold hover:underline"
              >
                Gunakan Akun Demo Owner
              </button>
              <button
                type="button"
                onClick={() => setShowApiConfig(!showApiConfig)}
                className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>API URL</span>
              </button>
            </div>

            {/* API Config Drawer */}
            {showApiConfig && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 mt-2">
                <label className="block text-[11px] font-bold text-slate-600">
                  Endpoint API Backend:
                </label>
                <input
                  type="text"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0A3981]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveApiUrl}
                    className="text-xs bg-[#0A3981] text-white px-3 py-1 rounded-lg font-semibold hover:bg-[#1565C0] transition"
                  >
                    Simpan Endpoint
                  </button>
                  <button
                    type="button"
                    onClick={handleResetApiUrl}
                    className="text-xs bg-slate-200 text-slate-700 px-3 py-1 rounded-lg font-semibold hover:bg-slate-300 transition"
                  >
                    Reset Default
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 bg-[#0A3981] hover:bg-[#1565C0] text-white font-bold py-3 px-4 rounded-xl shadow-brand-sm transition duration-150 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer info */}
        <div className="text-center mt-6 text-xs text-slate-400">
          <p>Kasir POS Cloud Enterprise • Versi Web 1.0.0</p>
          <p className="mt-0.5">Sesuai Tema Desain Kasir Mobile Navy Blue</p>
        </div>
      </div>
    </div>
  );
};
