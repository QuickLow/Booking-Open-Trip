// API booking open trip Gunung Nusantara — Cloudflare Worker + D1.
// Deploy: wrangler deploy. Lokal: wrangler dev.
// Versi Express/SQLite tetap ada di backend/ untuk pengembangan lokal.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })

const enc = new TextEncoder()

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

const fromB64url = (s) =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) =>
    c.charCodeAt(0),
  )

// --- Token admin stateless (HMAC), pengganti Set in-memory ---
const TOKEN_TTL = 8 * 60 * 60

const hmacKey = (env) =>
  crypto.subtle.importKey(
    'raw',
    enc.encode(env.ADMIN_TOKEN_SECRET || env.ADMIN_PASSWORD || 'admin123'),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )

async function buatToken(env) {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(String(exp)))
  return `${exp}.${b64url(sig)}`
}

async function tokenValid(env, token) {
  if (!token) return false
  const [exp, sig] = String(token).split('.')
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false
  try {
    return await crypto.subtle.verify('HMAC', await hmacKey(env), fromB64url(sig), enc.encode(exp))
  } catch {
    return false
  }
}

const normalWa = (v) => {
  let d = String(v || '').replace(/\D/g, '')
  if (d.startsWith('62')) d = '0' + d.slice(2)
  return d
}

// --- Endpoint ---

async function daftarTrip(env) {
  const trips = (await env.DB.prepare('SELECT * FROM trip ORDER BY id').all()).results
  const jadwal = (
    await env.DB.prepare(
      'SELECT *, (kuota_total - kuota_terisi) AS sisa_kuota FROM jadwal ORDER BY tanggal_berangkat',
    ).all()
  ).results
  return json(
    trips.map((t) => ({ ...t, jadwal: jadwal.filter((j) => j.trip_id === t.id) })),
  )
}

async function detailJadwal(env, id) {
  const row = await env.DB.prepare(
    `SELECT j.*, t.nama AS trip_nama, t.gunung, t.harga, t.deskripsi,
            (j.kuota_total - j.kuota_terisi) AS sisa_kuota
     FROM jadwal j JOIN trip t ON t.id = j.trip_id
     WHERE j.id = ?`,
  )
    .bind(id)
    .first()
  if (!row) return json({ error: 'Jadwal tidak ditemukan' }, 404)
  return json(row)
}

async function buatPemesanan(req, env) {
  const body = await req.json().catch(() => null)
  const { jadwal_id, nama, whatsapp, email, jumlah_kursi } = body || {}

  if (!nama || !whatsapp || !Number.isInteger(jumlah_kursi) || jumlah_kursi < 1) {
    return json({ error: 'nama, whatsapp, jumlah_kursi (>0) wajib diisi' }, 400)
  }

  const jadwal = await env.DB.prepare('SELECT * FROM jadwal WHERE id = ?').bind(jadwal_id).first()
  if (!jadwal) return json({ error: 'Jadwal tidak ditemukan' }, 404)
  if (jadwal.status === 'batal') return json({ error: 'Jadwal dibatalkan' }, 409)

  // Satu statement bersyarat = atomik. Ini pengganti BEGIN IMMEDIATE.
  const update = await env.DB.prepare(
    `UPDATE jadwal SET
       kuota_terisi = kuota_terisi + ?,
       status = CASE WHEN kuota_terisi + ? >= kuota_total THEN 'penuh' ELSE status END
     WHERE id = ? AND kuota_terisi + ? <= kuota_total AND status != 'batal'`,
  )
    .bind(jumlah_kursi, jumlah_kursi, jadwal_id, jumlah_kursi)
    .run()

  if (!update.meta.changes) {
    return json(
      { error: 'Kuota tidak mencukupi', sisa_kuota: jadwal.kuota_total - jadwal.kuota_terisi },
      409,
    )
  }

  try {
    const peserta = await env.DB.prepare('INSERT INTO peserta (nama, whatsapp, email) VALUES (?, ?, ?)')
      .bind(nama, whatsapp, email || null)
      .run()

    const pesanan = await env.DB.prepare(
      'INSERT INTO pemesanan (jadwal_id, peserta_id, jumlah_kursi) VALUES (?, ?, ?)',
    )
      .bind(jadwal_id, peserta.meta.last_row_id, jumlah_kursi)
      .run()

    const sisa = await env.DB.prepare('SELECT kuota_total - kuota_terisi AS sisa FROM jadwal WHERE id = ?')
      .bind(jadwal_id)
      .first()

    return json(
      {
        id: pesanan.meta.last_row_id,
        jadwal_id,
        peserta_id: peserta.meta.last_row_id,
        jumlah_kursi,
        status_bayar: 'pending',
        sisa_kuota: sisa.sisa,
      },
      201,
    )
  } catch (e) {
    // shortcut: D1 tanpa transaksi interaktif. Kembalikan kursi bila insert gagal.
    // Baris peserta yatim bisa tersisa; bersihkan manual bila perlu.
    await env.DB.prepare(
      `UPDATE jadwal SET
         kuota_terisi = MAX(kuota_terisi - ?, 0),
         status = CASE WHEN status = 'penuh' AND kuota_terisi - ? < kuota_total
                       THEN 'tersedia' ELSE status END
       WHERE id = ?`,
    )
      .bind(jumlah_kursi, jumlah_kursi, jadwal_id)
      .run()
    return json({ error: 'Gagal membuat pemesanan: ' + e.message }, 500)
  }
}

