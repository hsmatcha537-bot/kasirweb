import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Modal } from '../components/Modal';
import {
  Clock,
  DollarSign,
  Smartphone,
  RefreshCw,
  AlertTriangle,
  User,
  ShoppingBag,
  CheckCircle,
  XCircle,
  Calendar,
  AlertCircle,
} from 'lucide-react';

export const ActiveShifts = ({ onShowToast }) => {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedShift, setSelectedShift] = useState(null);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [closeNotes, setCloseNotes] = useState('Ditutup oleh Admin Web');
  const [submitting, setSubmitting] = useState(false);

  const fetchActiveShifts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/shifts/active-store');
      setShifts(res?.data || []);
    } catch (err) {
      onShowToast(err.message || 'Gagal mengambil data shift aktif', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveShifts();
  }, []);

  const handleOpenCloseModal = (shift) => {
    setSelectedShift(shift);
    setCloseNotes('Ditutup paksa oleh Admin Web POS');
    setIsCloseModalOpen(true);
  };

  const handleForceClose = async () => {
    if (!selectedShift) return;
    try {
      setSubmitting(true);
      await api.post(`/shifts/${selectedShift.id}/force-close`, {
        notes: closeNotes,
      });
      onShowToast(
        `Shift kasir "${selectedShift.user_name || 'Kasir'}" berhasil ditutup dan direkonsiliasi.`,
        'success'
      );
      setIsCloseModalOpen(false);
      fetchActiveShifts();
    } catch (err) {
      onShowToast(err.message || 'Gagal menutup shift', 'error');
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
              Monitoring Sesi & Shift Kasir Aktif
            </h2>
            <span className="text-xs font-bold bg-[#FEF3C7] text-amber-900 px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-amber-300">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
              {shifts.length} Sesi Terbuka
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pantau kasir mana saja yang saat ini sedang membuka laci kasir, modal kas awal, dan omset berjalan secara realtime.
          </p>
        </div>

        <button
          onClick={fetchActiveShifts}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Cards Grid of Active Shifts */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-[#E2E8F0]">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#0A3981] mb-2" />
          <p className="text-xs font-semibold text-slate-500">Memuat status shift kasir...</p>
        </div>
      ) : shifts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Tidak Ada Shift Kasir yang Sedang Aktif</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Semua kasir saat ini telah menutup shift atau belum melakukan buka kasir di aplikasi mobile HP.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shifts.map((shift) => (
            <div
              key={shift.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] shadow-brand-sm hover:shadow-brand-md transition overflow-hidden flex flex-col"
            >
              {/* Card Header */}
              <div className="p-5 bg-gradient-to-r from-[#0A3981] to-[#1565C0] text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold text-sm text-white">
                      {shift.user_name?.charAt(0).toUpperCase() || 'K'}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm leading-tight text-white">{shift.user_name || 'Kasir'}</h4>
                      <p className="text-[11px] text-blue-200">{shift.user_email || 'kasir@toko.com'}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold bg-[#DCFCE7] text-emerald-800 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                    Aktif
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 space-y-3 text-xs">
                {/* Waktu Buka */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> Jam Buka:
                  </span>
                  <span className="font-semibold text-slate-800">
                    {shift.opened_at ? new Date(shift.opened_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-'}
                  </span>
                </div>

                {/* Device ID / HP */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-slate-400" /> Perangkat HP:
                  </span>
                  <span className="font-mono text-[11px] text-slate-700 bg-slate-100 px-2 py-0.5 rounded truncate max-w-[150px]">
                    {shift.device_id || 'Kasir Mobile App'}
                  </span>
                </div>

                {/* Modal Awal */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-500">Modal Kas Awal:</span>
                  <span className="font-mono font-bold text-slate-700">
                    Rp {Number(shift.opening_cash || 0).toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Penjualan Berjalan */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" /> Penjualan Berjalan:
                  </span>
                  <span className="font-mono font-bold text-emerald-600 text-sm">
                    Rp {Number(shift.current_sales || 0).toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Transaksi Selesai */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Jumlah Transaksi:</span>
                  <span className="font-bold text-slate-800 bg-blue-50 text-[#0A3981] px-2 py-0.5 rounded">
                    {shift.tx_count || 0} struk
                  </span>
                </div>
              </div>

              {/* Card Footer / Action */}
              <div className="p-4 bg-slate-50 border-t border-slate-100">
                <button
                  onClick={() => handleOpenCloseModal(shift)}
                  className="w-full py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-bold rounded-xl text-xs transition duration-150 flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Tutup Shift Paksa (Force Close)</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Tutup Shift Paksa */}
      <Modal
        isOpen={isCloseModalOpen}
        onClose={() => setIsCloseModalOpen(false)}
        title="Tutup Shift Kasir Secara Paksa"
        subtitle={`Kasir: ${selectedShift?.user_name || 'Kasir'}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900 text-xs">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Konfirmasi Penutupan Shift</p>
              <p className="mt-0.5 text-amber-800">
                Gunakan fitur ini apabila kasir lupa menutup shift atau aplikasi mobile kasir tidak sengaja tertutup. Sistem akan merekonsiliasi kas berdasarkan total transaksi yang tersimpan.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Catatan Penutupan Shift
            </label>
            <textarea
              rows="3"
              value={closeNotes}
              onChange={(e) => setCloseNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsCloseModalOpen(false)}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleForceClose}
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'Menutup Shift...' : 'Ya, Tutup Shift Sekarang'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
