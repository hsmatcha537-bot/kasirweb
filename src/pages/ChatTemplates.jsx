import React, { useState, useEffect } from 'react';
import { MessageSquare, Link, Save, Copy, Check, Eye } from 'lucide-react';

export const ChatTemplates = ({ onShowToast }) => {
  const [apkUrl, setApkUrl] = useState(
    localStorage.getItem('kasir_default_apk_url') ||
      'https://drive.google.com/uc?export=download&id=LINK_APK_KASIR_ANDA'
  );
  const [copied, setCopied] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('kasir_default_apk_url', apkUrl);
    onShowToast('Link APK default berhasil disimpan!', 'success');
  };

  const previewTemplate = `Halo Kak Budi Santoso! 🙏
Terima kasih banyak telah berbelanja Aplikasi Kasir POS di toko kami di Shopee!

Berikut akses & kode aktivasi resmi aplikasi kasir Anda:
==================================
📦 Link Download APK:
${apkUrl}

🔑 KODE AKTIVASI LISENSI:
POS-2026-A89F-B3C1

👤 Email Akun Kasir:
budisantoso@poskasir.id

🔒 Password Login:
Kasir8899!
(PIN Kasir: 123456)

⏱️ Paket: Lifetime (Sekali Beli Selamanya)
==================================

📋 PANDUAN PENGGUNAAN:
1. Download file APK melalui link di atas, lalu install di HP Android Kakak.
2. Buka aplikasi, masukkan KODE AKTIVASI LISENSI di atas saat pertama kali buka.
3. Masuk menggunakan Email dan Password yang tertera.
4. Aplikasi kasir siap digunakan untuk transaksi dan cetak struk Bluetooth!

*Catatan: Lisensi ini terikat khusus pada smartphone Android Kakak. Jika nanti Kakak ganti HP baru, cukup chat kami di Shopee untuk dibantu reset lisensi gratis.*

Jika ada kendala instalasi, silakan langsung balas chat ini ya kak. Kami siap membantu sampai lancar! Terima kasih banyak ⭐⭐⭐⭐⭐`;

  const handleCopyPreview = () => {
    navigator.clipboard.writeText(previewTemplate);
    setCopied(true);
    onShowToast('Template chat berhasil disalin!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-[#0A3981] flex items-center justify-center text-white shadow-brand-sm">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black text-[#0A3981] tracking-tight">
              Pengaturan Link APK & Template Chat Shopee
            </h2>
            <p className="text-xs text-slate-500">
              Atur link download file APK yang akan otomatis disisipkan saat mengirim pesan ke pembeli di Shopee.
            </p>
          </div>
        </div>
      </div>

      {/* APK Configuration Card */}
      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
          <Link className="w-4 h-4 text-[#0A3981]" />
          <span>Link Download APK Kasir</span>
        </h3>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            URL / Link Google Drive APK Android:
          </label>
          <input
            type="text"
            required
            value={apkUrl}
            onChange={(e) => setApkUrl(e.target.value)}
            placeholder="https://drive.google.com/uc?export=download&id=..."
            className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A3981] text-slate-800"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            Pastikan file APK di Google Drive atau server Anda diset ke <strong>"Anyone with the link / Publik"</strong> agar pembeli dapat langsung mendownload.
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-[#0A3981] hover:bg-[#1565C0] text-white font-bold rounded-xl text-xs transition shadow-brand-sm"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Link APK</span>
          </button>
        </div>
      </form>

      {/* Live Preview Card */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-brand-sm space-y-3">
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Eye className="w-4 h-4 text-emerald-600" />
            <span>Pratinjau Pesan Chat Shopee</span>
          </h3>
          <button
            type="button"
            onClick={handleCopyPreview}
            className="flex items-center gap-1.5 text-xs font-bold text-[#0A3981] hover:text-[#1565C0]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Tersalin' : 'Salin Contoh'}</span>
          </button>
        </div>

        <pre className="p-4 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-700 whitespace-pre-wrap leading-relaxed">
          {previewTemplate}
        </pre>
      </div>
    </div>
  );
};
