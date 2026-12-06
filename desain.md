# Desain UI/UX — Gunung Nusantara Trip

Dokumen arah visual untuk halaman booking open trip. Menggantikan UI awal yang monoton (satu warna hijau, tanpa foto, tanpa hierarki visual).

## 1. Masalah UI Sekarang

- **Monoton:** seluruh halaman satu keluarga warna hijau. Tidak ada aksen yang menarik perhatian ke CTA.
- **Tanpa foto:** situs booking travel hidup dari foto destinasi. Kartu trip sekarang hanya teks.
- **Kuota kurang terbaca:** angka "4 dari 15" kecil dan tenggelam; tidak terlihat mendesak.
- **Kontras rendah:** hero dan kartu memakai turunan hijau yang berdekatan.
- **Hierarki lemah:** harga, CTA, dan status bersaing di bobot visual yang sama.

## 2. Arah Visual

Gaya **booking travel modern** (referensi rasa: Booking.com, Airbnb, Traveloka):

- Foto besar yang menjual destinasi.
- Satu warna brand kuat + satu aksen hangat untuk aksi.
- Kartu putih bersih di atas latar krem lembut.
- CTA selalu paling menonjol di layar.
- Status kuota divisualkan (progress bar + warna), bukan hanya teks.

## 3. Design Token

### Warna

| Token | Hex | Pemakaian |
|---|---|---|
| `brand-900` | `#0F5132` | Navbar, footer, judul di atas foto |
| `brand-700` | `#1B7A43` | Primary button, link, icon aktif |
| `brand-100` | `#DCFCE7` | Background badge tersedia |
| `accent-500` | `#F59E0B` | CTA sekunder, harga, badge promo |
| `accent-100` | `#FEF3C7` | Background badge pending |
| `bg` | `#FAFAF9` | Latar halaman |
| `surface` | `#FFFFFF` | Kartu, modal, tabel |
| `text` | `#1F2937` | Teks utama |
| `text-muted` | `#6B7280` | Teks sekunder, label |
| `border` | `#E5E7EB` | Garis kartu, pemisah tabel |
| `success` | `#16A34A` | Status lunas |
| `danger` | `#DC2626` | Status batal / penuh |
| `warning` | `#D97706` | Status pending (teks) |

Aturan: satu layar maksimal satu aksen kuat. Aksen (`accent-500`) khusus untuk harga dan CTA "Pesan" pada kartu unggulan — jangan dipakai untuk dekorasi.

### Tipografi

| Peran | Font | Ukuran | Berat |
|---|---|---|---|
| Display / Hero | Poppins | 48–56 px | 700 |
| Heading 1 (judul halaman) | Poppins | 32 px | 700 |
| Heading 2 (judul kartu) | Poppins | 20 px | 600 |
| Body | Inter | 16 px | 400 |
| Label / meta | Inter | 14 px | 500 |
| Caption / badge | Inter | 12 px | 600 |

Line height: heading 1.2, body 1.6. Maksimal lebar paragraf 65 karakter.

### Spacing & Bentuk

- Grid 8pt: 8 / 16 / 24 / 32 / 48 / 64.
- Radius: kartu 16 px, tombol 10 px, input 10 px, badge pill (999 px).
- Shadow kartu: `0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.10)`; hover: naik 2 px + shadow lebih dalam.
- Container maksimal 1200 px, padding samping 24 px (desktop) / 16 px (mobile).

## 4. Komponen

### 4.1 Navbar (sticky, tinggi 64 px)

- Kiri: logo teks "Gunung Nusantara" (Poppins 600) + ikon gunung.
- Tengah/kanan: link Trip · Cara Daftar · FAQ · Kontak.
- Paling kanan: tombol **Admin** outline.
- Latar `brand-900`, teks putih. Saat scroll: bayangan halus.

### 4.2 Hero (tinggi ±480 px)

- Foto pendakian full-bleed + overlay gelap `rgba(15,81,50,.55)`.
- Judul 2 baris: "Pendakian Tanpa Ribet, Kursi Terjamin."
- Subjudul 1 baris: "Open trip dari Malang ke gunung-gunung Nusantara."
- CTA primer **"Lihat Jadwal"** (`brand-700`) + CTA sekunder **"Konsultasi WA"** (ghost putih).
- Baris trust: ★ 4.9 · 2.400+ pendaki · 8 tahun.

### 4.3 Kartu Trip (grid 3 kolom desktop, 1 kolom mobile)

Struktur:
- Foto destinasi 16:10, radius atas 16 px.
- Badge kuota melayang di foto kiri-atas: `Sisa 4` (accent) / `Penuh` (danger).
- Nama trip (Poppins 20/600), gunung + durasi (muted 14).
- Harga: `Rp 1.850.000` Poppins 700 + "/kursi" muted.
- **Progress bar kuota**: track `#E5E7EB`, isi `brand-700`, warna `danger` bila sisa ≤ 20%.
- Footer kartu: teks tanggal terdekat + tombol **Pesan** (primary penuh lebar).
- Kartu penuh: foto grayscale, tombol `Penuh` disabled abu.

