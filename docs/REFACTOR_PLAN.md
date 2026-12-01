Tahap 0. Bersih-bersih (hanya menghapus)

Hapus:

Controller: AdminsController, UsersController, RecommendationsController, SkillAvailablesController, SkillExperiencesController, CareerAvailablesController, EducationalsController, CareerSkillMappingController, CareerEducationMappingController.
AuthController: hapus method logout dan getCurrentUser. Method login akan dibangun ulang di Tahap 4.
Model: CareerAvailable, SkillAvailable, SkillExperience, Educational, Profile, UserEducationalTaken, CareerSkillMapping, CareerEducationMapping. Model User tidak dihapus karena diedit di Tahap 1.
Validator: semua di app/Validators/.
Service: DempsterShaferService.ts dan ResHelper.ts.
Seeder: semua di database/seeders/. Factory UserFactory.ts juga dihapus.
Migrasi: hapus semua kecuali users dan api_tokens. Keduanya akan ditulis ulang di Tahap 1.
start/routes.ts: kosongkan isinya.
config/constant.ts: kosongkan sementara. Isinya akan diganti di Tahap 2.

Jangan diubah: config/auth.ts, Auth.ts, IsAdmin.ts, Handler.ts, start/kernel.ts, .env, dan koleksi Bruno.

Tahap 1. Migrasi (11 tabel + api_tokens, sesuai Tabel 3.13 dan 4.9)

Urutan migrasi harus sesuai karena ada foreign key:

users: id UUID, name VARCHAR(100), email VARCHAR(150) UNIK, password VARCHAR(255), role ENUM('user','admin') default user, timestamps.
api_tokens: user_id FK ke users.id ON DELETE CASCADE.
careers: id, code VARCHAR(5) UNIK, title VARCHAR(100), description TEXT, timestamps. Tidak ada deleted_at.
educations: id, code VARCHAR(5) UNIK, name VARCHAR(100), allows_ongoing BOOLEAN, timestamps.
symptoms: id, code VARCHAR(5) UNIK, name VARCHAR(150), category VARCHAR(20), derived_only BOOLEAN, timestamps.
rules: id, code VARCHAR(5) UNIK, career_id FK ke careers ON DELETE RESTRICT, expert_cf DECIMAL(3,2), timestamps.
rule_symptoms: id, rule_id FK CASCADE, symptom_id FK RESTRICT, pasangan (rule_id, symptom_id) UNIK.
education_symptoms: id, education_id FK CASCADE, symptom_id FK RESTRICT, cf_graduated DECIMAL(3,2), cf_ongoing DECIMAL(3,2), pasangan UNIK.
consultations: id, user_id FK ke users ON DELETE SET NULL (nullable), timestamps.
consultation_answers: id, consultation_id FK CASCADE, symptom_id FK, user_cf DECIMAL(3,2).
consultation_results: id, consultation_id FK CASCADE, career_id FK, combined_cf DECIMAL(5,4), percentage DECIMAL(5,2), rank_order TINYINT UNSIGNED, explanation JSON.
consultation_educations: id, consultation_id FK CASCADE, education_id FK RESTRICT, status ENUM('graduated','ongoing'), pasangan (consultation_id, education_id) UNIK.

Karena migrasi lama dihapus dan ditulis ulang, basis data harus dibangun ulang dengan migration:fresh. Ini hanya aman kalau belum ada data yang perlu dipertahankan (keputusan 6).

Tahap 2. Model dan seeder

Model baru: User (diedit), Career, Education, Symptom, Rule, EducationSymptom, Consultation, ConsultationAnswer, ConsultationResult, ConsultationEducation. Relasi Rule ke Symptom memakai pivot rule_symptoms. Properti dipakai dalam camelCase (careerId, expertCf) supaya cocok dengan kode di Gambar 4.4.

Seeder (dijalankan berurutan lewat MainSeeder, bukan Promise.all, karena ada foreign key):

21 gejala G01–G21, dengan G21 derived_only = true.
5 karir P01–P05.
21 rule R01–R21 dengan CF final dari Tabel 4.5, plus 45 pasangan rule–gejala.
7 riwayat pendidikan E01–E07 (allows_ongoing true untuk E04–E07).
11 pemetaan di education_symptoms (E03→G15, G21; E05–E07→G15, G20, G21).
1 akun admin.

Konstanta di config/constant.ts: pilihan jawaban per kategori dari Tabel 3.7.

Tahap 3. Mesin inferensi
InferenceService sesuai Gambar 4.4.
Langkah terpisah untuk membangun fakta: untuk G15, G20, dan G21, CF user adalah nilai terbesar antara jawaban langsung dan nilai dari riwayat (cf_graduated atau cf_ongoing).
Hasil diurutkan menurut CF. Kalau CF sama, urutkan menurut career_code supaya hasilnya selalu sama.
Unit test Japa dengan angka yang sudah saya hitung ulang: Tabel 3.9 → Frontend 83,41% dan Backend 71,53%. DU-16 → DevOps 74,86% dan Backend 36,00%. Riwayat S1 Informatika lulus untuk profil DU-16 → DevOps 73,91%. BB-35 → DevOps 57,12%.
Tahap 4. Endpoint (26 endpoint, Tabel 4.11)

Konsultasi:

GET /v1/symptoms mengembalikan data dan answer_options.
POST /v1/consultations memakai silentAuth (perlu didaftarkan di start/kernel.ts). Jika token valid, user_id langsung diisi. Jika token tidak valid, kembalikan 401.
GET /v1/consultations/:id mengembalikan answers, educations, dan saved.

Autentikasi: POST /v1/auth/login (401 kalau salah), POST /v1/auth/register (201, role user, 422 untuk email ganda).

Profil pengguna: POST /v1/consultations/:id/save (200, 401, 409 kalau milik akun lain), GET /v1/me/consultations.

Admin: CRUD gejala, karir, rule, dan riwayat pendidikan, serta GET /v1/consultations.

Publik: GET /v1/careers, GET /v1/careers/:id, GET /v1/educations, GET /v1/educations/:id.

Tahap 5. Format respons dan error
Semua error validasi berbentuk JSON, termasuk untuk request multipart dari Bruno.
E_ROW_NOT_FOUND menjadi 404.
Error foreign key MySQL (ER_ROW_IS_REFERENCED) menjadi 409.
Daftar data memakai pembungkus { data }.
Pesan dalam bahasa Indonesia sesuai kolom hasil aktual Tabel 4.12.
Tahap 6. Koleksi Bruno
Susun ulang per modul, dengan satu request per BB-01 sampai BB-40.
Pindahkan APP_DOMAIN dan token ke file environment.
Ganti token yang tertulis di collection.bru, karena repo koleksi ini publik.
Tahap 7. Verifikasi
migration:fresh --seed.
Jalankan 40 skenario Bruno.
Unit test Japa untuk mesin inferensi.
Perbarui README.
