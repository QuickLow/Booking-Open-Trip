import { useEffect, useState } from 'react'

export default function Admin({ onKembali }) {
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('pemesanan')
  const [pemesanan, setPemesanan] = useState([])
  const [jadwal, setJadwal] = useState([])
  const [kuotaBaru, setKuotaBaru] = useState({})

  const api = async (url, opt = {}) => {
    const res = await fetch(url, {
      ...opt,
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token, ...opt.headers },
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error || 'Gagal memuat data')
    return data
  }

  const muat = async () => {
    try {
      const [ps, js] = await Promise.all([api('/api/admin/pemesanan'), api('/api/admin/jadwal')])
      setPemesanan(ps)
      setJadwal(js)
      setKuotaBaru(Object.fromEntries(js.map((j) => [j.id, j.kuota_total])))
      setError('')
    } catch (e) {
      setError(e.message)
      setToken('')
    }
  }

  useEffect(() => { if (token) muat() }, [token])

  const login = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setToken(data.token)
      setPassword('')
    } catch (err) {
      setError(err.message)
    }
  }

  const ubahStatus = async (id, status_bayar) => {
    try {
      await api(`/api/admin/pemesanan/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status_bayar }),
      })
      muat()
    } catch (e) {
      setError(e.message)
    }
  }

  const simpanKuota = async (id) => {
    try {
      await api(`/api/admin/jadwal/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ kuota_total: Number(kuotaBaru[id]) }),
      })
      muat()
    } catch (e) {
      setError(e.message)
    }
  }

  if (!token) {
    return (
      <div className="login-wrap">
        <form className="login-kartu" onSubmit={login}>
          <span className="login-ikon">🔒</span>
          <h2>Masuk sebagai Admin</h2>
          <p className="login-sub">Kelola pemesanan dan kuota jadwal.</p>
          {error && <p className="pesan error">{error}</p>}
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button type="submit" className="btn btn-primary btn-lebar">Masuk</button>
          <p className="login-hint">Password default: admin123</p>
          <button type="button" className="btn btn-kosong btn-lebar" onClick={onKembali}>Kembali</button>
        </form>
      </div>
    )
  }

  const total = pemesanan.length
  const menunggu = pemesanan.filter((p) => p.status_bayar === 'pending').length
  const lunas = pemesanan.filter((p) => p.status_bayar === 'lunas').length
  const kursi = pemesanan.filter((p) => p.status_bayar !== 'batal').reduce((n, p) => n + p.jumlah_kursi, 0)

  return (
    <>
      <header className="admin-head">
        <div>
          <h1>Panel Admin</h1>
          <p className="section-sub">Kelola pemesanan peserta dan status pembayaran.</p>
        </div>
        <div className="admin-aksi">
          <div className="segmented">
            <button className={tab === 'pemesanan' ? 'aktif' : ''} onClick={() => setTab('pemesanan')}>Pemesanan</button>
            <button className={tab === 'kuota' ? 'aktif' : ''} onClick={() => setTab('kuota')}>Kuota Jadwal</button>
          </div>
          <button className="btn btn-kosong" onClick={() => setToken('')}>Keluar</button>
          <button className="btn btn-kosong" onClick={onKembali}>Kembali</button>
        </div>
      </header>

      {error && <p className="pesan error">{error}</p>}

      {tab === 'pemesanan' ? (
        <>
          <div className="stat-grid">
            <div className="stat"><span>Total Pemesanan</span><b>{total}</b><small>bulan ini</small></div>
            <div className="stat"><span>Menunggu Pembayaran</span><b>{menunggu}</b><small>perlu ditindak</small></div>
            <div className="stat"><span>Lunas</span><b>{lunas}</b><small>terverifikasi</small></div>
            <div className="stat"><span>Kursi Terjual</span><b>{kursi}</b><small>dari {jadwal.length} jadwal</small></div>
          </div>

          <div className="tabel-kartu">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Peserta</th><th>Trip</th><th>Berangkat</th>
                  <th>Kursi</th><th>Status</th><th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pemesanan.map((p) => (
                  <tr key={p.id}>
                    <td className="num">{p.id}</td>
                    <td>
                      <b>{p.nama}</b>
                      <small>{p.whatsapp}</small>
                    </td>
                    <td>{p.trip_nama}</td>
                    <td>{p.tanggal_berangkat}</td>
                    <td>{p.jumlah_kursi}</td>
                    <td><span className={`status ${p.status_bayar}`}>{p.status_bayar}</span></td>
                    <td>
                      <select value={p.status_bayar} onChange={(e) => ubahStatus(p.id, e.target.value)}>
                        <option value="pending">pending</option>
                        <option value="lunas">lunas</option>
                        <option value="batal">batal</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {pemesanan.length === 0 && (
                  <tr><td colSpan="7" className="kosong">Belum ada pemesanan.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="nota">
            <b>Kuota total tidak bisa dikurangi di bawah jumlah kursi yang sudah terisi.</b>
            <p>Sistem menolak perubahan dan menampilkan pesan error — mencegah overbooking.</p>
          </div>

          <div className="tabel-kartu">
            <table>
              <thead>
                <tr>
                  <th>Trip / Tanggal</th><th>Kuota Terisi</th><th>Status</th>
                  <th>Kuota Total</th><th>Simpan</th><th>Sisa</th>
                </tr>
              </thead>
              <tbody>
                {jadwal.map((j) => {
                  const persen = Math.round((j.kuota_terisi / j.kuota_total) * 100)
                  return (
                    <tr key={j.id}>
                      <td>
                        <b>{j.trip_nama}</b>
                        <small>{j.tanggal_berangkat} · {j.titik_kumpul}</small>
                      </td>
                      <td>
                        <b>{j.kuota_terisi}/{j.kuota_total}</b>
                        <div className="bar bar-kecil" role="progressbar" aria-valuenow={persen} aria-valuemin="0" aria-valuemax="100">
                          <span className={persen >= 80 ? 'bar-isi bar-penuh' : 'bar-isi'} style={{ width: `${persen}%` }} />
                        </div>
                      </td>
                      <td><span className={`status ${j.status}`}>{j.status}</span></td>
                      <td>
                        <input
                          type="number" min="1" className="input-kuota"
                          value={kuotaBaru[j.id] ?? j.kuota_total}
                          onChange={(e) => setKuotaBaru((k) => ({ ...k, [j.id]: e.target.value }))}
                        />
                      </td>
                      <td><button className="btn btn-primary btn-kecil" onClick={() => simpanKuota(j.id)}>Simpan</button></td>
                      <td className="muted">{j.sisa_kuota} kursi</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  )
}