### 4.4 Modal Pemesanan

- Overlay `rgba(15,23,42,.55)` + blur 2 px.
- Kartu putih radius 16, lebar 520 px, shadow besar.
- Header: nama trip + tanggal, tombol close ikon.
- Field 2 kolom untuk nama/WA, 1 kolom untuk email, stepper jumlah kursi.
- Ringkasan harga dinamis di atas tombol: "2 kursi × Rp 1.850.000 = **Rp 3.700.000**".
- Footer sticky: **Batal** (ghost) + **Buat Pemesanan** (primary penuh).
- State error: banner merah lembut di atas field.

### 4.5 Panel Admin

- Tabel di kartu putih, header `bg` lembut, baris hover `#F9FAFB`.
- Badge status: pending (amber), lunas (hijau), batal (merah).
- Dropdown status + input kuota dengan tombol **Simpan** primary kecil.
- Tab: segmented control (Pemesanan | Kuota Jadwal), aktif `brand-700`.

### 4.6 Footer

- Latar `brand-900`, teks putih 80% opacity.
- 3 kolom: brand + alamat, kontak WA/IG, jam operasional.
- Baris bawah: © 2026 Gunung Nusantara Trip.

## 5. Layout Halaman

1. Navbar sticky
2. Hero + trust bar
3. Section "Trip Populer" — grid kartu trip
4. Section "Kenapa Kami" — 3 keunggulan (ikon + teks)
5. Testimoni — 3 kartu kutipan + rating
6. FAQ — accordion 5 pertanyaan
7. CTA penutup — banner `brand-700` + tombol WA
8. Footer

Mobile: semua grid jadi 1 kolom, hero 360 px, CTA "Pesan" di kartu tetap terlihat tanpa scroll dalam kartu.

## 6. Aksesibilitas

- Kontras teks minimal 4.5:1 (teks putih hanya di atas `brand-900`/foto ber-overlay).
- Fokus keyboard terlihat: outline 2 px `accent-500` offset 2 px.
- Tombol disabled tetap terbaca (abu `#9CA3AF` di atas `#F3F4F6`).
- Modal: `role="dialog"`, `aria-modal`, fokus masuk ke field pertama, Esc menutup.

## 7. Rencana FigCraft

| Frame | Ukuran | Isi |
|---|---|---|
| `Desktop — Landing` | 1440 × 2360 | Navbar, Hero, 3 kartu trip, Kenapa Kami, Testimoni, CTA, Footer |
| `Mobile — Landing` | 390 × 2130 | Versi 1 kolom |
| `Desktop — Admin Pemesanan` | 1440 × 900 | Navbar, header + tab, 4 stat card, tabel pemesanan + badge status |
| `Desktop — Admin Kuota` | 1440 × 900 | Tab kuota, banner peringatan, tabel kuota + progress bar + input + Simpan |
| `Desktop — Admin Login` | 1440 × 900 | Kartu login terpusat |

Komponen yang dibuat sebagai master: `Navbar`, `Card/Trip`, `Button/Primary`, `Button/Ghost`, `Badge/Status`, `Quota Bar`, `Tab`.

### Spesifikasi Admin (mengacu FigCraft)

- Navbar sama dengan halaman peserta.
- Header: judul "Panel Admin" + segmented control (Pemesanan | Kuota Jadwal) + tombol Keluar.
- 4 stat card: Total Pemesanan, Menunggu Pembayaran, Lunas, Kursi Terjual — kartu putih radius 14, angka Poppins 26/700.
- Tabel pemesanan: kolom #, Peserta (nama + WA), Trip, Berangkat, Kursi, Status (badge pill), Aksi (dropdown 132×36).
- Warna badge: pending `#FEF3C7`/`#B45309`, lunas `#DCFCE7`/`#1B7A43`, batal `#FDE8E8`/`#DC2626`.
- Tab kuota: banner peringatan amber, kolom Trip/Tanggal, Kuota Terisi (angka + progress 220 px), Status, Kuota Total (input 120×38), Simpan, sisa kursi.
- Bar kuota merah saat terisi ≥ 80% (mendekati penuh).
- Login: kartu 520 px, ikon kunci, input password, tombol primary, hint password default.

## 8. Catatan Implementasi (React)

- Token dipetakan ke CSS variables di `:root` (`--brand-900`, `--accent-500`, dst.).
- Font Poppins/Inter via Google Fonts (`display=swap`).
- Foto: pakai URL Unsplash gunung Indonesia untuk demo; ganti aset milik sendiri sebelum publikasi.
- Progress bar kuota: `width: (terisi/total)*100%`, `aria-valuenow`.
- Tidak menambah library UI; CSS yang ada diperluas.
