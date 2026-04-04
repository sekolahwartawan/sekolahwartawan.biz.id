# Sekolah Wartawan Installer Package

Folder ini adalah paket distribusi pengguna yang sudah dipangkas dari file pengembangan.

## Isi Paket

- File frontend runtime: HTML, CSS, `config.js`, `site.config.js`
- File gateway runtime: `_worker.js`, `_headers`, `_redirects`, `wrangler.jsonc`
- File backend deployable: `appscript.js`
- Utilitas pengguna: `setup.js`, `validate-config.js`
- Metadata paket: `manifest.json`, `package.json`, `LICENSE.txt`

## Cara Pakai

1. Buka folder ini.
2. Jalankan `node setup.js` untuk membuat ulang `site.config.js` sesuai domain pengguna.
3. Buat Database Google Sheets dan GAS.
4. Edit `wrangler.jsonc` dan isi `APP_GAS_URL` dengan URL deploy Google Apps Script.
5. Jalankan `node validate-config.js`.
6. Unggah ke GitHub dan Cloudflare Pages dari folder ini.
7. Buka Google Sheets, lalu tempel `appscript.js` ke editor Apps Script dan terapkan sebagai Web App.

## Checklist Persiapan Pengguna Baru

1. Siapkan Google Sheets utama beserta sheet minimal: `Settings`, `Users`, `Orders`, `Access_Rules`, dan `Pages`.
2. Buka `Extensions` -> `Apps Script`, lalu tempel isi [appscript.js](appscript.js) ke proyek Apps Script daring.
3. Terapkan Apps Script sebagai `Web app`, lalu simpan URL `/exec` hasil penerapan untuk digunakan di Worker.
4. Buka `Project Settings` di Apps Script daring, lalu isi `Script Properties` minimal berikut:
   - `moota_token`: token rahasia Moota yang aktif.
   - `ik_private_key`: jika menggunakan ImageKit.
   - `ADMIN_API_TOKEN`: jika ingin menggunakan aksi diagnostik berhak khusus dari area admin.
5. Jika masih ada properti lama `moota_secret`, hapus agar tidak berbenturan dengan `moota_token`.
6. Edit `wrangler.jsonc`, lalu isi minimal:
   - `APP_GAS_URL`: URL `/exec` Apps Script.
   - `MOOTA_GAS_URL`: URL `/exec` Apps Script untuk webhook Moota.
   - `MOOTA_TOKEN`: token rahasia Moota yang sama persis dengan `moota_token` di Apps Script.
7. Terapkan Cloudflare Worker / Pages dari folder ini.
8. Di dasbor Moota, isi:
   - `Webhook URL`: `https://domainanda.com/webhook/moota`
   - `Secret Token`: harus sama persis dengan `MOOTA_TOKEN` di Worker dan `moota_token` di Script Properties Apps Script.
9. Buka area admin, isi branding, pembayaran, dan integrasi lain yang dibutuhkan.
10. Jalankan `Test Koneksi Moota` dan `Test Koneksi ImageKit` sebelum sistem digunakan secara langsung.

## Skema Sheet Users

- Runtime saat ini mengharapkan sheet `Users` menggunakan urutan kolom: `user_id`, `email`, `password`, `nama_lengkap`, `role`, `status`, `tanggal_bergabung`, `expired_at`.
- Alur pembuatan pengguna baru sudah otomatis menulis kolom `role`, `status`, `tanggal_bergabung`, dan `expired_at` dengan format yang benar sejak awal.
- Tombol lama `Sinkronisasi Kolom Users` sudah dihapus dari area admin karena hanya berfungsi sebagai pembantu perbaikan satu kali untuk templat lama dan bukan bagian dari alur kerja operasional normal.
- Jika Anda mengimpor spreadsheet dari templat yang sangat lama, pastikan kolom `E:H` di sheet `Users` sudah berisi `role`, `status`, `tanggal_bergabung`, dan `expired_at` sebelum sistem digunakan secara langsung.

## Sinkronisasi Installer

- Folder `installer/` diabaikan Git melalui `.gitignore`, sehingga tidak akan terlacak atau ikut terunggah.
- Pembuatan installer sekarang **berbasis manifes** melalui `manifest.json`, hanya menyalin esensi runtime (HTML runtime, `assets/`, konfigurasi, dokumen pengguna) dan otomatis menolak file pengembangan/pengujian/dokumen internal.
- Jalankan `npm run build:installer` (alias: `npm run sync:installer` / `npm run prepare:installer`) untuk membuat ulang keluaran installer dalam sekali jalan.
- Jalankan `npm run validate:installer` untuk validasi setelah pembuatan tanpa menyalin ulang.
- Jalankan `npm run sync:installer:start` untuk pemantau latar belakang (pembaruan otomatis saat sumber/dependensi penting berubah), `npm run sync:installer:status` untuk memeriksa status, dan `npm run sync:installer:stop` untuk menghentikan pemantau.
- Setiap sinkronisasi menjalankan pemeriksaan setelah pembuatan: kelengkapan file wajib, deteksi kebocoran file pengembangan, dan pemeriksaan cepat `validate-config.js` dari dalam folder `installer/`.
- Log detail perubahan ditulis ke `installer/.sync-meta/sync.log` dan keluaran pemantau disimpan di `installer/.sync-meta/watcher-output.log` dengan format `stempel waktu | tambah/ubah/hapus | jalur`.
- Dokumentasi teknis struktur folder + alur pembuatan tersedia di `INSTALLER_BUILD.md` untuk referensi tim pengembangan.