async function cekPemesanan(env, id, waParam) {
  const wa = normalWa(waParam)
  if (!Number.isInteger(id) || !wa) {
    return json({ error: 'Nomor pesanan dan WhatsApp wajib diisi' }, 400)
  }

  const p = await env.DB.prepare(
    `SELECT p.id, p.jumlah_kursi, p.status_bayar, p.dibuat_pada, p.lunas_pada,
            ps.whatsapp, t.nama AS trip_nama, j.tanggal_berangkat, j.titik_kumpul
     FROM pemesanan p
     JOIN peserta ps ON ps.id = p.peserta_id
     JOIN jadwal j ON j.id = p.jadwal_id
     JOIN trip t ON t.id = j.trip_id
     WHERE p.id = ?`,
  )
    .bind(id)
    .first()

  if (!p || normalWa(p.whatsapp) !== wa) {
    return json({ error: 'Pesanan tidak ditemukan. Cek nomor pesanan dan WhatsApp.' }, 404)
  }

  const { whatsapp, ...data } = p
  return json(data)
}

async function loginAdmin(req, env) {
  const body = await req.json().catch(() => null)
  const lokal = ['localhost', '127.0.0.1', '::1'].includes(new URL(req.url).hostname)
  // Jangan pernah pakai password default di domain publik.
  if (!env.ADMIN_PASSWORD && !lokal) {
    return json({ error: 'ADMIN_PASSWORD belum diset di server' }, 503)
  }
  if ((body || {}).password !== (env.ADMIN_PASSWORD || 'admin123')) {
    return json({ error: 'Password salah' }, 401)
  }
  return json({ token: await buatToken(env) })
}

async function daftarPemesanan(env) {
  const rows = await env.DB.prepare(
    `SELECT p.id, p.jumlah_kursi, p.status_bayar, p.dibuat_pada, p.lunas_pada,
            ps.nama, ps.whatsapp,
            j.id AS jadwal_id, j.tanggal_berangkat,
            t.nama AS trip_nama
     FROM pemesanan p
     JOIN peserta ps ON ps.id = p.peserta_id
     JOIN jadwal  j  ON j.id  = p.jadwal_id
     JOIN trip    t  ON t.id  = j.trip_id
     ORDER BY p.dibuat_pada DESC`,
  ).all()
  return json(rows.results)
}

async function ubahStatusPemesanan(req, env, id) {
  const body = await req.json().catch(() => null)
  const status_bayar = (body || {}).status_bayar
  if (!['pending', 'lunas', 'batal'].includes(status_bayar)) {
    return json({ error: 'status_bayar tidak valid' }, 400)
  }

  const p = await env.DB.prepare('SELECT * FROM pemesanan WHERE id = ?').bind(id).first()
  if (!p) return json({ error: 'Pemesanan tidak ditemukan' }, 404)
  if (p.status_bayar === status_bayar) return json({ ok: true, status_bayar })

  const ubahPesanan = env.DB.prepare(
    `UPDATE pemesanan SET
       status_bayar = ?,
       lunas_pada = CASE WHEN ? = 'lunas' THEN CURRENT_TIMESTAMP ELSE lunas_pada END
     WHERE id = ?`,
  ).bind(status_bayar, status_bayar, p.id)

  if (status_bayar === 'batal') {
    // Kembalikan kursi + ubah status pesanan dalam satu batch atomik.
    await env.DB.batch([
      env.DB.prepare(
        `UPDATE jadwal SET
           kuota_terisi = MAX(kuota_terisi - ?, 0),
           status = CASE WHEN status = 'penuh' AND kuota_terisi - ? < kuota_total
                         THEN 'tersedia' ELSE status END
         WHERE id = ?`,
      ).bind(p.jumlah_kursi, p.jumlah_kursi, p.jadwal_id),
      ubahPesanan,
    ])
    return json({ ok: true, status_bayar })
  }

  if (p.status_bayar === 'batal') {
    const u = await env.DB.prepare(
      `UPDATE jadwal SET
         kuota_terisi = kuota_terisi + ?,
         status = CASE WHEN kuota_terisi + ? >= kuota_total THEN 'penuh' ELSE status END
       WHERE id = ? AND kuota_terisi + ? <= kuota_total`,
    )
      .bind(p.jumlah_kursi, p.jumlah_kursi, p.jadwal_id, p.jumlah_kursi)
      .run()

    if (!u.meta.changes) {
      return json({ error: 'Kuota sudah penuh, tidak bisa mengaktifkan pemesanan' }, 409)
    }
  }

  await ubahPesanan.run()
  return json({ ok: true, status_bayar })
}

