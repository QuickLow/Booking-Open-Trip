// API booking open trip Gunung Nusantara (Express + SQLite)
// Pakai: npm start  →  http://localhost:3000

const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const crypto = require('node:crypto');

const DB_PATH = path.join(__dirname, 'data', 'app.db');
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');

const app = express();
app.use(express.json());

const port = process.env.PORT || 3000;

// --- Daftar trip + semua jadwal + sisa kuota ---
app.get('/api/trips', (req, res) => {
  const trips = db.prepare('SELECT * FROM trip ORDER BY id').all();
  const jadwal = db.prepare(`
    SELECT *, (kuota_total - kuota_terisi) AS sisa_kuota
    FROM jadwal ORDER BY tanggal_berangkat
  `).all();
  res.json(trips.map((t) => ({
    ...t,
    jadwal: jadwal.filter((j) => j.trip_id === t.id),
  })));
});

// --- Detail jadwal + sisa kuota ---
app.get('/api/jadwal/:id', (req, res) => {
  const row = db.prepare(`
    SELECT j.*, t.nama AS trip_nama, t.gunung, t.harga, t.deskripsi,
           (j.kuota_total - j.kuota_terisi) AS sisa_kuota
    FROM jadwal j JOIN trip t ON t.id = j.trip_id
    WHERE j.id = ?
  `).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Jadwal tidak ditemukan' });
  res.json(row);
});

// --- Buat pemesanan (validasi kuota anti overbooking) ---
app.post('/api/pemesanan', (req, res) => {
  const { jadwal_id, nama, whatsapp, email, jumlah_kursi } = req.body || {};

  // Validasi input
  if (!nama || !whatsapp || !Number.isInteger(jumlah_kursi) || jumlah_kursi < 1) {
    return res.status(400).json({ error: 'nama, whatsapp, jumlah_kursi (>0) wajib diisi' });
  }
  const jadwal = db.prepare('SELECT * FROM jadwal WHERE id = ?').get(jadwal_id);
  if (!jadwal) return res.status(404).json({ error: 'Jadwal tidak ditemukan' });
  if (jadwal.status === 'batal') return res.status(409).json({ error: 'Jadwal dibatalkan' });

  // Transaksi: cek + isi kuota atomik, aman dari race condition
  try {
    db.exec('BEGIN IMMEDIATE');
    const update = db.prepare(`
      UPDATE jadwal SET
        kuota_terisi = kuota_terisi + ?,
        status = CASE WHEN kuota_terisi + ? >= kuota_total THEN 'penuh' ELSE status END
      WHERE id = ? AND kuota_terisi + ? <= kuota_total AND status != 'batal'
    `).run(jumlah_kursi, jumlah_kursi, jadwal_id, jumlah_kursi);

    if (update.changes === 0) {
      db.exec('ROLLBACK');
      return res.status(409).json({ error: 'Kuota tidak mencukupi', sisa_kuota: jadwal.kuota_total - jadwal.kuota_terisi });
    }

    // Upsert peserta (pakai whatsapp sebagai pengenal)
    db.prepare('INSERT INTO peserta (nama, whatsapp, email) VALUES (?, ?, ?)')
      .run(nama, whatsapp, email || null);
    const peserta = db.prepare('SELECT id FROM peserta WHERE whatsapp = ?').get(whatsapp);

    const result = db.prepare(
      'INSERT INTO pemesanan (jadwal_id, peserta_id, jumlah_kursi) VALUES (?, ?, ?)'
    ).run(jadwal_id, peserta.id, jumlah_kursi);

    db.exec('COMMIT');

    const sisa = db.prepare('SELECT kuota_total - kuota_terisi AS sisa FROM jadwal WHERE id = ?')
      .get(jadwal_id).sisa;
    res.status(201).json({
      id: result.lastInsertRowid,
      jadwal_id,
      peserta_id: peserta.id,
      jumlah_kursi,
      status_bayar: 'pending',
      sisa_kuota: sisa,
    });
  } catch (e) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'Gagal membuat pemesanan: ' + e.message });
  }
});

// --- Cek status pemesanan peserta: nomor pesanan + WhatsApp ---
const normalWa = (v) => {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('62')) d = '0' + d.slice(2);
  return d;
};

app.get('/api/pemesanan/:id', (req, res) => {
  const id = Number(req.params.id);
  const wa = normalWa(req.query.whatsapp);
  if (!Number.isInteger(id) || !wa) {
    return res.status(400).json({ error: 'Nomor pesanan dan WhatsApp wajib diisi' });
  }

  const p = db.prepare(`
    SELECT p.id, p.jumlah_kursi, p.status_bayar, p.dibuat_pada, p.lunas_pada,
           ps.whatsapp, t.nama AS trip_nama, j.tanggal_berangkat, j.titik_kumpul
    FROM pemesanan p
    JOIN peserta ps ON ps.id = p.peserta_id
    JOIN jadwal j ON j.id = p.jadwal_id
    JOIN trip t ON t.id = j.trip_id
    WHERE p.id = ?
  `).get(id);

  if (!p || normalWa(p.whatsapp) !== wa) {
    return res.status(404).json({ error: 'Pesanan tidak ditemukan. Cek nomor pesanan dan WhatsApp.' });
  }

  const { whatsapp, ...data } = p;
  res.json(data);
});