## Cadangan Aset Branding

- Area admin sekarang mengabaikan URL branding pengisi seperti `assets.example.com` agar tidak memicu kesalahan DNS di peramban.
- Jika logo atau favicon eksternal tidak valid atau gagal dimuat, area admin otomatis menggunakan ikon bawaan sebagai cadangan.
- Saat menyimpan branding, URL `site_logo` dan `site_favicon` yang tidak valid akan dibersihkan sebelum disimpan ke Pengaturan.

## SEO Beranda

- Beranda sekarang menggunakan cadangan meta tag statis + generator SEO dinamis yang membaca konten hero, slogan, dan katalog produk.
- Gambar cadangan Open Graph ada di [assets/seo/og-default.png](assets/seo/og-default.png) dengan target `1200x630` dan ukuran di bawah `1MB`.
- Jalankan `npm run validate:seo` untuk audit lokal setelah mengubah salinan beranda atau struktur katalog.
- Lihat panduan pemeliharaan lengkap di [SEO_MAINTENANCE.md](SEO_MAINTENANCE.md).

## Konfigurasi ImageKit

- Pengaturan ImageKit kini bisa diisi langsung dari area admin melalui 3 bidang terpisah: kunci publik, endpoint URL, dan kunci pribadi.
- Tombol "Test Koneksi ImageKit" akan memvalidasi format kredensial dan mencoba koneksi ke ImageKit sebelum konfigurasi disimpan.
- Klik tombol `Update ImageKit Media Center` untuk menyimpan perubahan ImageKit tanpa mengubah konfigurasi Moota.
- Kunci pribadi disimpan di server melalui Script Properties agar tidak perlu dikelola langsung di Google Sheets.

## Konfigurasi Moota

- Pengaturan Moota kini disederhanakan menjadi hanya 2 bidang wajib di area admin: `Webhook URL` dan `Secret Token`.
- `Webhook URL` wajib berupa URL `https://` tanpa string kueri.
- `Secret Token` wajib minimal 8 karakter alfanumerik, dan digunakan untuk verifikasi tanda tangan HMAC SHA-256 dari muatan webhook Moota.
- Token rahasia disimpan di server melalui Script Properties agar tidak terekspos sebagai nilai mentah di Google Sheets.
- Tombol `Test Koneksi Moota` akan mengirim webhook simulasi ke URL yang dikonfigurasi untuk memverifikasi format URL, token rahasia, tanda tangan, dan kesiapan endpoint sebelum konfigurasi disimpan.
- Klik tombol `Update Moota Payment Gateway` untuk menyimpan perubahan Moota tanpa menyentuh konfigurasi ImageKit.
- Untuk integrasi API, backend menerima muatan `action: "import_moota_config"` atau `action: "update_settings"` dengan kunci `moota_gas_url` dan `moota_token`.
- Untuk pemisahan pembaruan per tombol admin, backend juga menerima aksi khusus `update_moota_gateway` dan `update_imagekit_media`.

## Panduan Pengguna Moota

- Isi `Webhook URL` dengan endpoint publik HTTPS yang menerima webhook Moota, misalnya `https://domainanda.com/webhook/moota`.
- Jangan arahkan webhook langsung ke URL `script.google.com` atau `script.googleusercontent.com`, karena Google Apps Script tidak menerima tajuk kustom `Signature` secara langsung.
- Isi `Secret Token` dengan rahasia yang sama persis dengan rahasia yang digunakan saat menghitung tanda tangan webhook di sisi Moota.
- Rahasia yang sama wajib ada di 3 tempat: dasbor Moota, `MOOTA_TOKEN` di Worker, dan `moota_token` pada Script Properties Apps Script.
- Klik `Test Koneksi Moota` sampai status berhasil, lalu simpan pengaturan melalui `Update Moota Payment Gateway`.
- Jika menggunakan Google Apps Script di belakang Cloudflare Worker, arahkan webhook Moota ke endpoint Worker agar tajuk `Signature` bisa diteruskan ke Apps Script.

## Catatan Teknis Moota

