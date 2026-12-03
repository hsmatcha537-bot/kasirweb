// src/constants/theme.js
// Disamakan 100% dengan mobile KasirMobile/src/constants/colors.js & theme.js

export const COLORS = {
  // Primary Navy Blue theme
  primary: '#0A3981',        // Dark Navy Header & Brand
  primaryLight: '#1565C0',   // Action Blue / Active tab
  primaryDark: '#07265B',    // Deep Header
  primarySoft: '#E8F1FD',    // Soft blue background for tags
  accent: '#1976D2',

  // Grayscale & Neutral
  background: '#F5F7FA',     // Clean background
  card: '#FFFFFF',           // Crisp white card
  textPrimary: '#1E293B',    // Dark charcoal for headings
  textSecondary: '#64748B',  // Slate gray for subtitles
  textMuted: '#94A3B8',      // Light gray for borders/dividers
  border: '#E2E8F0',         // Subtle card border
  borderDark: '#CBD5E1',

  // Status Colors
  success: '#16A34A',        // Green
  successSoft: '#DCFCE7',
  warning: '#F59E0B',        // Orange / Amber
  warningSoft: '#FEF3C7',
  danger: '#EF4444',         // Red
  dangerSoft: '#FEE2E2',

  // UI Interactive
  badge: '#DC2626',
  activePill: '#0A3981',
  inactivePill: '#FFFFFF',
};

export const AVAILABLE_PERMISSIONS = [
  { id: 'can_discount', label: 'Beri Diskon Manual', desc: 'Boleh memberikan potongan harga manual pada transaksi' },
  { id: 'can_refund', label: 'Refund / Retur Transaksi', desc: 'Boleh membatalkan dan mengembalikan dana transaksi' },
  { id: 'can_open_drawer', label: 'Buka Laci Kas (Cash Drawer)', desc: 'Boleh membuka laci tanpa melakukan transaksi' },
  { id: 'can_view_reports', label: 'Akses Laporan Penjualan', desc: 'Boleh melihat rekapan omset dan profit harian' },
  { id: 'can_manage_stock', label: 'Kelola Stok & Produk', desc: 'Boleh merubah data harga dan stok barang' },
  { id: 'can_expense', label: 'Catat Pengeluaran Kas', desc: 'Boleh mencatat pengeluaran uang dari laci kasir' },
];
