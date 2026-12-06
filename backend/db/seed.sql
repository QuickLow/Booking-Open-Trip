-- Data dummy untuk demo lokal
-- Dijalankan oleh: node scripts/init-db.js (setelah schema.sql)
-- Id eksplisit: supaya seed deterministik walau dijalankan berulang
-- (AUTOINCREMENT tidak reset sequence setelah DELETE).

INSERT INTO trip (id, nama, gunung, deskripsi, harga) VALUES
  (1, 'Rinjani 3H2M',      'Gunung Rinjani',   'Pendakian ke Pelawangan Sembalun, sunrise di Plawangan.', 1850000),
  (2, 'Semeru 2H1M',       'Gunung Semeru',    'Trekking ke Mahameru via Ranu Pane, camping Kalimati.',   1250000),
  (3, 'Papandayan 1H',     'Gunung Papandayan', 'Hiking sehari, padang edelweiss dan kawah aktif.',        450000),
  (4, 'Bromo Sunrise 2D',  'Gunung Bromo',     'Tur Bromo + Penanjakan + Bukit Teletubbies.',              950000);

INSERT INTO jadwal (id, trip_id, tanggal_berangkat, titik_kumpul, kuota_total, kuota_terisi, status) VALUES
  (1, 1, '2026-07-10', 'Terminal Bungurasih, Surabaya',  15, 11, 'tersedia'),
  (2, 1, '2026-08-14', 'Terminal Bungurasih, Surabaya',  15, 15, 'penuh'),
  (3, 2, '2026-07-05', 'Stasiun Malang Baru',            12,  7, 'tersedia'),
  (4, 3, '2026-06-21', 'Alun-alun Garut',                20,  4, 'tersedia'),
  (5, 4, '2026-09-02', 'Hotel Malang',                   18,  0, 'tersedia');

INSERT INTO peserta (id, nama, whatsapp, email) VALUES
  (1, 'Budi Santoso',  '081234567890', 'budi@example.com'),
  (2, 'Siti Aminah',   '081298765432', 'siti@example.com'),
  (3, 'Andi Wijaya',   '081345678901', 'andi@example.com');

INSERT INTO pemesanan (id, jadwal_id, peserta_id, jumlah_kursi, status_bayar, lunas_pada) VALUES
  (1, 1, 1, 2, 'lunas',  '2026-05-02 10:15:00'),
  (2, 1, 2, 1, 'pending', NULL),
  (3, 3, 3, 3, 'lunas',  '2026-05-08 08:40:00');