- Moota mengirim webhook `POST` dengan muatan berbentuk array JSON dan tajuk `Signature`.
- Tanda tangan diverifikasi dengan rumus `hash_hmac('sha256', payload_json, secret_token)`.
- Sistem menerima tanda tangan dari parameter kueri `moota_signature` atau `signature` setelah diteruskan oleh Cloudflare Worker/proxy.
- Tanda tangan yang masuk dinormalisasi terlebih dahulu, termasuk dukungan format `sha256=<hex>` dan variasi huruf besar-kecil.
- Apps Script tidak menerima tajuk kustom mentah dari webhook eksternal, sehingga proxy seperti Cloudflare Worker perlu meneruskan tajuk `Signature` ke parameter kueri `moota_signature` atau `signature`.
- Unit test validasi backend tersedia melalui aksi berhak khusus `test_moota_validation`.
- Unit test tanda tangan tersedia melalui aksi berhak khusus `test_moota_signature`.

## Pemecahan Masalah Moota

- Jika pengguna baru bingung mencari `Script Properties`, bukanya melalui `Google Sheets -> Extensions -> Apps Script -> Project Settings -> Script properties`.
- Jika muncul `Link webhook Moota wajib diisi.`, isi endpoint publik HTTPS terlebih dahulu.
- Jika muncul `Format link webhook Moota tidak valid.`, pastikan URL dimulai dengan `https://` dan tidak mengandung string kueri.
- Jika muncul `Link webhook Moota tidak boleh langsung ke Google Apps Script...`, ganti URL webhook publik Anda ke endpoint Cloudflare Worker atau proxy yang meneruskan tajuk `Signature`.
- Jika muncul `Secret Token Moota wajib diisi.`, isi rahasia yang digunakan untuk membuat tanda tangan webhook.
- Jika muncul `Format Secret Token Moota tidak valid.`, gunakan minimal 8 karakter alfanumerik tanpa spasi atau simbol.
- Jika muncul `Missing Signature`, periksa tiga hal ini:
  - `Moota_Logs` harus berisi event `SIGNATURE_MISSING` beserta `source`, `forwarded_by_worker`, dan `worker_saw_signature`.
  - Pastikan webhook Moota mengarah ke endpoint Worker/proxy, bukan ke Apps Script langsung.
  - Pastikan Worker menerima tajuk `Signature`, lalu meneruskannya ke parameter kueri `moota_signature`.
- Baca bidang `reason` pada event `SIGNATURE_MISSING`:
  - `direct_apps_script_url`: webhook masih diarahkan ke URL Google Apps Script.
  - `worker_not_detected`: permintaan yang sampai ke Apps Script tidak tampak berasal dari Worker/proxy yang terbaru.
  - `worker_missing_signature_header`: Worker menerima permintaan, tetapi tajuk `Signature` memang tidak ada saat masuk dari Moota.
  - `signature_not_forwarded`: Worker melihat permintaan, tetapi tanda tangan tidak berhasil diteruskan ke Apps Script.
- Jika muncul `Invalid Signature`, pastikan `Secret Token` sama persis dengan rahasia di dasbor Moota dan muatan JSON tidak dimodifikasi sebelum diverifikasi.
- Jika Worker membalas `Invalid Signature at Worker`, berarti rahasia di dasbor Moota tidak cocok dengan `MOOTA_TOKEN` pada konfigurasi Worker.
- Jika Apps Script membalas `Signature sudah lolos verifikasi di Worker...`, berarti rahasia di Worker cocok dengan Moota, tetapi `moota_token` di Apps Script / Script Properties masih berbeda.
- Jika webhook tidak memproses pesanan, periksa sheet `Moota_Logs` untuk melihat apakah nominal transfer tidak cocok dengan pesanan tertunda.
- Lihat panduan arsitektur lengkap di [MOOTA_WEBHOOK_PROXY_ARCHITECTURE.md](MOOTA_WEBHOOK_PROXY_ARCHITECTURE.md).

## Audit Permintaan Worker

- Dasbor pemantauan anggaran permintaan sekarang tersedia di tab `Settings` pada area admin melalui endpoint `/__worker_metrics`.
- Jalankan `npm run audit:worker` untuk simulasi konsumsi permintaan terhadap batas 100.000 permintaan/hari.
- Laporan audit lengkap, daftar endpoint prioritas, metrik sebelum-sesudah, dan SOP penskalaan ada di `AUDIT_CLOUDFLARE_WORKERS.md`.

## Dependensi Runtime

Tidak ada dependensi runtime lokal. Paket ini berjalan sebagai bundel statis + Apps Script + Cloudflare Worker.

## Catatan

- Paket ini tidak menyertakan file pengujian, alat internal, atau dokumentasi internal tim.
- `appscript.js` tetap disertakan karena Google Apps Script memerlukan file JS yang dapat diterapkan secara langsung.
- Lihat `manifest.json` untuk daftar file yang dibawa paket ini.
