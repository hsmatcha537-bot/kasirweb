import React, { useState } from 'react';
import api from '../services/api';
import { Modal } from '../components/Modal';
import {
  ShoppingBag,
  Sparkles,
  Copy,
  Check,
  Send,
  ArrowRight,
  ShieldCheck,
  Store,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';

export const NewShopeeOrder = ({ onShowToast, onOrderCreated }) => {
  const [formData, setFormData] = useState({
    shopeeOrderId: '',
    buyerName: '',
    buyerPhone: '',
    buyerEmail: '',
    buyerPassword: '',
    storeName: '',
    businessMode: 'retail_grosir',
    planType: 'enterprise_lifetime',
    apkDownloadUrl:
      localStorage.getItem('kasir_default_apk_url') ||
      'https://drive.google.com/uc?export=download&id=LINK_APK_KASIR_ANDA',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.buyerName.trim() || !formData.shopeeOrderId.trim()) {
      onShowToast('Nama Pembeli dan No. Pesanan Shopee wajib diisi.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/licenses/shopee-order', formData);
      if (res?.data) {
        setResultData(res.data);
        setResultModalOpen(true);
        onShowToast('Lisensi pembeli berhasil dibuat!', 'success');
      }
    } catch (err) {
      onShowToast(err.message || 'Gagal membuat lisensi pembeli.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyChat = () => {
    if (!resultData?.chatTemplate) return;
    navigator.clipboard.writeText(resultData.chatTemplate);
    setCopiedTemplate(true);
    onShowToast('Format chat Shopee berhasil disalin ke clipboard!', 'success');
    setTimeout(() => setCopiedTemplate(false), 2500);
  };

  const handleResetForm = () => {
    setFormData({
      shopeeOrderId: '',
      buyerName: '',
      buyerPhone: '',
      buyerEmail: '',
      buyerPassword: '',
      storeName: '',
      businessMode: 'retail_grosir',
      planType: 'enterprise_lifetime',
      apkDownloadUrl:
        localStorage.getItem('kasir_default_apk_url') ||
        'https://drive.google.com/uc?export=download&id=LINK_APK_KASIR_ANDA',
      notes: '',
    });
    setResultModalOpen(false);
    setResultData(null);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#0A3981] flex items-center justify-center text-white shadow-brand-sm">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black text-[#0A3981] tracking-tight">
              Input Pesanan Shopee & Generate Lisensi
            </h2>
            <p className="text-xs text-slate-500">
              Formulir pembuatan kode aktivasi dan akun kasir otomatis untuk pembeli yang baru saja checkout di Shopee.
            </p>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E2E8F0] shadow-brand-sm space-y-6">
        {/* Info Pesanan Shopee */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-2">
            1. Data Pesanan & Pembeli Shopee
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                No. Pesanan Shopee <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 241126XYZ9988A"
                value={formData.shopeeOrderId}
                onChange={(e) => setFormData({ ...formData, shopeeOrderId: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs font-mono font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Pembeli di Shopee <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                value={formData.buyerName}
                onChange={(e) => setFormData({ ...formData, buyerName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800 font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                No. HP / WhatsApp Pembeli (Opsional)
              </label>
              <input
                type="text"
                placeholder="Contoh: 081234567890"
                value={formData.buyerPhone}
                onChange={(e) => setFormData({ ...formData, buyerPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nama Usaha / Toko Pembeli
              </label>
              <input
                type="text"
                placeholder="Kosongkan jika ingin otomatis Toko [Nama Pembeli]"
                value={formData.storeName}
                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Login Kasir (Opsional)
              </label>
              <input
                type="email"
                placeholder="Kosongkan untuk generate otomatis"
                value={formData.buyerEmail}
                onChange={(e) => setFormData({ ...formData, buyerEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password Login Awal (Opsional)
              </label>
              <input
                type="text"
                placeholder="Kosongkan untuk acak otomatis (misal: Kasir2026!)"
                value={formData.buyerPassword}
                onChange={(e) => setFormData({ ...formData, buyerPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800"
              />
            </div>
          </div>
        </div>

        {/* Paket Lisensi */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-2">
            2. Pilihan Paket Lisensi Software
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Lifetime */}
            <label
              className={`p-4 rounded-xl border-2 cursor-pointer transition flex flex-col justify-between ${
                formData.planType === 'enterprise_lifetime'
                  ? 'border-[#0A3981] bg-[#E8F1FD]/60 ring-1 ring-[#0A3981]'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <input
                  type="radio"
                  name="planType"
                  value="enterprise_lifetime"
                  checked={formData.planType === 'enterprise_lifetime'}
                  onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                  className="text-[#0A3981] focus:ring-[#0A3981]"
                />
                <span className="text-[10px] font-bold bg-[#DCFCE7] text-emerald-800 px-2 py-0.5 rounded-full">
                  Paling Laris
                </span>
              </div>
              <div>
                <p className="font-extrabold text-sm text-[#0A3981]">Paket Lifetime</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Sekali Beli Selamanya</p>
                <p className="text-[10px] text-slate-400 mt-2">Masa aktif tanpa batas waktu</p>
              </div>
            </label>

            {/* Tahunan */}
            <label
              className={`p-4 rounded-xl border-2 cursor-pointer transition flex flex-col justify-between ${
                formData.planType === 'pro_yearly'
                  ? 'border-[#0A3981] bg-[#E8F1FD]/60 ring-1 ring-[#0A3981]'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <input
                  type="radio"
                  name="planType"
                  value="pro_yearly"
                  checked={formData.planType === 'pro_yearly'}
                  onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                  className="text-[#0A3981] focus:ring-[#0A3981]"
                />
              </div>
              <div>
                <p className="font-extrabold text-sm text-[#0A3981]">Paket 1 Tahun</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Sewa 365 Hari</p>
                <p className="text-[10px] text-slate-400 mt-2">Otomatis expired setelah 1 tahun</p>
              </div>
            </label>

            {/* Bulanan */}
            <label
              className={`p-4 rounded-xl border-2 cursor-pointer transition flex flex-col justify-between ${
                formData.planType === 'starter_monthly'
                  ? 'border-[#0A3981] bg-[#E8F1FD]/60 ring-1 ring-[#0A3981]'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <input
                  type="radio"
                  name="planType"
                  value="starter_monthly"
                  checked={formData.planType === 'starter_monthly'}
                  onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
                  className="text-[#0A3981] focus:ring-[#0A3981]"
                />
              </div>
              <div>
                <p className="font-extrabold text-sm text-[#0A3981]">Paket 1 Bulan</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Sewa 30 Hari</p>
                <p className="text-[10px] text-slate-400 mt-2">Otomatis expired setelah 30 hari</p>
              </div>
            </label>
          </div>
        </div>

        {/* Link Download APK & Catatan */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b pb-2">
            3. Link APK & Pengiriman
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Link Download APK Kasir (Google Drive / Direct Link)
            </label>
            <input
              type="text"
              value={formData.apkDownloadUrl}
              onChange={(e) => setFormData({ ...formData, apkDownloadUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Link ini akan otomatis disisipkan ke dalam pesan chat Shopee yang dikirim ke pembeli.
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 bg-[#0A3981] hover:bg-[#1565C0] text-white font-extrabold rounded-xl shadow-brand-md transition duration-150 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate Lisensi & Siapkan Pesan Shopee</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Modal Popup Hasil Generate */}
      <Modal
        isOpen={resultModalOpen}
        onClose={() => setResultModalOpen(false)}
        title="🎉 Lisensi Pembeli Berhasil Dibuat!"
        subtitle={`No. Pesanan Shopee: ${resultData?.license?.shopee_order_id || formData.shopeeOrderId}`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-5">
          {/* Highlight Credentials Box */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#E8F1FD] border border-blue-200">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase">KODE LISENSI</p>
              <p className="text-sm font-mono font-black text-[#0A3981] mt-0.5 select-all">
                {resultData?.license?.license_key}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase">EMAIL LOGIN</p>
              <p className="text-xs font-mono font-bold text-slate-800 mt-0.5 truncate select-all">
                {resultData?.user?.email}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase">PASSWORD LOGIN</p>
              <p className="text-xs font-mono font-bold text-slate-800 mt-0.5 select-all">
                {resultData?.user?.initialPassword}
              </p>
            </div>
          </div>

          {/* Shopee Chat Template Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">
                Pesan Chat Siap Kirim ke Shopee:
              </label>
              <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                Tinggal Salin & Paste ke Shopee
              </span>
            </div>
            <textarea
              rows="12"
              readOnly
              value={resultData?.chatTemplate || ''}
              className="w-full p-4 text-xs font-mono bg-slate-50 border border-slate-300 rounded-xl focus:outline-none text-slate-800 leading-relaxed select-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-between gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={handleResetForm}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              + Input Pesanan Lain
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setResultModalOpen(false);
                  onOrderCreated();
                }}
                className="px-4 py-2.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                Lihat Daftar Pembeli
              </button>
              <button
                type="button"
                onClick={handleCopyChat}
                className="flex items-center gap-2 px-6 py-2.5 text-xs font-extrabold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition shadow-brand-md"
              >
                {copiedTemplate ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedTemplate ? 'Tersalin ke Clipboard!' : 'Salin Pesan Chat Shopee'}</span>
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