async function daftarJadwal(env) {
  const rows = await env.DB.prepare(
    `SELECT j.*, t.nama AS trip_nama, (j.kuota_total - j.kuota_terisi) AS sisa_kuota
     FROM jadwal j JOIN trip t ON t.id = j.trip_id
     ORDER BY j.tanggal_berangkat`,
  ).all()
  return json(rows.results)
}

async function ubahKuota(req, env, id) {
  const body = await req.json().catch(() => null)
  const kuota_total = (body || {}).kuota_total
  if (!Number.isInteger(kuota_total) || kuota_total < 1) {
    return json({ error: 'kuota_total wajib angka > 0' }, 400)
  }

  const j = await env.DB.prepare('SELECT * FROM jadwal WHERE id = ?').bind(id).first()
  if (!j) return json({ error: 'Jadwal tidak ditemukan' }, 404)
  if (kuota_total < j.kuota_terisi) {
    return json(
      { error: `Kuota total tidak boleh kurang dari yang sudah terisi (${j.kuota_terisi})` },
      409,
    )
  }

  await env.DB.prepare(
    `UPDATE jadwal SET
       kuota_total = ?,
       status = CASE WHEN status = 'batal' THEN 'batal'
                     WHEN ? <= kuota_terisi THEN 'penuh'
                     ELSE 'tersedia' END
     WHERE id = ?`,
  )
    .bind(kuota_total, kuota_total, j.id)
    .run()

  return json({ ok: true, kuota_total })
}

// --- Router ---

async function api(request, env) {
  const url = new URL(request.url)
  const { pathname } = url
  const method = request.method
  const admin = await tokenValid(env, request.headers.get('x-admin-token'))

  if (method === 'GET' && pathname === '/api/trips') return daftarTrip(env)
  if (method === 'GET' && pathname.startsWith('/api/jadwal/')) {
    return detailJadwal(env, Number(pathname.split('/').pop()))
  }
  if (method === 'POST' && pathname === '/api/pemesanan') return buatPemesanan(request, env)
  if (method === 'GET' && /^\/api\/pemesanan\/\d+$/.test(pathname)) {
    return cekPemesanan(env, Number(pathname.split('/').pop()), url.searchParams.get('whatsapp'))
  }

  if (method === 'POST' && pathname === '/api/admin/login') return loginAdmin(request, env)

  if (pathname.startsWith('/api/admin/') && !admin) {
    return json({ error: 'Belum login sebagai admin' }, 401)
  }
  if (method === 'GET' && pathname === '/api/admin/pemesanan') return daftarPemesanan(env)
  if (method === 'PATCH' && /^\/api\/admin\/pemesanan\/\d+$/.test(pathname)) {
    return ubahStatusPemesanan(request, env, Number(pathname.split('/').pop()))
  }
  if (method === 'GET' && pathname === '/api/admin/jadwal') return daftarJadwal(env)
  if (method === 'PATCH' && /^\/api\/admin\/jadwal\/\d+$/.test(pathname)) {
    return ubahKuota(request, env, Number(pathname.split('/').pop()))
  }

  return json({ error: 'Endpoint tidak ditemukan' }, 404)
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)

    if (pathname.startsWith('/api/')) {
      try {
        return await api(request, env)
      } catch (e) {
        return json({ error: 'Kesalahan server: ' + e.message }, 500)
      }
    }

    return env.ASSETS.fetch(request)
  },
}
