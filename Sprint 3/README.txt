# SI TONG PINTAR – Web App (dengan Digital Twin)

Aplikasi web Digital Twin Monitoring Tong Sampah Otomatis.

## Menjalankan aplikasi
1. Ekstrak file ZIP.
2. Buka folder `si_tong_pintar_web`.
3. Klik dua kali `index.html`, atau jalankan dengan ekstensi Live Server di Visual Studio Code.

## Login demo
- Username: `admin`
- Password: `admin123`

## Fitur Utama & Digital Twin
- **Dashboard Ringkasan Tong**: Total tong, Normal, Hampir Penuh, dan Penuh.
- **Digital Twin Interaktif**:
  - Visualisasi tingkat kepenuhan, lokasi, dan estimasi waktu penuh (`Penuh ~X jam`).
  - **Twin Inspector**: Klik salah satu kartu tong untuk melihat telemetri detail, laju pengisian (`%/jam`), serta melakukan simulasi langsung (`+10% Sampah`, `+25% Sampah`, atau `Kosongkan (0%)`).
  - **Simulasi Otomatis**: Tombol di kanan atas panel Digital Twin untuk mensimulasikan pertambahan sampah secara real-time tiap 4 detik.
- **Monitoring Kapasitas & Status**: Filter status dan progress bar per tong.
- **Notifikasi & Riwayat**: Peringatan otomatis dan grafik riwayat monitoring.
- **Kelola Data Tong & Ambang Batas**: Tambah/edit tong termasuk pengaturan laju pengisian (`%/jam`) dan batas persentase peringatan.
