# KodeKembara API

Service API untuk sistem pakar rekomendasi karir software engineer. Sistem ini memakai metode Forward Chaining untuk menentukan rule yang terpenuhi dan Certainty Factor untuk menghitung tingkat keyakinan setiap rekomendasi. API dibangun dengan AdonisJS 5 dan MySQL.

## Prasyarat

- Node.js (dikembangkan dengan versi 20) dan npm
- MySQL

## Setup

1. Pasang dependensi:

   ```bash
   npm install
   ```

2. Salin `.env.example` ke `.env`:

   ```bash
   cp .env.example .env
   ```

3. Buat basis data kosong di MySQL, lalu isi `.env`:

   | Variabel | Isi |
   | --- | --- |
   | `MYSQL_HOST`, `MYSQL_PORT` | Alamat dan port MySQL |
   | `MYSQL_USER`, `MYSQL_PASSWORD` | Akun MySQL |
   | `MYSQL_DB_NAME` | Nama basis data yang baru dibuat |
   | `ADMIN_PASSWORD` | Kata sandi akun admin yang dibuat oleh seeder |
   | `APP_KEY` | Ganti nilai contoh dengan hasil `node ace generate:key` |

   Isi `ADMIN_PASSWORD` sebelum langkah 4. Kalau variabel ini tidak ada, seeder memakai `admin12345`.

4. Buat tabel dan isi data awal:

   ```bash
   node ace migration:fresh --seed
   ```

   **Perintah ini menghapus semua tabel dan data di basis data tersebut.** Seeder mengisi gejala, karir, rule, riwayat pendidikan beserta pemetaannya ke gejala, dan satu akun admin dengan email `admin@kodekembara.com`.

## Menjalankan

```bash
node ace serve
```

Dengan nilai bawaan `.env.example`, API berjalan di `http://localhost:3333`. Tambahkan `--watch` supaya server dimulai ulang setiap kali kode berubah.

## Pengujian

### Unit test

```bash
node ace test
```

Test ini menguji mesin inferensi. Test membaca rule dan riwayat pendidikan dari basis data di `.env`, jadi jalankan setelah setup selesai. Kalau data awalnya sudah diubah, hasil test bisa berbeda.

### Koleksi Bruno

Skenario black box BB-01 sampai BB-40 ada di repo [api-collection-kodekembara](https://github.com/BariqDharmawan/api-collection-kodekembara). Jalankan seluruh koleksi secara berurutan pada basis data yang baru di-seed, saat API sedang berjalan. Samakan `adminPassword` di `environments/Local.bru` dengan `ADMIN_PASSWORD`. Petunjuk lengkapnya ada di README repo tersebut.

## Endpoint

Ada 26 endpoint, semuanya dengan awalan `/v1`. Kolom **Token** menunjukkan kebutuhan akses:

- **Publik**: tidak memerlukan token.
- **Pengguna**: memerlukan token dari akun yang sudah login. Token admin juga diterima.
- **Admin**: memerlukan token dari akun dengan role admin.

Dapatkan token lewat `POST /v1/auth/login`, lalu kirim di header `Authorization: Bearer <token>`. Token berlaku selama 1 hari. Pendaftaran lewat API selalu menghasilkan akun dengan role pengguna (`user`).

### Autentikasi

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| POST | `/v1/auth/register` | Mendaftarkan akun pengguna | Publik |
| POST | `/v1/auth/login` | Login dan mendapatkan token | Publik |

### Konsultasi

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| POST | `/v1/consultations` | Mengirim jawaban dan mendapatkan rekomendasi karir | Publik (token opsional) |
| GET | `/v1/consultations/:id` | Melihat hasil konsultasi | Publik |

Jika `POST /v1/consultations` dikirim dengan token yang valid, konsultasi langsung tersimpan di akun tersebut. Token yang tidak valid menghasilkan respons 401.

### Profil pengguna

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| POST | `/v1/consultations/:id/save` | Menyimpan konsultasi ke akun | Pengguna |
| GET | `/v1/me/consultations` | Melihat riwayat konsultasi akun sendiri | Pengguna |

### Gejala

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| GET | `/v1/symptoms` | Melihat daftar gejala dan pilihan jawaban | Publik |
| POST | `/v1/symptoms` | Menambah gejala | Admin |
| PUT | `/v1/symptoms/:id` | Mengubah gejala | Admin |
| DELETE | `/v1/symptoms/:id` | Menghapus gejala | Admin |

### Karir

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| GET | `/v1/careers` | Melihat daftar karir | Publik |
| GET | `/v1/careers/:id` | Melihat detail karir | Publik |
| POST | `/v1/careers` | Menambah karir | Admin |
| PUT | `/v1/careers/:id` | Mengubah karir | Admin |
| DELETE | `/v1/careers/:id` | Menghapus karir | Admin |

### Rule

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| GET | `/v1/rules` | Melihat daftar rule | Admin |
| GET | `/v1/rules/:id` | Melihat detail rule | Admin |
| POST | `/v1/rules` | Menambah rule | Admin |
| PUT | `/v1/rules/:id` | Mengubah rule | Admin |
| DELETE | `/v1/rules/:id` | Menghapus rule | Admin |

### Riwayat pendidikan

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| GET | `/v1/educations` | Melihat daftar riwayat pendidikan | Publik |
| GET | `/v1/educations/:id` | Melihat detail riwayat pendidikan dan pemetaan gejalanya | Publik |
| POST | `/v1/educations` | Menambah riwayat pendidikan | Admin |
| PUT | `/v1/educations/:id` | Mengubah riwayat pendidikan | Admin |
| DELETE | `/v1/educations/:id` | Menghapus riwayat pendidikan | Admin |

### Pemantauan

| Method | Endpoint | Kegunaan | Token |
| --- | --- | --- | --- |
| GET | `/v1/consultations` | Melihat semua konsultasi | Admin |

Request PUT mengganti data secara utuh, jadi kirim semua field. Contohnya, `derived_only` pada gejala, `description` pada karir, dan `symptoms` pada riwayat pendidikan boleh tidak dikirim saat POST, tetapi wajib dikirim saat PUT. `description` juga tidak boleh kosong saat PUT.
