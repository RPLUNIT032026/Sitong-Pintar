# Sitong Pintar – Digital Twin Monitoring Tong Sampah
Kampus Sains dan Teknologi, Universitas Langsa. Dibuat mengikuti 7 diagram UML (lihat `docs/uml/`).

## Struktur (mengikuti Component Diagram)
```
index.html, css/style.css          Dashboard Web (Antarmuka Pengguna)
js/app.js, js/iso.js               tampilan admin & petugas, animasi isometrik
api/index.php                      router: Dashboard -> modul server
api/core.php, api/config.php       koneksi Database & pengaturan
api/modules/autentikasi.php        Modul Autentikasi        (login)
api/modules/pengelolaan_tong.php   Modul Pengelolaan Tong   (kelola tong, atur ambang)
api/modules/digital_twin.php       Modul Digital Twin       (tampilan Digital Twin, perbaruiDigitalTwin)
api/modules/monitoring.php         Modul Monitoring         (data sensor, persentase, status, riwayat)
api/modules/notifikasi.php         Modul Notifikasi         (kirimNotifikasi, kosongkanTong, konfirmasiPengosongan)
database.sql                       Penyimpanan Data: data tong, status, riwayat
node-tong/sitong_node.ino          Perangkat IoT: ESP32 + sensor jarak (Deployment: Node Tong Sampah)
```

## Cara menjalankan (XAMPP)
1. Start **Apache** dan **MySQL** di XAMPP.
2. Salin folder ini ke `C:\xampp\htdocs\sitong-pintar`.
3. phpMyAdmin (`http://localhost/phpmyadmin`) → **Import** → `database.sql` → Go.
4. Buka `http://localhost/sitong-pintar/` (jangan klik ganda index.html).

Akun demo: `admin / admin123` dan `petugas / petugas123`.

## Kesesuaian dengan UML
| Diagram | Penerapan di program |
|---|---|
| Component | 5 modul server terpisah (lihat struktur). Monitoring mengirim status ke Digital Twin dan memicu Notifikasi saat tong penuh; sensor mengirim jarak ke Monitoring; semua data ke Database. |
| Deployment | Node tong (ESP32 + sensor jarak) via Wi-Fi ke server PHP; MySQL menyimpan data tong, status, riwayat; browser petugas (dashboard monitoring) dan browser admin (+ pengaturan ambang batas). |
| Use case | Admin: login, dashboard, pantau, status, notifikasi, riwayat, atur ambang batas, kelola data tong. Petugas: login, dashboard, pantau, status, notifikasi. Sensor: kirim data. |
| State | Normal → Hampir Penuh → Penuh (kirimNotifikasi) → Menunggu Pengosongan (kosongkanTong) → Normal (konfirmasiPengosongan). Setiap perubahan memanggil perbaruiDigitalTwin(). hapusTong() hanya bisa saat Normal. |
| Sequence & Activity | login → validasiLogin → dashboard; sensor kirim jarak → hitungPersentase → tentukanStatusTong → simpanDataMonitoring → hasil tampil di dashboard; tong penuh → notifikasi ke petugas → periksa & kosongkan → konfirmasi. |
| Context | Admin (ambang & data tong ↔ info status), Petugas (permintaan info ↔ info monitoring), Sensor (data jarak ↔ konfirmasi data). |

Persentase isi = (tinggi tong − jarak sensor) ÷ tinggi tong × 100.

## Sensor asli (ESP32 + ultrasonik)
Matikan centang "Simulasi sensor" di dashboard admin, lalu kirim jarak (cm):
```
POST /sitong-pintar/api/index.php?a=sensor
X-API-KEY: ganti-kunci-sensor-ini
{"bin_id":1,"jarak":35,"gas":30,"suhu":29,"baterai":90}
```
Kode ESP32 siap pakai: `node-tong/sitong_node.ino`.
Balasan: `{"konfirmasi":"data diterima","level":65,"status":"hampir_penuh"}`.

## Sebelum dipakai sungguhan
Ganti password demo dan `SENSOR_KEY`, pakai HTTPS, buat user MySQL khusus (bukan root).