// --- Panel admin: login sederhana (password, token in-memory) ---
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const tokenAdmin = new Set();

const authAdmin = (req, res, next) => {
  if (!tokenAdmin.has(req.headers['x-admin-token'])) {
    return res.status(401).json({ error: 'Belum login sebagai admin' });
  }
  next();
};

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (password !== ADMIN_PASSWORD) return res.status(401).json({ error: 'Password salah' });
  const token = crypto.randomUUID();
  tokenAdmin.add(token);
  res.json({ token });
});

// Daftar semua pemesanan + data peserta & jadwal
app.get('/api/admin/pemesanan', authAdmin, (req, res) => {
  res.json(db.prepare(`
    SELECT p.id, p.jumlah_kursi, p.status_bayar, p.dibuat_pada, p.lunas_pada,
           ps.nama, ps.whatsapp,
           j.id AS jadwal_id, j.tanggal_berangkat,
           t.nama AS trip_nama
    FROM pemesanan p
    JOIN peserta ps ON ps.id = p.peserta_id
    JOIN jadwal  j  ON j.id  = p.jadwal_id
    JOIN trip    t  ON t.id  = j.trip_id
    ORDER BY p.dibuat_pada DESC
  `).all());
});

// Ubah status pembayaran (batal → kuota kursi dikembalikan)
app.patch('/api/admin/pemesanan/:id', authAdmin, (req, res) => {
  const { status_bayar } = req.body || {};
  if (!['pending', 'lunas', 'batal'].includes(status_bayar)) {
    return res.status(400).json({ error: 'status_bayar tidak valid' });
  }
  const p = db.prepare('SELECT * FROM pemesanan WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Pemesanan tidak ditemukan' });
  if (p.status_bayar === status_bayar) return res.json({ ok: true, status_bayar });

  try {
    db.exec('BEGIN IMMEDIATE');

    if (status_bayar === 'batal') {
      // Kembalikan kursi ke jadwal
      db.prepare(`
        UPDATE jadwal SET
          kuota_terisi = MAX(kuota_terisi - ?, 0),
          status = CASE WHEN status = 'penuh' AND kuota_terisi - ? < kuota_total
                        THEN 'tersedia' ELSE status END
        WHERE id = ?
      `).run(p.jumlah_kursi, p.jumlah_kursi, p.jadwal_id);
    } else if (p.status_bayar === 'batal') {
      // Aktifkan lagi: kursi harus masih cukup
      const u = db.prepare(`
        UPDATE jadwal SET
          kuota_terisi = kuota_terisi + ?,
          status = CASE WHEN kuota_terisi + ? >= kuota_total THEN 'penuh' ELSE status END
        WHERE id = ? AND kuota_terisi + ? <= kuota_total
      `).run(p.jumlah_kursi, p.jumlah_kursi, p.jadwal_id, p.jumlah_kursi);
      if (u.changes === 0) {
        db.exec('ROLLBACK');
        return res.status(409).json({ error: 'Kuota sudah penuh, tidak bisa mengaktifkan pemesanan' });
      }
    }

    db.prepare(`
      UPDATE pemesanan SET
        status_bayar = ?,
        lunas_pada = CASE WHEN ? = 'lunas' THEN CURRENT_TIMESTAMP ELSE lunas_pada END
      WHERE id = ?
    `).run(status_bayar, status_bayar, p.id);

    db.exec('COMMIT');
    res.json({ ok: true, status_bayar });
  } catch (e) {
    db.exec('ROLLBACK');
    res.status(500).json({ error: 'Gagal update: ' + e.message });
  }
});

// Daftar jadwal + sisa kuota
app.get('/api/admin/jadwal', authAdmin, (req, res) => {
  res.json(db.prepare(`
    SELECT j.*, t.nama AS trip_nama, (j.kuota_total - j.kuota_terisi) AS sisa_kuota
    FROM jadwal j JOIN trip t ON t.id = j.trip_id
    ORDER BY j.tanggal_berangkat
  `).all());
});

// Ubah kuota total jadwal
app.patch('/api/admin/jadwal/:id', authAdmin, (req, res) => {
  const { kuota_total } = req.body || {};
  if (!Number.isInteger(kuota_total) || kuota_total < 1) {
    return res.status(400).json({ error: 'kuota_total wajib angka > 0' });
  }
  const j = db.prepare('SELECT * FROM jadwal WHERE id = ?').get(req.params.id);
  if (!j) return res.status(404).json({ error: 'Jadwal tidak ditemukan' });
  if (kuota_total < j.kuota_terisi) {
    return res.status(409).json({ error: `Kuota total tidak boleh kurang dari yang sudah terisi (${j.kuota_terisi})` });
  }
  db.prepare(`
    UPDATE jadwal SET
      kuota_total = ?,
      status = CASE WHEN status = 'batal' THEN 'batal'
                    WHEN ? <= kuota_terisi THEN 'penuh'
                    ELSE 'tersedia' END
    WHERE id = ?
  `).run(kuota_total, kuota_total, j.id);
  res.json({ ok: true, kuota_total });
});

app.listen(port, () => {
  console.log(`API jalan di http://localhost:${port}`);
});
