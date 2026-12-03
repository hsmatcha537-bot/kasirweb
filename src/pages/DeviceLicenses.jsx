import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Modal } from '../components/Modal';
import {
  Smartphone,
  Key,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  RefreshCw,
  Plus,
  Trash2,
  Unlink,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const DeviceLicenses = ({ onShowToast }) => {
  const [licenses, setLicenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState(null);

  // Modals
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Unbind & Delete confirmation modal
  const [selectedLicense, setSelectedLicense] = useState(null);
  const [isUnbindModalOpen, setIsUnbindModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const fetchLicenses = async () => {
    try {
      setLoading(true);
      const res = await api.get('/licenses');
      setLicenses(res?.data || []);
    } catch (err) {
      onShowToast(err.message || 'Gagal mengambil data lisensi perangkat', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLicenses();
  }, []);

  const handleCopyKey = (key) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    onShowToast(`Kunci lisensi "${key}" disalin ke clipboard!`, 'info');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleToggleStatus = async (lic) => {
    const nextStatus = !lic.is_active;
    // Optimistic UI
    setLicenses((prev) =>
      prev.map((l) => (l.id === lic.id ? { ...l, is_active: nextStatus ? 1 : 0 } : l))
    );

    try {
      await api.patch(`/licenses/${lic.id}/status`, { is_active: nextStatus });
      onShowToast(
        `Lisensi "${lic.license_key}" berhasil ${nextStatus ? 'diaktifkan' : 'dinonaktifkan'}.`,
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

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.post('/licenses/generate', { customNote });
      onShowToast('Kunci lisensi baru berhasil dibuat!', 'success');
      setIsGenerateModalOpen(false);
      setCustomNote('');
      fetchLicenses();
    } catch (err) {
      onShowToast(err.message || 'Gagal membuat lisensi baru', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnbind = async () => {
    if (!selectedLicense) return;
    try {
      setSubmitting(true);
      await api.post(`/licenses/${selectedLicense.id}/unbind`);
      onShowToast(
        `Perangkat pada lisensi "${selectedLicense.license_key}" berhasil dilepas. Kunci dapat dipakai di HP baru.`,
        'success'
      );
      setIsUnbindModalOpen(false);
      fetchLicenses();
    } catch (err) {
      onShowToast(err.message || 'Gagal melepaskan perangkat', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedLicense) return;
    try {
      setSubmitting(true);
      await api.delete(`/licenses/${selectedLicense.id}`);
      onShowToast(`Lisensi "${selectedLicense.license_key}" berhasil dihapus.`, 'success');
      setIsDeleteModalOpen(false);
      fetchLicenses();
    } catch (err) {
      onShowToast(err.message || 'Gagal menghapus lisensi', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-[#0A3981] tracking-tight">
              Lisensi & Aktivasi Perangkat Mobile
            </h2>
            <span className="text-xs font-bold bg-[#E8F1FD] text-[#0A3981] px-2.5 py-0.5 rounded-full">
              {licenses.length} Kunci Lisensi
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola kunci lisensi aplikasi KasirMobile, aktivasi hardware UUID smartphone kasir, dan fitur pindah HP (device transfer).
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={fetchLicenses}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsGenerateModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0A3981] hover:bg-[#1565C0] text-white rounded-xl text-xs font-bold transition shadow-brand-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Kunci Lisensi Baru</span>
          </button>
        </div>
      </div>

      {/* Licenses Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-brand-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-6">Kunci Lisensi (License Key)</th>
                <th className="py-3.5 px-4">Nama Perangkat / Catatan</th>
                <th className="py-3.5 px-4">Hardware UUID Terikat</th>
                <th className="py-3.5 px-4">Model HP</th>
                <th className="py-3.5 px-4 text-center">Status Lisensi</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#0A3981]" />
                    <p className="text-xs font-medium">Memuat data lisensi...</p>
                  </td>
                </tr>
              ) : licenses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <Smartphone className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600">Belum ada lisensi terdaftar</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Klik tombol "Generate Kunci Lisensi Baru" untuk menambahkan terminal kasir.
                    </p>
                  </td>
                </tr>
              ) : (
                licenses.map((lic) => {
                  const isActive = Boolean(lic.is_active);
                  const isBound = Boolean(lic.device_id);

                  return (
                    <tr key={lic.id} className="hover:bg-slate-50/60 transition">
                      {/* Key */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs bg-slate-100 text-[#0A3981] px-2.5 py-1 rounded-lg border border-slate-200 select-all">
                            {lic.license_key}
                          </span>
                          <button
                            onClick={() => handleCopyKey(lic.license_key)}
                            title="Salin Kunci Lisensi"
                            className="p-1.5 text-slate-400 hover:text-[#0A3981] hover:bg-[#E8F1FD] rounded-lg transition"
                          >
                            {copiedKey === lic.license_key ? (
                              <Check className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Device Name / Note */}
                      <td className="py-4 px-4 font-semibold text-slate-800">
                        {lic.device_name || (
                          <span className="text-slate-400 italic">Terminal Kasir Baru</span>
                        )}
                      </td>

                      {/* Hardware UUID */}
                      <td className="py-4 px-4">
                        {isBound ? (
                          <div>
                            <span className="font-mono text-[11px] text-slate-700 bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded block truncate max-w-[170px]">
                              {lic.device_id}
                            </span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              {lic.activated_at ? `Aktif: ${new Date(lic.activated_at).toLocaleDateString('id-ID')}` : ''}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            Belum Terikat HP
                          </span>
                        )}
                      </td>

                      {/* Device Model */}
                      <td className="py-4 px-4 text-slate-600">
                        {lic.device_model || (
                          <span className="text-slate-400 italic">-</span>
                        )}
                      </td>

                      {/* Status Toggle Switcher */}
                      <td className="py-4 px-4 text-center">
                        <div className="inline-flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(lic)}
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              isActive ? 'bg-[#16A34A]' : 'bg-slate-300'
                            }`}
                            title="Ubah status aktivasi lisensi"
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                                isActive ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <span
                            className={`text-[10px] font-bold ${
                              isActive ? 'text-emerald-600' : 'text-slate-400'
                            }`}
                          >
                            {isActive ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center gap-1">
                          {isBound && (
                            <button
                              onClick={() => {
                                setSelectedLicense(lic);
                                setIsUnbindModalOpen(true);
                              }}
                              className="px-2.5 py-1 text-slate-600 hover:text-[#0A3981] hover:bg-[#E8F1FD] border border-slate-200 rounded-lg transition flex items-center gap-1 font-semibold text-[11px]"
                              title="Lepaskan keterikatan HP ini agar bisa dipakai di HP kasir baru"
                            >
                              <Unlink className="w-3.5 h-3.5" />
                              <span>Pindah HP</span>
                            </button>
                          )}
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

      {/* Modal: Generate Kunci Lisensi Baru */}
      <Modal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        title="Generate Kunci Lisensi Baru"
        subtitle="Kunci ini akan dimasukkan pada layar Aktivasi di aplikasi KasirMobile"
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nama Perangkat / Label Terminal Kasir (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Kasir Meja Depan / HP Kasir 2"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Digunakan untuk membedakan nama terminal kasir di laporan transaksi.
            </p>
          </div>

          <div className="p-3 bg-[#E8F1FD] border border-blue-200 rounded-xl text-xs text-slate-700">
            <p className="font-bold text-[#0A3981] mb-0.5">ℹ️ Informasi Aktivasi</p>
            <p>
              Setelah dibuat, berikan License Key kepada kasir. Kasir memasukkan kunci tersebut pada layar <strong>Aktivasi Lisensi</strong> di HP Android kasir.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsGenerateModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-[#0A3981] hover:bg-[#1565C0] rounded-xl transition shadow-brand-sm disabled:opacity-50"
            >
              {submitting ? 'Membuat...' : 'Buat Lisensi Sekarang'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Unbind Perangkat (Pindah HP) */}
      <Modal
        isOpen={isUnbindModalOpen}
        onClose={() => setIsUnbindModalOpen(false)}
        title="Lepaskan Keterikatan Perangkat (Pindah HP)"
        subtitle={`Kunci: ${selectedLicense?.license_key}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-2.5 text-blue-900 text-xs">
            <Smartphone className="w-5 h-5 text-[#0A3981] flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Konfirmasi Pindah HP</p>
              <p className="mt-0.5 text-slate-700">
                Apakah Anda ingin melepaskan keterikatan HP <strong>[{selectedLicense?.device_name || selectedLicense?.device_id}]</strong>? Setelah dilepas, kunci lisensi ini dapat diaktivasi pada smartphone Android baru.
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
              {submitting ? 'Memproses...' : 'Ya, Lepas Perangkat'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Hapus Lisensi */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Kunci Lisensi"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-rose-800 text-xs">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Konfirmasi Penghapusan</p>
              <p className="mt-0.5 text-rose-700">
                Apakah Anda yakin ingin menghapus lisensi <strong>{selectedLicense?.license_key}</strong>? Perangkat yang menggunakan lisensi ini tidak akan dapat login lagi.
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
              {submitting ? 'Menghapus...' : 'Ya, Hapus Lisensi'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
