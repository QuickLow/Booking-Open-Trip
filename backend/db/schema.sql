-- Skema database aplikasi booking open trip Gunung Nusantara
-- Dijalankan oleh: node scripts/init-db.js (lokal) atau wrangler d1 execute (Cloudflare)

-- Peserta dan pemesanan memakai foreign key; server lokal menyalakan PRAGMA foreign_keys.
-- D1 selalu menegakkan foreign key.

-- Trip: paket pendakian/wisata yang ditawarkan
CREATE TABLE IF NOT EXISTS trip (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nama        TEXT    NOT NULL,              -- contoh: "Rinjani 3H2M"
  gunung      TEXT    NOT NULL,
  deskripsi   TEXT,
  harga       INTEGER NOT NULL,              -- rupiah, per kursi
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Jadwal: keberangkatan per trip, memegang kuota kursi
CREATE TABLE IF NOT EXISTS jadwal (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  trip_id           INTEGER NOT NULL REFERENCES trip(id) ON DELETE CASCADE,
  tanggal_berangkat DATE    NOT NULL,
  titik_kumpul      TEXT,
  kuota_total       INTEGER NOT NULL CHECK (kuota_total > 0),
  kuota_terisi      INTEGER NOT NULL DEFAULT 0
                    CHECK (kuota_terisi >= 0 AND kuota_terisi <= kuota_total),
  status            TEXT    NOT NULL DEFAULT 'tersedia'
                    CHECK (status IN ('tersedia', 'penuh', 'batal'))
);

-- Peserta: orang yang mendaftar
CREATE TABLE IF NOT EXISTS peserta (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nama       TEXT NOT NULL,
  whatsapp   TEXT NOT NULL,
  email      TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Pemesanan: pengikatan peserta ke jadwal + status pembayaran
CREATE TABLE IF NOT EXISTS pemesanan (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  jadwal_id      INTEGER NOT NULL REFERENCES jadwal(id),
  peserta_id     INTEGER NOT NULL REFERENCES peserta(id),
  jumlah_kursi   INTEGER NOT NULL CHECK (jumlah_kursi > 0),
  status_bayar   TEXT    NOT NULL DEFAULT 'pending'
                 CHECK (status_bayar IN ('pending', 'lunas', 'batal')),
  dibuat_pada    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  lunas_pada     DATETIME
);

CREATE INDEX IF NOT EXISTS idx_jadwal_trip      ON jadwal(trip_id);
CREATE INDEX IF NOT EXISTS idx_pemesanan_jadwal ON pemesanan(jadwal_id);
CREATE INDEX IF NOT EXISTS idx_pemesanan_peserta ON pemesanan(peserta_id);
