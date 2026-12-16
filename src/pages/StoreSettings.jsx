import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Store, Phone, MapPin, Receipt, Percent, Save, RefreshCw } from 'lucide-react';

export const StoreSettings = ({ onShowToast }) => {
  const { store, updateStoreState } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    businessMode: 'retail',
    receiptHeader: '',
    receiptFooter: '',
    taxPercentage: 0,
    serviceChargePercentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/stores/settings');
      if (res?.data) {
        setFormData({
          name: res.data.name || '',
          phone: res.data.phone || '',
          address: res.data.address || '',
          businessMode: res.data.business_mode || 'retail',
          receiptHeader: res.data.receipt_header || '',
          receiptFooter: res.data.receipt_footer || '',
          taxPercentage: res.data.tax_percentage || 0,
          serviceChargePercentage: res.data.service_charge_percentage || 0,
        });
      }
    } catch (err) {
      onShowToast(err.message || 'Gagal memuat pengaturan toko', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.put('/stores/settings', formData);
      if (res?.data) {
        updateStoreState(res.data);
      }
      onShowToast('Pengaturan toko berhasil disimpan!', 'success');
    } catch (err) {
      onShowToast(err.message || 'Gagal menyimpan pengaturan toko', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 text-center bg-white rounded-2xl border border-[#E2E8F0]">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#0A3981] mb-2" />
        <p className="text-xs font-semibold text-slate-500">Memuat profil toko...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
        <div className="flex items-center gap-2">
          <Store className="w-5 h-5 text-[#0A3981]" />
          <h2 className="text-xl font-black text-[#0A3981] tracking-tight">
            Pengaturan Profil Toko & Struk POS
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Informasi ini akan muncul pada header aplikasi mobile kasir dan cetakan struk thermal Bluetooth.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identitas Toko */}
        <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 border-b pb-2">Identitas Usaha</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nama Toko / Usaha</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Telepon / WhatsApp</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Alamat Lengkap</label>
            <textarea
              rows="2"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mode Bisnis</label>
              <select
                value={formData.businessMode}
                onChange={(e) => setFormData({ ...formData, businessMode: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              >
                <option value="retail">Retail (Minimarket / Toko)</option>
                <option value="retail_grosir">Retail & Grosir Bertingkat</option>
                <option value="resto_cafe">F&B / Cafe / Resto</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pajak PB1 / PPN (%)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData.taxPercentage}
                onChange={(e) => setFormData({ ...formData, taxPercentage: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Service Charge (%)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData.serviceChargePercentage}
                onChange={(e) => setFormData({ ...formData, serviceChargePercentage: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>
          </div>
        </div>

        {/* Struk Kasir */}
        <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 border-b pb-2">Header & Footer Struk Kasir</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Header Pesan Struk</label>
              <textarea
                rows="3"
                value={formData.receiptHeader}
                onChange={(e) => setFormData({ ...formData, receiptHeader: e.target.value })}
                placeholder="Contoh: SELAMAT DATANG DI TOKO BERKAH\nMurah, Lengkap, Terpercaya"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Footer Pesan Struk</label>
              <textarea
                rows="3"
                value={formData.receiptFooter}
                onChange={(e) => setFormData({ ...formData, receiptFooter: e.target.value })}
                placeholder="Contoh: Terima kasih atas kunjungan Anda!\nBarang yang dibeli tidak dapat ditukar."
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#0A3981] hover:bg-[#1565C0] text-white font-bold rounded-xl text-xs transition shadow-brand-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Menyimpan...' : 'Simpan Pengaturan Toko'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
