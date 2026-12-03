# 🏪 Portal Vendor Kasir POS (Shopee Super Admin)

Portal Web khusus untuk **Pemilik / Penjual Software POS Kasir di Shopee**. Aplikasi ini berfungsi untuk:
1. Menginput pesanan pembeli yang baru saja checkout di Shopee.
2. Menghasilkan (*generate*) **Kode Aktivasi Lisensi** (`POS-2026-XXXX-XXXX`) dan Akun Kasir untuk pembeli secara otomatis.
3. Menghasilkan format pesan chat Shopee yang rapi (berisi link download APK, kode lisensi, akun login, dan panduan instalasi) dengan tombol **1-Klik Salin Pesan**.
4. Mengontrol & memanage lisensi pembeli (memblokir jika pembeli minta retur di Shopee, mereset lisensi jika pembeli ganti HP baru, atau memperpanjang masa aktif sewa).

Antarmuka web menggunakan tema warna identik dengan aplikasi Android **KasirMobile** (`#0A3981` Navy Blue, `#1565C0` Action Blue, `#DCFCE7` Hijau Aktif).

---

## 🔄 Alur Kerja Ekosistem (3 Project)

```
[🛒 Pembeli Beli di Shopee]
           │
           ▼
[💻 KasirWeb (Portal Anda)] 
   Input No Pesanan Shopee & Nama Pembeli 
   -> Klik "Generate Lisensi & Siapkan Pesan"
   -> Klik "Salin Pesan Chat Shopee"
           │
           ▼
[💬 Chat Shopee / WhatsApp]
   Kirimkan pesan dan file APK KasirMobile ke pembeli
           │
           ▼
[📱 KasirMobile (APK di HP Pembeli)]
   Pembeli install APK -> Masukkan Kode Lisensi
   -> Lisensi otomatis terkunci ke UUID Hardware HP pembeli (Anti-Pembajakan)
   -> Pembeli login dan langsung menggunakan kasir
           │
           ▼
[⚙️ kasirmobilebackend]
   Memvalidasi status lisensi, masa aktif, dan keterikatan hardware HP secara realtime
```

---

## 🌟 Fitur Utama `KasirWeb`

### 1. Input Pesanan Shopee Baru (`/new-order`)
- Input No. Pesanan Shopee (misal: `241126XYZ9988`).
- Input Nama Pembeli di Shopee & No. WhatsApp (opsional).
- Pilihan Paket:
  - 🌟 **Paket Lifetime (Sekali Beli Selamanya)** - Paling laris di Shopee.
  - 📅 **Paket 1 Tahun (365 Hari)**.
  - ⏱️ **Paket 1 Bulan (30 Hari)**.
- Input Link Download APK (Google Drive / Direct link).
- Popup otomatis menampilkan:
  - Kode Lisensi unik
  - Akun Login & Password yang dibuat otomatis
  - **Tombol "📋 Salin Pesan Chat Shopee"**

### 2. Manajemen Pembeli & Lisensi Shopee (`/shopee`)
- **Tabel Daftar Seluruh Pembeli Shopee**:
  - Nama Pembeli, No Pesanan Shopee, Link WhatsApp langsung.
  - Kode Lisensi & Akun Login (dengan toggle lihat password awal).
  - Paket & Countdown Masa Aktif (misal: *Sisa 28 hari* atau *Lifetime*).
  - Status Hardware Smartphone pembeli (Model HP & UUID).
- **Interactive Switcher (Aktif / Blokir)**:
  - Jika pembeli komplain/retur di Shopee, Anda cukup menonaktifkan tombol switch. Aplikasi di HP pembeli otomatis langsung terkunci (*Blocked*).
- **Fitur Pindah HP (*Device Unbind*)**:
  - Jika pembeli ganti HP baru, cukup klik tombol **Pindah HP**. Keterikatan HP lama dilepas dan pembeli bisa langsung aktivasi di HP barunya.
- **Perpanjang Masa Aktif (*Extend License*)**:
  - Tambah masa aktif untuk paket bulanan/tahunan atau upgrade ke lifetime.

### 3. Link APK & Template Chat (`/templates`)
- Atur link download file APK Google Drive/Dropbox Anda agar otomatis terisi di setiap pesan chat Shopee.
- Pratinjau pesan chat sebelum dikirim ke pembeli.

### 4. Monitoring Shift Kasir Aktif (`/shifts`)
- Melihat kasir pembeli yang saat ini sedang membuka laci kasir dan omset berjalan.

---

## 🚀 Cara Menjalankan

### 1. Jalankan Backend API
Buka terminal PowerShell:
```powershell
cd D:\kasirmobilebackend
node index.js
```
*API berjalan pada: `http://localhost:3001` (Database: SQLite `database/kasir.db`)*

### 2. Jalankan Portal Web Vendor
Buka terminal PowerShell baru:
```powershell
cd D:\KasirWeb
npm run dev
```
*Aplikasi web berjalan pada: `http://localhost:5173`*

---

## 🔐 Kredensial Login Vendor (Super Admin)

- **Email**: `owner@tokoberkah.com`
- **Password**: `Password123!`
- *(Tersedia tombol satu-klik **"Gunakan Akun Demo Owner"** di layar login).*
