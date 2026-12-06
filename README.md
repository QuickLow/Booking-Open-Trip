# Gunung Nusantara Trip — Aplikasi Booking Open Trip

Aplikasi booking web untuk open trip pendakian Gunung Nusantara (Malang, Jawa Timur). Peserta memilih jadwal, memesan kursi, dan melihat status pemesanan; admin mengelola status pembayaran dan kuota. Kuota dijaga anti overbooking.

## Stack

- **Lokal:** Node.js, Express, SQLite (`node:sqlite`, tanpa native module)
- **Deploy:** Cloudflare Worker + D1 (SQLite), frontend jadi static assets
- **Frontend:** React + Vite

## Struktur

```
.
├── backend/
│   ├── db/schema.sql        # Skema tabel: trip, jadwal, peserta, pemesanan
│   ├── db/seed.sql          # Data dummy
│   ├── db/reset.sql         # Kosongkan data sebelum seed ulang
│   ├── scripts/init-db.js   # Init + seed database lokal
│   ├── data/app.db          # Database SQLite lokal (dibuat otomatis)
│   └── server.js            # API Express (jalur lokal)
├── worker/index.js          # API Worker + D1 (jalur deploy)
├── wrangler.jsonc           # Binding ASSETS + DB
└── frontend/                # React (halaman peserta + panel admin)
```

## Prasyarat

- Node.js 22+ (dites di Node 26)
- Tidak perlu MySQL/Apapun server database — SQLite jalan sebagai file lokal

## Instalasi & Menjalankan

### 1. Siapkan database

```
cd backend
npm install
npm run db:init
```

Output: `Database siap: ...data/app.db`. Aman dijalankan berulang (seed ulang ke data dummy).

### 2. Jalankan backend (terminal 1)

```
cd backend
npm start
```

API: `http://localhost:3000`

### 3. Jalankan frontend (terminal 2)

```
cd frontend
npm install
npm run dev
```

Halaman: `http://localhost:5173`

## Deploy ke Cloudflare (Worker + D1)

Satu Worker melayani API dan frontend, satu D1 menyimpan data. Gratis, tanpa cold start, data permanen.

```
npm install
npx wrangler login
npx wrangler d1 create gunung-nusantara
```

Salin `database_id` dari output ke `wrangler.jsonc`, lalu:

```
npm run db:init          # skema + data demo ke D1 remote
npm run deploy           # build frontend + deploy Worker
```

Hasil: satu URL `https://gunung-nusantara.<subdomain>.workers.dev` untuk halaman, API, dan admin.

### Auto-deploy dari GitHub (opsional)

Setelah deploy pertama berhasil, hubungkan repo supaya tiap `git push` otomatis deploy:

1. Dashboard Cloudflare → **Workers & Pages** → **Create** → **Connect to Git** → pilih repo.
2. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Root directory: `/`.
3. Environment variable build: `NODE_VERSION=22`.
4. Set secret `ADMIN_PASSWORD` dan `ADMIN_TOKEN_SECRET` di **Settings → Variables and Secrets**.

Syarat: `database_id` di `wrangler.jsonc` sudah terisi dan skema sudah dijalankan ke D1. Tanpa itu build/deploy gagal.

Set password admin sebagai secret (jangan taruh di repo):

```
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_TOKEN_SECRET
```

`ADMIN_TOKEN_SECRET` bebas: string acak panjang. Dipakai untuk menandatangani token admin. Tanpa `ADMIN_PASSWORD`, login admin di domain publik ditolak (`503`) supaya password default `admin123` tidak terbuka.

Tes lokal jalur Worker:

```
npm run build
npm run db:init:local
npm run dev              # http://localhost:8787
```

Reset data demo di D1 remote: `npm run db:reset`.

Catatan: jalur lokal (`backend/` Express) tetap ada untuk pengembangan. Keduanya memakai skema SQL yang sama.

## Akun Admin

- Halaman: `http://localhost:5173` → tombol **Admin** di navbar atas
- Password: `admin123`
- Ubah lewat env: `set ADMIN_PASSWORD=rahasia` sebelum `npm start`

## Alur Demo

1. Buka `http://localhost:5173` → daftar trip + sisa kuota tiap jadwal.
2. Klik **Pesan** pada jadwal tersedia → isi nama, WhatsApp, jumlah kursi → **Buat Pemesanan**.
3. Muncul nomor pemesanan + status `pending`, sisa kuota berkurang.
4. Klik **Konfirmasi via WhatsApp** → pesan berisi nomor pesanan, trip, tanggal, kursi, dan total.
5. Klik **Admin** di navbar atas → login `admin123`.
6. Tab **Pemesanan** → ubah status `pending` → `lunas` setelah pembayaran diverifikasi manual. Cek kuota: pemesanan `batal` mengembalikan kursi.
7. Tab **Kuota Jadwal** → ubah kuota total (ditolak bila di bawah jumlah terisi).

Pembayaran dilakukan manual: peserta transfer lalu konfirmasi lewat WhatsApp, admin memverifikasi dan mengubah status. Tidak ada payment gateway pada versi ini.

## API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/trips` | Daftar trip + jadwal + sisa kuota |
| GET | `/api/jadwal/:id` | Detail jadwal |
| POST | `/api/pemesanan` | Buat pemesanan (validasi kuota) |
| GET | `/api/pemesanan/:id?whatsapp=` | Cek status pemesanan peserta |
| POST | `/api/admin/login` | Login admin → token |
| GET | `/api/admin/pemesanan` | Semua pemesanan (header `x-admin-token`) |
| PATCH | `/api/admin/pemesanan/:id` | Ubah status pembayaran |
| GET | `/api/admin/jadwal` | Semua jadwal + sisa kuota |
| PATCH | `/api/admin/jadwal/:id` | Ubah kuota total |

Contoh buat pemesanan:

```
curl -X POST http://localhost:3000/api/pemesanan -H "Content-Type: application/json" -d "{\"jadwal_id\":1,\"nama\":\"Budi\",\"whatsapp\":\"081234567890\",\"jumlah_kursi\":2}"
```

## Anti Overbooking

Jalur lokal memakai transaksi `BEGIN IMMEDIATE` + conditional `UPDATE`. Jalur Worker memakai satu statement bersyarat yang sama, atomik tanpa transaksi interaktif:

```sql
UPDATE jadwal SET kuota_terisi = kuota_terisi + ?
WHERE id = ? AND kuota_terisi + ? <= kuota_total
```

Cek dan isi kuota terjadi dalam satu operasi — aman dari race condition. Teruji: 10 request paralel saat sisa 6 → tepat 6 sukses, 4 ditolak `409`, kuota tidak pernah lewat `kuota_total`.
