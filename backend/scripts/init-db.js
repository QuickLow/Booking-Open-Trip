// Inisialisasi database SQLite lokal.
// Pakai: node scripts/init-db.js  (dari folder backend)
// Aman dijalankan berulang: skema pakai IF NOT EXISTS, seed pakai DELETE dulu.

const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const DB_PATH = path.join(__dirname, '..', 'data', 'app.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');

const run = (file) =>
  db.exec(fs.readFileSync(path.join(__dirname, '..', 'db', file), 'utf8'));

run('schema.sql');

// Seed ulang bersih supaya id deterministik (aman dijalankan berulang)
db.exec('DELETE FROM pemesanan; DELETE FROM peserta; DELETE FROM jadwal; DELETE FROM trip;');

run('seed.sql');

const jumlah = (tabel) => db.prepare(`SELECT COUNT(*) AS n FROM ${tabel}`).get().n;
console.log(`Database siap: ${DB_PATH}`);
console.log(`  trip=${jumlah('trip')} jadwal=${jumlah('jadwal')} peserta=${jumlah('peserta')} pemesanan=${jumlah('pemesanan')}`);
