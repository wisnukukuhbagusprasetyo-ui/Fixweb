# Karang Taruna Cilosari Barat RT01/RW08 — Kemijen (Firebase + Google Drive)

Portal resmi Karang Taruna (dinamis) dengan **Firebase Auth + Firestore**, dan integrasi **Google Drive** untuk gambar/dokumen.

## Halaman
- Beranda (motto: *Bersatu, Berdaya, Berkarya*)
- Program & Kegiatan
- Berita & Pengumuman
- Galeri (Drive link)
- Struktur Organisasi
- Kontak & Media Sosial (Instagram & TikTok)
- Dashboard Admin (login + CRUD)

## Setup Cepat
1) Firebase Console → aktifkan **Authentication (Email/Password)** & **Firestore**.  
2) Duplikat `env.sample.js` → rename **`env.js`** → isi config Firebase.  
3) Firestore → **Rules** → paste `firebase/firestore.rules` → **Publish**.  
4) Buat akun admin di **Authentication**, lalu tambahkan dokumen di `/users/{uid}` berisi `role`.  
5) Jalankan lokal (opsional): `python -m http.server 8080` → buka `index.html` / `admin.html`.  
6) Deploy di Vercel/Netlify/Firebase Hosting (static).

## Roles
- `super_admin` (bisa lebih dari satu; contoh: Ketua & Wakil) — akses penuh
- `admin_berita` — CRUD berita + galeri
- `admin_program` — CRUD program + galeri
- `admin_pkk` — CRUD program sosial + galeri
- `viewer` — baca publik

## Contoh 2 Super Admin (buat manual di Authentication & Firestore)
- `ketua@karangtaruna-cilosari.com` → role `super_admin`
- `wakil@karangtaruna-cilosari.com` → role `super_admin`

## Google Drive
Gunakan link berbagi **Publik**. Tempel URL/ID; sistem otomatis mengubah ke `https://drive.google.com/uc?id=...` untuk preview.

## Sosial (dummy)
- Instagram: https://instagram.com/karangtaruna_cilosari
- TikTok: https://www.tiktok.com/@karangtaruna_cilosari
