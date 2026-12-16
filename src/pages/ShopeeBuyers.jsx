import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Modal } from '../components/Modal';
import {
  ShoppingBag,
  Plus,
  Search,
  Copy,
  Check,
  RefreshCw,
  Smartphone,
  Calendar,
  Clock,
  Key,
  Unlink,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  Eye,
  EyeOff,
  Phone,
  UserCheck,
  Pencil,
} from 'lucide-react';

export const ShopeeBuyers = ({ onShowToast, onNavigateNewOrder }) => {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState(null);
  const [copiedTemplateId, setCopiedTemplateId] = useState(null);

  // Modals state
  const [selectedLicense, setSelectedLicense] = useState(null);
  const [isUnbindModalOpen, setIsUnbindModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [chatMessageText, setChatMessageText] = useState('');
  const [showEditCurrentPassword, setShowEditCurrentPassword] = useState(false);
  const [showEditNewPassword, setShowEditNewPassword] = useState(false);
  const [copiedEditTemplate, setCopiedEditTemplate] = useState(false);
  const [copiedEditPass, setCopiedEditPass] = useState(false);

  // Edit form
  const [editForm, setEditForm] = useState({
    buyer_name: '',
    buyer_phone: '',
    new_password: '',
    device_id: '',
    device_name: '',
    device_model: '',
    notes: '',
  });

  // Extend form
  const [extendPlan, setExtendPlan] = useState('enterprise_lifetime');
  const [extendDays, setExtendDays] = useState(30);
  const [submitting, setSubmitting] = useState(false);

  // Password visibility
  const [showPasswordMap, setShowPasswordMap] = useState({});

  const togglePasswordVisibility = (id) => {
    setShowPasswordMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fetchLicenses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/licenses');
      setLicenses(res?.data || []);
    } catch (err) {
      onShowToast(err.message || 'Gagal mengambil data lisensi pembeli', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenses();
  }, []);

  // Copy plain license key
  const handleCopyKey = (key, id) => {
    navigator.clipboard.writeText(key);
    setCopiedId(id);
    onShowToast(`Kode lisensi "${key}" disalin!`, 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helper: Generate Shopee Chat Message Template
  const buildShopeeChatTemplate = (lic, overrides = {}) => {
    if (!lic) return '';
    const defaultApkLink =
      localStorage.getItem('kasir_default_apk_url') ||
      'https://drive.google.com/uc?export=download&id=LINK_APK_KASIR_ANDA';

    let planName = 'Lifetime (Sekali Beli Selamanya)';
    if (lic.plan_type === 'starter_monthly') planName = 'Paket Bulanan (30 Hari)';
    if (lic.plan_type === 'pro_yearly') planName = 'Paket Tahunan (1 Tahun)';

    const buyerName = overrides.buyer_name?.trim() || lic.buyer_name || 'Pembeli';
    const buyerEmail = lic.buyer_email || '(Lihat menu User Management)';
    const passwordText =
      overrides.new_password?.trim() ||
      lic.buyer_initial_password ||
      '(Sesuai password akun terdaftar)';

    return `Halo Kak ${buyerName}! 🙏
Terima kasih banyak telah berbelanja Aplikasi Kasir POS di toko kami di Shopee!

Berikut akses & kode aktivasi resmi aplikasi kasir Anda:
==================================
📦 Link Download APK Kasir:
${defaultApkLink}

🔑 KODE AKTIVASI LISENSI:
${lic.license_key}

👤 Email Login Kasir:
${buyerEmail}

🔒 Password Login:
${passwordText}
(PIN Kasir: 123456)

⏱️ Masa Aktif: ${planName}
==================================

📋 PANDUAN AKTIVASI:
1. Download file APK melalui link di atas, lalu pasang di HP Android Kakak.
2. Buka aplikasi, masukkan KODE AKTIVASI LISENSI saat pertama kali membuka.
3. Masuk dengan Email dan Password yang tertera di atas.
4. Aplikasi kasir siap digunakan untuk transaksi penjualan dan cetak struk!

*Catatan: Lisensi terikat pada HP Kakak. Jika sewaktu-waktu Kakak ganti HP baru, silakan hubungi kami di Shopee untuk dibantu reset lisensi gratis.*

Jika ada kendala instalasi, silakan balas pesan ini ya kak. Kami siap memandu sampai bisa! Terima kasih banyak ⭐⭐⭐⭐⭐`;
  };

  // Generate & Copy Shopee Chat Message
  const handleOpenChatMessage = (lic) => {
    setSelectedLicense(lic);
    setChatMessageText(buildShopeeChatTemplate(lic));
    setIsChatModalOpen(true);
  };

  const handleCopyChatText = () => {
    navigator.clipboard.writeText(chatMessageText);
    setCopiedTemplateId(true);
    onShowToast('Pesan template chat Shopee berhasil disalin ke clipboard!', 'success');
    setTimeout(() => setCopiedTemplateId(false), 2500);
  };

  // Toggle status active / block
  const handleToggleStatus = async (lic) => {
    const nextStatus = !lic.is_active;
    // Optimistic UI
    setLicenses((prev) =>
      prev.map((l) => (l.id === lic.id ? { ...l, is_active: nextStatus ? 1 : 0 } : l))
    );

    try {
      await api.patch(`/licenses/${lic.id}/status`, { is_active: nextStatus });
      onShowToast(
        `Pembeli "${lic.buyer_name || lic.license_key}" berhasil ${
          nextStatus ? 'Diaktifkan' : 'Diblokir (Nonaktif)'
        }.`,
        'success'
      );
    } catch (err) {
      // Revert
      setLicenses((prev) =>
        prev.map((l) => (l.id === lic.id ? { ...l, is_active: lic.is_active } : l))
      );
      onShowToast(err.message || 'Gagal mengubah status lisensi', 'error');
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = (lic) => {
    setSelectedLicense(lic);
    setShowEditCurrentPassword(false);
    setShowEditNewPassword(false);
    setCopiedEditTemplate(false);
    setCopiedEditPass(false);
    setEditForm({
      buyer_name: lic.buyer_name || '',
      buyer_phone: lic.buyer_phone || '',
      new_password: '',
      device_id: lic.device_id || '',
      device_name: lic.device_name || '',
      device_model: lic.device_model || '',
      notes: lic.notes || '',
    });
    setIsEditModalOpen(true);
  };

  // Save Edit Buyer & Bound Device
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!selectedLicense) return;
    try {
      setSubmitting(true);
      const res = await api.patch(`/licenses/${selectedLicense.id}`, editForm);
      const updatedRow = res?.data;
      if (updatedRow) {
        setSelectedLicense((prev) => ({ ...prev, ...updatedRow }));
      }
      onShowToast('Data lisensi, password & perangkat berhasil diperbarui!', 'success');
      setIsEditModalOpen(false);
      fetchLicenses();
    } catch (err) {
      onShowToast(err.message || 'Gagal memperbarui data lisensi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEditTemplate = () => {
    const text = buildShopeeChatTemplate(selectedLicense, editForm);
    navigator.clipboard.writeText(text);
    setCopiedEditTemplate(true);
    onShowToast('Template pesan chat Shopee berhasil disalin!', 'success');
    setTimeout(() => setCopiedEditTemplate(false), 2500);
  };

  const handleCopyEditPassword = (pwd) => {
    if (!pwd) return;
    navigator.clipboard.writeText(pwd);
    setCopiedEditPass(true);
    onShowToast('Password berhasil disalin!', 'info');
    setTimeout(() => setCopiedEditPass(false), 2000);
  };

  // Unbind / Pindah HP
  const handleUnbind = async () => {
    if (!selectedLicense) return;
    try {
      setSubmitting(true);
      await api.post(`/licenses/${selectedLicense.id}/unbind`);
      onShowToast(
        `Keterikatan HP untuk "${selectedLicense.buyer_name || selectedLicense.license_key}" berhasil dilepas. Pembeli dapat aktivasi di HP baru.`,
        'success'
      );
      setIsUnbindModalOpen(false);
      fetchLicenses();
    } catch (err) {
      onShowToast(err.message || 'Gagal melepas perangkat', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Extend License
  const handleExtend = async (e) => {
    e.preventDefault();
    if (!selectedLicense) return;
    try {
      setSubmitting(true);
      await api.post(`/licenses/${selectedLicense.id}/extend`, {
        planType: extendPlan,
        additionalDays: extendDays,
      });
      onShowToast('Masa aktif lisensi pembeli berhasil diperpanjang!', 'success');
      setIsExtendModalOpen(false);
      fetchLicenses();
    } catch (err) {
      onShowToast(err.message || 'Gagal memperpanjang lisensi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete License
  const handleDelete = async () => {
    if (!selectedLicense) return;
    try {
      setSubmitting(true);
      await api.delete(`/licenses/${selectedLicense.id}`);
      onShowToast(`Lisensi pembeli berhasil dihapus.`, 'success');
      setIsDeleteModalOpen(false);
      fetchLicenses();
    } catch (err) {
      onShowToast(err.message || 'Gagal menghapus lisensi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered Licenses
  const filteredLicenses = licenses.filter((lic) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      lic.license_key?.toLowerCase().includes(q) ||
      lic.buyer_name?.toLowerCase().includes(q) ||
      lic.buyer_phone?.toLowerCase().includes(q) ||
      lic.shopee_order_id?.toLowerCase().includes(q) ||
      lic.store_name?.toLowerCase().includes(q);

    const isExpired = lic.expires_at && new Date() > new Date(lic.expires_at);
    const isActive = Boolean(lic.is_active) && !isExpired;
    const isBound = Boolean(lic.device_id);

    if (statusFilter === 'active') return matchesSearch && isActive;
    if (statusFilter === 'bound') return matchesSearch && isBound && isActive;
    if (statusFilter === 'unbound') return matchesSearch && !isBound && isActive;
    if (statusFilter === 'expired') return matchesSearch && isExpired;
    if (statusFilter === 'blocked') return matchesSearch && !lic.is_active;

    return matchesSearch;
  });

  // Calculate stats
  const totalCount = licenses.length;
  const activeCount = licenses.filter((l) => l.is_active && (!l.expires_at || new Date(l.expires_at) > new Date())).length;
  const boundCount = licenses.filter((l) => l.device_id && l.is_active).length;
  const blockedOrExpiredCount = licenses.filter(
    (l) => !l.is_active || (l.expires_at && new Date(l.expires_at) < new Date())
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Banner KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Lisensi Terjual
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#E8F1FD] flex items-center justify-center text-[#0A3981]">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-[#1E293B] mt-2">{totalCount}</h3>
          <p className="text-xs text-slate-500 mt-1">Seluruh pembeli terdaftar</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Pembeli Aktif
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-emerald-600 mt-2">{activeCount}</h3>
          <p className="text-xs text-slate-500 mt-1">Dapat menggunakan kasir</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
              HP Terikat (Bound)
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-[#1565C0]">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-[#0A3981] mt-2">{boundCount}</h3>
          <p className="text-xs text-slate-500 mt-1">Terkunci ke hardware smartphone</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
              Diblokir / Expired
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-rose-600 mt-2">{blockedOrExpiredCount}</h3>
          <p className="text-xs text-slate-500 mt-1">Akses kasir dinonaktifkan</p>
        </div>
      </div>

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-[#0A3981] tracking-tight">
              Manajemen Lisensi & Pembeli Shopee
            </h2>
            <span className="text-xs font-bold bg-[#E8F1FD] text-[#0A3981] px-2.5 py-0.5 rounded-full">
              Vendor Super Admin
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pantau status pembeli, salin pesan chat Shopee, kunci/blokir jika retur, atau reset lisensi jika pembeli ganti HP.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={fetchLicenses}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={onNavigateNewOrder}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0A3981] hover:bg-[#1565C0] text-white rounded-xl text-xs font-bold transition shadow-brand-sm"
          >
            <Plus className="w-4 h-4" />
            <span>+ Input Pesanan Shopee Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-brand-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari No Pesanan Shopee, Nama Pembeli, Kode, atau HP..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0A3981] focus:border-transparent text-slate-800 placeholder-slate-400"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto w-full md:w-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 rounded-lg transition ${
              statusFilter === 'all'
                ? 'bg-white text-[#0A3981] shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua ({totalCount})
          </button>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1 rounded-lg transition ${
              statusFilter === 'active'
                ? 'bg-white text-emerald-700 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Aktif ({activeCount})
          </button>
          <button
            onClick={() => setStatusFilter('bound')}
            className={`px-3 py-1 rounded-lg transition ${
              statusFilter === 'bound'
                ? 'bg-white text-blue-700 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Terikat HP ({boundCount})
          </button>
          <button
            onClick={() => setStatusFilter('unbound')}
            className={`px-3 py-1 rounded-lg transition ${
              statusFilter === 'unbound'
                ? 'bg-white text-amber-700 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Belum Aktivasi
          </button>
          <button
            onClick={() => setStatusFilter('blocked')}
            className={`px-3 py-1 rounded-lg transition ${
              statusFilter === 'blocked'
                ? 'bg-white text-rose-700 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Diblokir
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-brand-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-6">Pembeli & Pesanan Shopee</th>
                <th className="py-3.5 px-4">Kode Lisensi & Akun</th>
                <th className="py-3.5 px-4">Paket & Masa Aktif</th>
                <th className="py-3.5 px-4">Hardware HP Smartphone</th>
                <th className="py-3.5 px-4 text-center">Status Akses</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0A3981]" />
                    <p className="text-xs font-medium">Memuat data pembeli Shopee...</p>
                  </td>
                </tr>
              ) : filteredLicenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600">Tidak ada data pembeli</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Klik tombol "Input Pesanan Shopee Baru" untuk membuat lisensi pembeli pertama Anda.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredLicenses.map((lic) => {
                  const isExpired = lic.expires_at && new Date() > new Date(lic.expires_at);
                  const isActive = Boolean(lic.is_active) && !isExpired;
                  const isBound = Boolean(lic.device_id);
                  const isPasswordVisible = Boolean(showPasswordMap[lic.id]);

                  // Expiry calculations
                  let expiryLabel = 'Selamanya (Lifetime)';
                  let expiryBadgeClass = 'bg-purple-50 text-purple-800 border-purple-200';
                  if (lic.expires_at) {
                    const daysLeft = Math.ceil((new Date(lic.expires_at) - new Date()) / (1000 * 60 * 60 * 24));
                    if (daysLeft < 0) {
                      expiryLabel = `Expired (${Math.abs(daysLeft)} hari lalu)`;
                      expiryBadgeClass = 'bg-rose-50 text-rose-800 border-rose-200';
                    } else {
                      expiryLabel = `Sisa ${daysLeft} hari (${new Date(lic.expires_at).toLocaleDateString('id-ID')})`;
                      expiryBadgeClass = daysLeft <= 7 ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-800 border-emerald-200';
                    }
                  }

                  return (
                    <tr key={lic.id} className="hover:bg-slate-50/60 transition">
                      {/* Pembeli & Shopee Order */}
                      <td className="py-4 px-6">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">
                              {lic.buyer_name || 'Pembeli Shopee'}
                            </span>
                            {lic.store_name && (
                              <span className="text-[10px] bg-blue-50 text-[#0A3981] px-1.5 py-0.2 rounded font-semibold border border-blue-100">
                                {lic.store_name}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                            <span className="font-mono bg-orange-50 text-orange-700 px-1.5 py-0.2 rounded font-semibold border border-orange-200">
                              Shopee: {lic.shopee_order_id || '-'}
                            </span>
                            {lic.buyer_phone && (
                              <a
                                href={`https://wa.me/${lic.buyer_phone.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1 hover:underline"
                                title="Chat WhatsApp Pembeli"
                              >
                                <Phone className="w-3 h-3" />
                                <span>{lic.buyer_phone}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* License Key & Account */}
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-xs bg-slate-100 text-[#0A3981] px-2 py-0.5 rounded border border-slate-200 select-all">
                              {lic.license_key}
                            </span>
                            <button
                              onClick={() => handleCopyKey(lic.license_key, lic.id)}
                              className="p-1 text-slate-400 hover:text-[#0A3981] hover:bg-[#E8F1FD] rounded transition"
                              title="Salin Kunci Lisensi"
                            >
                              {copiedId === lic.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="text-[11px] text-slate-500">
                            <span className="text-slate-400">Akun: </span>
                            <span className="font-mono text-slate-700">{lic.buyer_email || '-'}</span>
                          </div>

                          <div className="flex items-center gap-1 text-[11px] text-slate-500">
                            <span className="text-slate-400">Pass: </span>
                            <span className="font-mono text-slate-700 font-semibold">
                              {lic.buyer_initial_password
                                ? isPasswordVisible
                                  ? lic.buyer_initial_password
                                  : '••••••••'
                                : '(Belum tersimpan)'}
                            </span>
                            {lic.buyer_initial_password ? (
                              <button
                                onClick={() => togglePasswordVisibility(lic.id)}
                                className="text-slate-400 hover:text-[#0A3981] p-0.5"
                                title={isPasswordVisible ? 'Sembunyikan Password' : 'Lihat Password'}
                              >
                                {isPasswordVisible ? (
                                  <EyeOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                              </button>
                            ) : (
                              <button
                                onClick={() => handleOpenEditModal(lic)}
                                className="text-[10px] font-bold text-[#0A3981] hover:underline ml-1"
                                title="Atur / Lihat Password di Modal Edit"
                              >
                                Atur
                              </button>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Paket & Masa Aktif */}
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <span className="inline-block text-[11px] font-bold text-[#0A3981] bg-[#E8F1FD] px-2 py-0.5 rounded">
                            {lic.plan_type === 'starter_monthly'
                              ? 'Bulanan (30 Hari)'
                              : lic.plan_type === 'pro_yearly'
                              ? 'Tahunan (1 Tahun)'
                              : 'Lifetime Sekali Beli'}
                          </span>
                          <div>
                            <span
                              className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded border ${expiryBadgeClass}`}
                            >
                              {expiryLabel}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Hardware Smartphone */}
                      <td className="py-4 px-4">
                        {isBound ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-slate-800 font-semibold">
                              <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                              <span className="truncate max-w-[140px]">
                                {lic.device_name || lic.device_model || 'Android HP'}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] text-slate-500 block truncate max-w-[140px]">
                              UUID: {lic.device_id}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-emerald-600 font-bold">
                                Teraktivasi
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLicense(lic);
                                  setIsUnbindModalOpen(true);
                                }}
                                className="text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded transition"
                              >
                                Lepas HP
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            Belum Buka APK
                          </span>
                        )}
                      </td>

                      {/* Status Switcher (Aktif / Blokir) */}
                      <td className="py-4 px-4 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(lic)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              lic.is_active ? 'bg-[#16A34A]' : 'bg-rose-500'
                            }`}
                            title={
                              lic.is_active
                                ? 'Klik untuk BLOKIR pembeli (misal retur Shopee)'
                                : 'Klik untuk BUKA BLOKIR pembeli'
                            }
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                                lic.is_active ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <span
                            className={`text-[10px] font-bold ${
                              lic.is_active ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {lic.is_active ? 'Diizinkan' : 'DIBLOKIR'}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Chat Shopee */}
                          <button
                            onClick={() => handleOpenChatMessage(lic)}
                            className="px-2.5 py-1.5 bg-[#E8F1FD] hover:bg-[#0A3981] text-[#0A3981] hover:text-white rounded-lg transition font-bold text-xs flex items-center gap-1 shadow-sm"
                            title="Salin Pesan Format Chat Shopee"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>Kirim Chat</span>
                          </button>

                          {/* Edit Pembeli & Perangkat */}
                          <button
                            onClick={() => handleOpenEditModal(lic)}
                            className="px-2 py-1.5 text-slate-600 hover:text-[#0A3981] hover:bg-slate-100 rounded-lg transition font-bold text-xs flex items-center gap-1"
                            title="Edit Data Pembeli / Perangkat Tertaut"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          {/* Pindah HP / Unbind */}
                          {isBound && (
                            <button
                              onClick={() => {
                                setSelectedLicense(lic);
                                setIsUnbindModalOpen(true);
                              }}
                              className="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg transition font-bold text-xs flex items-center gap-1"
                              title="Reset / Lepas HP agar pembeli bisa aktivasi ulang di HP lain"
                            >
                              <Unlink className="w-3.5 h-3.5" />
                              <span>Reset HP</span>
                            </button>
                          )}

                          {/* Perpanjang Masa Aktif */}
                          <button
                            onClick={() => {
                              setSelectedLicense(lic);
                              setIsExtendModalOpen(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                            title="Perpanjang Masa Aktif"
                          >
                            <Clock className="w-4 h-4" />
                          </button>

                          {/* Hapus */}
                          <button
                            onClick={() => {
                              setSelectedLicense(lic);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Hapus Lisensi"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Salin Pesan Format Chat Shopee */}
      <Modal
        isOpen={isChatModalOpen}
        onClose={() => setIsChatModalOpen(false)}
        title="Format Pesan Chat Shopee Pembeli"
        subtitle={`Kirimkan teks ini ke ruang obrolan Shopee untuk ${selectedLicense?.buyer_name || selectedLicense?.store_name || 'Pembeli'}`}
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
            <ShoppingBag className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <p>
              Salin seluruh teks di bawah ini dan tempelkan (*paste*) langsung pada chat pembeli di Shopee atau WhatsApp pembeli.
            </p>
          </div>

          <textarea
            rows="14"
            readOnly
            value={chatMessageText}
            className="w-full p-4 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:outline-none text-slate-800 leading-relaxed select-all"
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsChatModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleCopyChatText}
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition shadow-brand-sm"
            >
              {copiedTemplateId ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedTemplateId ? 'Tersalin ke Clipboard!' : 'Salin Pesan Chat Shopee'}</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Edit Pembeli, Password, Perangkat & Template Pesan */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Pembeli, Password & Perangkat Tertaut"
        subtitle={`Kode Lisensi: ${selectedLicense?.license_key}`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pembeli</label>
              <input
                type="text"
                value={editForm.buyer_name}
                onChange={(e) => setEditForm({ ...editForm, buyer_name: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
                placeholder="Nama pembeli"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">No. HP / WhatsApp</label>
              <input
                type="text"
                value={editForm.buyer_phone}
                onChange={(e) => setEditForm({ ...editForm, buyer_phone: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
                placeholder="08xxxxxxxxxx"
              />
            </div>
          </div>

          {/* Kredensial Akun & Fitur Lihat/Reset Password */}
          <div className="p-3.5 bg-[#E8F1FD]/60 border border-blue-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0A3981] flex items-center gap-1.5">
                <Key className="w-4 h-4" />
                Akun Login & Password Kasir
              </span>
              <span className="text-[11px] font-mono font-semibold text-slate-600">
                {selectedLicense?.buyer_email || '-'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Password Saat Ini
                </label>
                <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-2">
                  <span className="flex-1 text-xs font-mono font-bold text-slate-800 truncate">
                    {selectedLicense?.buyer_initial_password
                      ? showEditCurrentPassword
                        ? selectedLicense.buyer_initial_password
                        : '••••••••'
                      : 'Belum tersimpan (isi di kanan)'}
                  </span>
                  {selectedLicense?.buyer_initial_password && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowEditCurrentPassword(!showEditCurrentPassword)}
                        className="text-slate-400 hover:text-[#0A3981] p-0.5"
                        title={showEditCurrentPassword ? 'Sembunyikan' : 'Lihat Password'}
                      >
                        {showEditCurrentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyEditPassword(selectedLicense.buyer_initial_password)}
                        className="text-slate-400 hover:text-[#0A3981] p-0.5"
                        title="Salin Password"
                      >
                        {copiedEditPass ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Set / Reset Password Baru (Opsional)
                </label>
                <div className="relative">
                  <input
                    type={showEditNewPassword ? 'text' : 'password'}
                    value={editForm.new_password}
                    onChange={(e) => setEditForm({ ...editForm, new_password: e.target.value })}
                    className="w-full pl-3 pr-9 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] bg-white"
                    placeholder="Isi untuk ubah / simpan password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditNewPassword(!showEditNewPassword)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showEditNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0A3981] flex items-center gap-1.5">
                <Smartphone className="w-4 h-4" />
                Pengaturan Perangkat Tertaut (Hardware Lock)
              </span>
              {editForm.device_id && (
                <button
                  type="button"
                  onClick={() =>
                    setEditForm({
                      ...editForm,
                      device_id: '',
                      device_name: '',
                      device_model: '',
                    })
                  }
                  className="text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-lg transition"
                >
                  Kosongkan / Lepas HP
                </button>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Hardware Device ID (Kosongkan agar HP baru bisa aktivasi)
              </label>
              <input
                type="text"
                value={editForm.device_id}
                onChange={(e) => setEditForm({ ...editForm, device_id: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] bg-white"
                placeholder="Belum terikat perangkat (kosong)"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Nama Terminal / Kasir</label>
                <input
                  type="text"
                  value={editForm.device_name}
                  onChange={(e) => setEditForm({ ...editForm, device_name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] bg-white"
                  placeholder="Contoh: Kasir HP Utama"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Model Perangkat</label>
                <input
                  type="text"
                  value={editForm.device_model}
                  onChange={(e) => setEditForm({ ...editForm, device_model: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] bg-white"
                  placeholder="Contoh: Android HP"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Catatan</label>
            <input
              type="text"
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              placeholder="Catatan tambahan..."
            />
          </div>

          {/* Salin Ulang Template Pesan Chat Shopee */}
          <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-amber-700" />
                Salin Ulang Template Pesan Chat Shopee
              </span>
              <button
                type="button"
                onClick={handleCopyEditTemplate}
                className="flex items-center gap-1.5 px-3 py-1 bg-[#0A3981] hover:bg-[#1565C0] text-white text-[11px] font-bold rounded-lg transition"
              >
                {copiedEditTemplate ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedEditTemplate ? 'Tersalin!' : 'Salin Template Pesan'}</span>
              </button>
            </div>
            <textarea
              rows="6"
              readOnly
              value={buildShopeeChatTemplate(selectedLicense, editForm)}
              className="w-full p-3 text-[11px] font-mono bg-white border border-amber-200 rounded-xl focus:outline-none text-slate-700 leading-relaxed select-all"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Perpanjang Masa Aktif */}
      <Modal
        isOpen={isExtendModalOpen}
        onClose={() => setIsExtendModalOpen(false)}
        title="Perpanjang Masa Aktif Lisensi"
        subtitle={`Pembeli: ${selectedLicense?.buyer_name || selectedLicense?.store_name || 'Pembeli'} • Kunci: ${selectedLicense?.license_key}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleExtend} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Pilih Paket Perpanjangan
            </label>
            <select
              value={extendPlan}
              onChange={(e) => setExtendPlan(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
            >
              <option value="enterprise_lifetime">🌟 Upgrade ke Lifetime (Selamanya Tanpa Batas)</option>
              <option value="pro_yearly">📅 Perpanjang 1 Tahun (365 Hari)</option>
              <option value="starter_monthly">⏱️ Perpanjang 1 Bulan (30 Hari)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsExtendModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Perpanjang Sekarang'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Unbind HP */}
      <Modal
        isOpen={isUnbindModalOpen}
        onClose={() => setIsUnbindModalOpen(false)}
        title="Reset Keterikatan HP (Pindah Perangkat)"
        subtitle={`Pembeli: ${selectedLicense?.buyer_name || selectedLicense?.store_name || 'Pembeli'}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs flex items-start gap-2">
            <Smartphone className="w-5 h-5 text-[#0A3981] flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Konfirmasi Reset HP Pembeli</p>
              <p className="mt-0.5 text-slate-700">
                Apakah Anda ingin melepaskan keterikatan HP <strong>[{selectedLicense?.device_model || selectedLicense?.device_id}]</strong>?
                Setelah dilepas, pembeli dapat memasukkan kode lisensi yang sama di smartphone Android barunya.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsUnbindModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleUnbind}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : 'Ya, Lepaskan HP'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Hapus Lisensi */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Lisensi Pembeli"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 text-xs flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Peringatan Hapus Data</p>
              <p className="mt-0.5 text-rose-800">
                Apakah Anda yakin ingin menghapus lisensi <strong>{selectedLicense?.license_key}</strong> milik <strong>{selectedLicense?.buyer_name || selectedLicense?.store_name || 'Pembeli'}</strong>?
                Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleDelete}
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'Menghapus...' : 'Ya, Hapus'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
