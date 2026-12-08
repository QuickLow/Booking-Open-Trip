import { useEffect, useState } from 'react'
import './App.css'
import Admin from './Admin.jsx'

const rupiah = (n) => 'Rp ' + n.toLocaleString('id-ID')

const tanggalPanjang = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

const FOTO = {
  'Gunung Rinjani': '/img/rinjani.jpg',
  'Gunung Semeru': '/img/semeru.jpg',
  'Gunung Papandayan': '/img/papandayan.jpg',
  'Gunung Bromo': '/img/hero.jpg',
}

// Nomor WhatsApp admin (format internasional tanpa +). Ganti di sini kalau nomor berubah.
const WA_ADMIN = '6281234567890'

const kosong = { nama: '', whatsapp: '', email: '', jumlah_kursi: 1 }

export default function App() {
  const [trips, setTrips] = useState([])
  const [adminView, setAdminView] = useState(false)
  const [memuat, setMemuat] = useState(true)
  const [gagal, setGagal] = useState('')
  const [jadwalDipilih, setJadwalDipilih] = useState(null)
  const [form, setForm] = useState(kosong)
  const [kirim, setKirim] = useState(false)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')
  const [cekForm, setCekForm] = useState({ id: '', whatsapp: '' })
  const [cekHasil, setCekHasil] = useState(null)
  const [cekError, setCekError] = useState('')
  const [cekLoading, setCekLoading] = useState(false)

  const muatTrips = async () => {
    try {
      const res = await fetch('/api/trips')
      if (!res.ok) throw new Error('API tidak merespons')
      setTrips(await res.json())
      setGagal('')
    } catch {
      setGagal('Gagal memuat data trip. Pastikan backend jalan: npm start di folder backend.')
    } finally {
      setMemuat(false)
    }
  }

  useEffect(() => { muatTrips() }, [])

  // Modal pesan: tutup dengan Escape, kunci scroll latar
  useEffect(() => {
    if (!jadwalDipilih) return
    const onKey = (e) => {
      if (e.key === 'Escape') { setJadwalDipilih(null); setError('') }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [jadwalDipilih])

  const ubah = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: name === 'jumlah_kursi' ? Number(value) : value }))
  }

  const pesan = async (e) => {
    e.preventDefault()
    setError('')
    setHasil(null)

    if (!form.nama.trim() || !form.whatsapp.trim()) {
      return setError('Nama dan WhatsApp wajib diisi.')
    }
    if (!Number.isInteger(form.jumlah_kursi) || form.jumlah_kursi < 1) {
      return setError('Jumlah kursi minimal 1.')
    }

    setKirim(true)
    try {
      const res = await fetch('/api/pemesanan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jadwal_id: jadwalDipilih.id, ...form }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Gagal memesan')

      setHasil({
        ...data,
        trip: jadwalDipilih.trip_nama,
        tanggal: jadwalDipilih.tanggal_berangkat,
        titik: jadwalDipilih.titik_kumpul,
        harga: jadwalDipilih.harga,
        nama: form.nama,
      })
      setForm(kosong)
      setJadwalDipilih(null)
      muatTrips()
    } catch (err) {
      setError(err.message)
    } finally {
      setKirim(false)
    }
  }

  // Semua jadwal jadi kartu (satu kartu = satu keberangkatan)
  const kartu = trips.flatMap((t) =>
    t.jadwal.map((j) => ({ ...j, trip_nama: t.nama, gunung: t.gunung, harga: t.harga })),
  )

  const bukaPesan = (j) => {
    if (j.status !== 'tersedia') return
    setJadwalDipilih(j)
    setError('')
    setHasil(null)
    setForm((f) => ({ ...f, jumlah_kursi: 1 }))
  }

  const totalBayar = hasil ? hasil.harga * hasil.jumlah_kursi : 0
  const waLink = hasil
    ? `https://wa.me/${WA_ADMIN}?text=` +
      encodeURIComponent(
        `Halo Admin Gunung Nusantara, saya sudah memesan dan mau konfirmasi pembayaran.\n\n` +
          `No. Pesanan: #${hasil.id}\n` +
          `Nama: ${hasil.nama}\n` +
          `Trip: ${hasil.trip}\n` +
          `Berangkat: ${tanggalPanjang(hasil.tanggal)}\n` +
          `Titik kumpul: ${hasil.titik}\n` +
          `Kursi: ${hasil.jumlah_kursi}\n` +
          `Total: ${rupiah(totalBayar)}\n\n` +
          `Mohon info metode pembayaran (transfer/QRIS).`,
      )
    : ''

  const cekPesanan = async (e) => {
    e.preventDefault()
    setCekError('')
    setCekHasil(null)
    setCekLoading(true)
    try {
      const res = await fetch(
        `/api/pemesanan/${encodeURIComponent(cekForm.id)}?whatsapp=${encodeURIComponent(cekForm.whatsapp)}`,
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Pesanan tidak ditemukan')
      setCekHasil(data)
    } catch (err) {
      setCekError(err.message)
    } finally {
      setCekLoading(false)
    }
  }

  const labelStatus = { pending: 'Menunggu pembayaran', lunas: 'Lunas', batal: 'Dibatalkan' }

  return (
    <>
      <nav className="navbar">
        <a className="nav-brand" href="#top"><img className="nav-logo" src="/img/logo.png" alt="" width="40" height="40" />Gunung Nusantara</a>
        <div className="nav-links">
          <a href="#trip">Trip</a>
          <a href="#cara-daftar">Cara Daftar</a>
          <a href="#testimoni">Testimoni</a>
          <a href="#kontak">Kontak</a>
        </div>
        <button className="nav-admin" onClick={() => { setAdminView(true); window.scrollTo(0, 0) }}>Admin</button>
      </nav>

      {adminView ? (
        <main className="admin-page">
          <Admin onKembali={() => { setAdminView(false); window.scrollTo(0, 0) }} />
        </main>
      ) : (
        <>
          <header className="hero" id="top">
            <img className="hero-photo" src="/img/hero.jpg" alt="Pegunungan berkabut" />
            <div className="hero-overlay" />
            <div className="hero-content">
              <p className="eyebrow">OPEN TRIP DARI MALANG</p>
              <h1>Pendakian Tanpa Ribet,<br />Kursi Terjamin.</h1>
              <p className="hero-sub">
                Pilih jadwal, pesan kursi, dan berangkat. Sisa kuota selalu real-time —
                tanpa chat bolak-balik.
              </p>
              <div className="hero-aksi">
                <a className="btn btn-accent" href="#trip">Lihat Jadwal</a>
                <a className="btn btn-ghost" href="#kontak">Konsultasi WhatsApp</a>
              </div>
              <p className="hero-trust">★ 4.9 · 2.400+ pendaki · 8 tahun beroperasi</p>
            </div>
          </header>

          <main>
            {hasil && (
              <div className="banner sukses banner-pesanan">
                <div>
                  <b>Pemesanan #{hasil.id} diterima.</b>
                  <p>
                    {hasil.trip} · {tanggalPanjang(hasil.tanggal)} · {hasil.jumlah_kursi} kursi ·{' '}
                    {rupiah(totalBayar)}
                  </p>
                  <p className="banner-note">
                    Status masih <b>pending</b>. Lanjutkan konfirmasi pembayaran ke admin lewat WhatsApp.
                  </p>
                </div>
                <a className="btn btn-primary" href={waLink} target="_blank" rel="noreferrer">
                  Konfirmasi via WhatsApp
                </a>
              </div>
            )}
            {memuat && <p className="pesan info">Memuat trip…</p>}
            {gagal && <p className="pesan error">{gagal}</p>}

            <section id="trip" className="section">
              <h2>Trip Populer</h2>
              <p className="section-sub">Jadwal terbaru dengan kuota real-time. Pilih yang cocok, langsung pesan.</p>

              <div className="grid-kartu">
                {kartu.map((j) => {
                  const sisa = j.sisa_kuota
                  const persen = Math.round((j.kuota_terisi / j.kuota_total) * 100)
                  const penuh = j.status !== 'tersedia'
                  return (
                    <article className={`kartu ${penuh ? 'kartu-penuh' : ''}`} key={j.id}>
                      <div className="kartu-foto">
                        <img src={FOTO[j.gunung] || '/img/hero.jpg'} alt={j.trip_nama} />
                        <span className={`badge ${penuh ? 'badge-merah' : 'badge-amber'}`}>
                          {j.status === 'batal' ? 'Dibatalkan' : penuh ? 'Penuh' : `Sisa ${sisa}`}
                        </span>
                      </div>
                      <div className="kartu-isi">
                        <h3>{j.trip_nama}</h3>
                        <p className="kartu-meta">{j.gunung} · {tanggalPanjang(j.tanggal_berangkat)}</p>
                        <p className="kartu-meta kecil">{j.titik_kumpul}</p>
                        <p className="kartu-harga">{rupiah(j.harga)} <span>per kursi</span></p>
                        <div className="bar" role="progressbar" aria-valuenow={persen} aria-valuemin="0" aria-valuemax="100">
                          <span className={persen >= 80 ? 'bar-isi bar-penuh' : 'bar-isi'} style={{ width: `${persen}%` }} />
                        </div>
                        <p className="kartu-sisa">{sisa} dari {j.kuota_total} kursi tersisa</p>
                        <button
                          className={penuh ? 'btn btn-mati' : 'btn btn-primary btn-lebar'}
                          disabled={penuh}
                          onClick={() => bukaPesan(j)}
                        >
                          {j.status === 'batal' ? 'Dibatalkan' : penuh ? 'Kuota Penuh' : 'Pesan'}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>

            <section id="cek" className="section cek-section">
              <h2>Cek Pesanan</h2>
              <p className="section-sub">
                Masukkan nomor pesanan dan WhatsApp yang dipakai saat memesan untuk melihat status.
              </p>

              <form className="cek-pesanan" onSubmit={cekPesanan}>
                <label>
                  Nomor pesanan
                  <input
                    name="id"
                    type="number"
                    min="1"
                    value={cekForm.id}
                    onChange={(e) => setCekForm((f) => ({ ...f, id: e.target.value }))}
                    placeholder="Contoh: 4"
                    required
                  />
                </label>
                <label>
                  WhatsApp
                  <input
                    name="whatsapp"
                    value={cekForm.whatsapp}
                    onChange={(e) => setCekForm((f) => ({ ...f, whatsapp: e.target.value }))}
                    placeholder="08xx xxxx xxxx"
                    required
                  />
                </label>
                <button type="submit" className="btn btn-primary" disabled={cekLoading}>
                  {cekLoading ? 'Mencari…' : 'Cek Status'}
                </button>
              </form>

              {cekError && <p className="pesan error">{cekError}</p>}

              {cekHasil && (
                <div className="cek-hasil">
                  <div>
                    <b>Pesanan #{cekHasil.id}</b>
                    <p>
                      {cekHasil.trip_nama} · {tanggalPanjang(cekHasil.tanggal_berangkat)} ·{' '}
                      {cekHasil.jumlah_kursi} kursi
                    </p>
                    <p>{cekHasil.titik_kumpul}</p>
                  </div>
                  <span className={`status ${cekHasil.status_bayar}`}>
                    {labelStatus[cekHasil.status_bayar] || cekHasil.status_bayar}
                  </span>
                </div>
              )}
            </section>

            <section id="cara-daftar" className="section">
              <h2>Cara Daftar</h2>
              <p className="section-sub">Tiga langkah, kursi langsung terkunci.</p>
              <div className="grid-3">
                {[
                  ['1', 'Pilih Jadwal', 'Lihat tanggal keberangkatan dan sisa kursi. Klik Pesan pada jadwal yang cocok.'],
                  ['2', 'Isi Data', 'Lengkapi nama, WhatsApp, dan jumlah kursi. Nomor pesanan langsung terbit.'],
                  ['3', 'Bayar & Konfirmasi', 'Transfer ke rekening admin, lalu konfirmasi lewat WhatsApp. Admin memverifikasi dan status berubah jadi lunas.'],
                ].map(([nomor, judul, isi]) => (
                  <div className="fitur" key={judul}>
                    <span className="fitur-ikon">{nomor}</span>
                    <div>
                      <h3>{judul}</h3>
                      <p>{isi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="kenapa" className="section">
              <h2>Kenapa Pilih Kami</h2>
              <p className="section-sub">Dipercaya ribuan pendaki dari kota-kota besar di Jawa.</p>
              <div className="grid-3">
                {[
                  ['Kuota Real-time', 'Kursi terkunci saat kamu pesan — tidak pernah overbooking.'],
                  ['Guide Berpengalaman', 'Pemandu lokal bersertifikat di setiap keberangkatan.'],
                  ['Bayar Fleksibel', 'DP dulu, pelunasan mendekati hari keberangkatan.'],
                ].map(([judul, isi]) => (
                  <div className="fitur" key={judul}>
                    <span className="fitur-ikon">✓</span>
                    <div>
                      <h3>{judul}</h3>
                      <p>{isi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="testimoni" className="section">
              <h2>Kata Mereka</h2>
              <div className="grid-3">
                {[
                  ['Rani Kusuma', 'Pendaki Rinjani', '"Kuotanya jelas, jadi tidak deg-degan kursi keburu habis. Pesan 5 menit langsung dapat nomor."'],
                  ['Dimas Pratama', 'Pendaki Semeru', '"Admin cepat balas dan status pembayaran transparan. Nggak perlu chat panjang."'],
                  ['Ayu Lestari', 'Pendaki Papandayan', '"Pertama kali naik gunung, guide-nya sabar dan itinerary jelas."'],
                ].map(([nama, peran, kutipan]) => (
                  <blockquote className="testi" key={nama}>
                    <p className="bintang">★★★★★</p>
                    <p>{kutipan}</p>
                    <footer><b>{nama}</b><span>{peran}</span></footer>
                  </blockquote>
                ))}
              </div>
            </section>

            <section className="cta" id="kontak">
              <div>
                <h2>Siap mendaki bareng kami?</h2>
                <p>Kuota langsung dicek, balasan cepat via WhatsApp.</p>
              </div>
              <a className="btn btn-accent" href="https://wa.me/6281234567890">Chat WhatsApp</a>
            </section>
          </main>

          <footer className="footer">
            <div className="footer-grid">
              <div>
                <h3>Gunung Nusantara Trip</h3>
                <p>Jl. Semeru No. 12, Malang, Jawa Timur</p>
                <p>Senin–Sabtu · 08.00–20.00 WIB</p>
              </div>
              <div>
                <p>WA 0812-3456-7890</p>
                <p>@gunungnusantara</p>
              </div>
            </div>
            <p className="footer-copy">© 2026 Gunung Nusantara Trip. Semua hak dilindungi.</p>
          </footer>
        </>
      )}

      {jadwalDipilih && (
        <div className="overlay" onClick={() => { setJadwalDipilih(null); setError('') }}>
          <form
            className="modal"
            onSubmit={pesan}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Form pemesanan"
          >
            <header className="modal-kepala">
              <div>
                <h2>Pesan: {jadwalDipilih.trip_nama}</h2>
                <p className="modal-meta">
                  {tanggalPanjang(jadwalDipilih.tanggal_berangkat)} · {jadwalDipilih.titik_kumpul} · sisa {jadwalDipilih.sisa_kuota} kursi
                </p>
              </div>
              <button type="button" className="modal-tutup" aria-label="Tutup"
                onClick={() => { setJadwalDipilih(null); setError('') }}>×</button>
            </header>

            {error && <p className="pesan error">{error}</p>}

            <div className="field-grid">
              <label>
                Nama lengkap *
                <input name="nama" value={form.nama} onChange={ubah} autoFocus required />
              </label>
              <label>
                WhatsApp *
                <input name="whatsapp" value={form.whatsapp} onChange={ubah} placeholder="08xx xxxx xxxx" required />
              </label>
            </div>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={ubah} />
            </label>
            <label>
              Jumlah kursi *
              <input
                name="jumlah_kursi" type="number" min="1"
                max={jadwalDipilih.sisa_kuota}
                value={form.jumlah_kursi} onChange={ubah} required
              />
            </label>

            <div className="modal-ringkas">
              <span>{form.jumlah_kursi || 0} kursi × {rupiah(jadwalDipilih.harga)}</span>
              <b>{rupiah((form.jumlah_kursi || 0) * jadwalDipilih.harga)}</b>
            </div>

            <div className="aksi modal-aksi">
              <button type="button" className="btn btn-kosong"
                onClick={() => { setJadwalDipilih(null); setError('') }}>Batal</button>
              <button type="submit" className="btn btn-primary" disabled={kirim}>
                {kirim ? 'Mengirim…' : 'Buat Pemesanan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
