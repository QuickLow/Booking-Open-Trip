// Desain panel admin — ditambahkan ke landing.figcraft
// Jalankan: node assets/gen-admin.js  → assets/admin.json

const C = {
  brand900: '#0F5132',
  brand700: '#1B7A43',
  brand100: '#DCFCE7',
  accent: '#F59E0B',
  bg: '#FAFAF9',
  surface: '#FFFFFF',
  text: '#1F2937',
  muted: '#6B7280',
  border: '#E5E7EB',
  danger: '#DC2626',
}

const text = (name, t, x, y, size, weight, color, opts = {}) => ({
  type: 'text',
  name,
  text: t,
  x,
  y,
  props: {
    fontFamily: opts.font || 'Inter',
    fontSize: size,
    fontWeight: weight,
    fills: [color],
    ...(opts.width ? { width: opts.width, textAutoResize: 'height' } : {}),
    ...(opts.align ? { textAlign: opts.align } : {}),
    ...(opts.lineHeight ? { lineHeight: opts.lineHeight } : {}),
    ...(opts.opacity !== undefined ? { opacity: opts.opacity } : {}),
  },
})

const rect = (name, x, y, w, h, opts = {}) => ({
  type: 'rectangle',
  name,
  x,
  y,
  width: w,
  height: h,
  props: {
    fills: opts.fill ? [opts.fill] : [],
    ...(opts.radius !== undefined ? { cornerRadius: opts.radius } : {}),
    ...(opts.stroke ? { strokes: [opts.stroke], strokeWeight: 1 } : {}),
    ...(opts.opacity !== undefined ? { opacity: opts.opacity } : {}),
  },
})

const frame = (name, x, y, w, h, children, opts = {}) => ({
  type: 'frame',
  name,
  x,
  y,
  width: w,
  height: h,
  props: {
    fills: opts.fill ? [opts.fill] : [],
    ...(opts.radius !== undefined ? { cornerRadius: opts.radius } : {}),
    ...(opts.stroke ? { strokes: [opts.stroke], strokeWeight: 1 } : {}),
  },
  children,
})

const pill = (name, label, x, y, w, bg, fg) =>
  frame(name, x, y, w, 26, [
    rect(name + ' BG', 0, 0, w, 26, { fill: bg, radius: 999 }),
    text(name + ' Text', label, 0, 4, 11, 600, fg, { width: w, align: 'center' }),
  ])

const nav = (active) => frame('Navbar', 0, 0, 1440, 64, [
  rect('Navbar BG', 0, 0, 1440, 64, { fill: C.brand900 }),
  text('Navbar Brand', 'Gunung Nusantara', 64, 21, 17, 600, '#FFFFFF', { font: 'Poppins' }),
  text('Navbar Links', 'Trip          Cara Daftar          FAQ          Kontak', 800, 25, 13, 500, '#FFFFFF', { opacity: 0.8 }),
  frame('Navbar Admin', 1280, 16, 96, 32, [
    rect('Navbar Admin BG', 0, 0, 96, 32, { fill: '#FFFFFF1A', radius: 8, stroke: '#FFFFFF55' }),
    text('Navbar Admin Label', 'Admin', 0, 7, 13, 600, '#FFFFFF', { width: 96, align: 'center' }),
  ]),
])

const tab = (label, active, x, w) =>
  frame('Tab ' + label, x, 0, w, 40, [
    rect('Tab BG ' + label, 0, 0, w, 40, { fill: active ? C.brand700 : C.surface, radius: 9, stroke: active ? undefined : C.border }),
    text('Tab Label ' + label, label, 0, 10, 14, active ? 600 : 500, active ? '#FFFFFF' : C.muted, { width: w, align: 'center' }),
  ])

const header = (title, sub, activeTab) =>
  frame('Header', 0, 64, 1440, 132, [
    text('Header Title', title, 64, 34, 30, 700, C.text, { font: 'Poppins' }),
    text('Header Sub', sub, 64, 78, 14, 400, C.muted),
    frame('Segmented', 900, 46, 380, 40, [
      tab('Pemesanan', activeTab === 'pemesanan', 0, 170),
      tab('Kuota Jadwal', activeTab === 'kuota', 180, 200),
    ]),
    frame('Logout', 1304, 46, 96, 40, [
      rect('Logout BG', 0, 0, 96, 40, { fill: C.surface, radius: 9, stroke: C.border }),
      text('Logout Label', 'Keluar', 0, 10, 14, 500, C.muted, { width: 96, align: 'center' }),
    ]),
  ])

const stat = (label, value, trend, x) =>
  frame('Stat ' + label, x, 0, 310, 96, [
    rect('Stat BG ' + label, 0, 0, 310, 96, { fill: C.surface, radius: 14, stroke: C.border }),
    text('Stat Label ' + label, label, 20, 18, 12, 500, C.muted),
    text('Stat Value ' + label, value, 20, 40, 26, 700, C.text, { font: 'Poppins' }),
    text('Stat Trend ' + label, trend, 20, 72, 11, 500, C.muted),
  ])

const stats = frame('Stats', 0, 212, 1440, 96, [
  stat('Total Pemesanan', '24', 'bulan ini', 64),
  stat('Menunggu Pembayaran', '6', 'perlu ditindak', 406),
  stat('Lunas', '16', 'terverifikasi', 748),
  stat('Kursi Terjual', '87', 'dari 5 jadwal', 1090),
])

const COL = { no: 88, nama: 168, trip: 452, berangkat: 664, kursi: 828, status: 916, aksi: 1076 }

const row = (y, no, nama, wa, trip, tgl, kursi, status) => {
  const colors = {
    lunas: [C.brand100, C.brand700],
    pending: ['#FEF3C7', '#B45309'],
    batal: ['#FDE8E8', C.danger],
  }
  const [bg, fg] = colors[status]
  return frame('Row ' + no, 0, y, 1312, 64, [
    rect('Row BG ' + no, 0, 0, 1312, 64, { fill: C.surface }),
    text('Row No ' + no, String(no), COL.no, 22, 13, 500, C.muted),
    text('Row Nama ' + no, nama, COL.nama, 14, 14, 600, C.text),
    text('Row WA ' + no, wa, COL.nama, 34, 12, 400, C.muted),
    text('Row Trip ' + no, trip, COL.trip, 22, 13, 400, C.text),
    text('Row Tgl ' + no, tgl, COL.berangkat, 22, 13, 400, C.text),
    text('Row Kursi ' + no, String(kursi), COL.kursi, 22, 13, 500, C.text),
    pill('Row Status ' + no, status, COL.status, 19, 96, bg, fg),
    frame('Row Select ' + no, COL.aksi, 14, 132, 36, [
      rect('Row Select BG ' + no, 0, 0, 132, 36, { fill: C.surface, radius: 8, stroke: C.border }),
      text('Row Select Text ' + no, status, 12, 9, 13, 500, C.text),
      text('Row Select Caret ' + no, '▾', 108, 8, 13, 500, C.muted),
    ]),
  ])
}

const tableHeader = frame('Table Head', 0, 0, 1312, 48, [
  rect('Table Head BG', 0, 0, 1312, 48, { fill: '#F9FAFB' }),
  text('TH No', '#', COL.no, 16, 12, 600, C.muted),
  text('TH Peserta', 'PESERTA', COL.nama, 16, 12, 600, C.muted),
  text('TH Trip', 'TRIP', COL.trip, 16, 12, 600, C.muted),
  text('TH Berangkat', 'BERANGKAT', COL.berangkat, 16, 12, 600, C.muted),
  text('TH Kursi', 'KURSI', COL.kursi, 16, 12, 600, C.muted),
  text('TH Status', 'STATUS', COL.status, 16, 12, 600, C.muted),
  text('TH Aksi', 'AKSI', COL.aksi, 16, 12, 600, C.muted),
])

const pemesananTable = frame('Table Pemesanan', 64, 336, 1312, 48 + 5 * 64, [
  rect('Table BG', 0, 0, 1312, 48 + 5 * 64, { fill: C.surface, radius: 16, stroke: C.border }),
  tableHeader,
  row(48, 24, 'Cek Modal', '0812-0000-1111', 'Rinjani 3H2M', '10 Jul 2026', 2, 'pending'),
  row(112, 1, 'Budi Santoso', '0812-3456-7890', 'Rinjani 3H2M', '10 Jul 2026', 2, 'lunas'),
  row(176, 2, 'Siti Aminah', '0812-9876-5432', 'Rinjani 3H2M', '10 Jul 2026', 1, 'pending'),
  row(240, 3, 'Andi Wijaya', '0813-4567-8901', 'Semeru 2H1M', '05 Jul 2026', 3, 'batal'),
  row(304, 4, 'Dewi Lestari', '0857-1111-2222', 'Papandayan 1H', '21 Jun 2026', 2, 'lunas'),
])

const adminPemesanan = {
  command: 'node.create',
  params: {
    type: 'frame',
    name: 'Desktop — Admin Pemesanan',
    x: 2000,
    y: 0,
    width: 1440,
    height: 900,
    props: { fills: [C.bg] },
    children: [
      nav(),
      header('Panel Admin', 'Kelola pemesanan peserta dan status pembayaran.', 'pemesanan'),
      stats,
      pemesananTable,
    ],
  },
}

/* ---------- Admin: tab kuota ---------- */
const kRow = (y, trip, tgl, terisi, total, status, shape) => {
  const w = 220
  const fillW = Math.round((terisi / total) * w)
  return frame('KRow ' + trip, 0, y, 1312, 72, [
    rect('KRow BG ' + trip, 0, 0, 1312, 72, { fill: C.surface }),
    text('KRow Trip ' + trip, trip, 88, 16, 14, 600, C.text),
    text('KRow Tgl ' + trip, tgl, 88, 38, 12, 400, C.muted),
    text('KRow Terisi ' + trip, `${terisi}/${total}`, 452, 16, 14, 600, C.text),
    rect('KRow Bar Track ' + trip, 452, 42, w, 7, { fill: C.border, radius: 4 }),
    rect('KRow Bar Fill ' + trip, 452, 42, Math.max(fillW, 7), 7, { fill: terisi / total >= 0.8 ? C.danger : C.brand700, radius: 4 }),
    pill('KRow Status ' + trip, status, 716, 23, 96, status === 'penuh' ? '#FDE8E8' : C.brand100, status === 'penuh' ? C.danger : C.brand700),
    frame('KRow Input ' + trip, 860, 18, 120, 38, [
      rect('KRow Input BG ' + trip, 0, 0, 120, 38, { fill: C.surface, radius: 8, stroke: C.border }),
      text('KRow Input Value ' + trip, String(total), 12, 10, 13, 500, C.text),
    ]),
    frame('KRow Simpan ' + trip, 1000, 18, 120, 38, [
      rect('KRow Simpan BG ' + trip, 0, 0, 120, 38, { fill: C.brand700, radius: 8 }),
      text('KRow Simpan Label ' + trip, 'Simpan', 0, 10, 13, 600, '#FFFFFF', { width: 120, align: 'center' }),
    ]),
    text('KRow Sisa ' + trip, `${total - terisi} kursi tersisa`, 1140, 26, 12, 400, C.muted),
  ])
}

const kuotaTable = frame('Table Kuota', 64, 336, 1312, 64 + 5 * 72, [
  rect('Kuota BG', 0, 0, 1312, 64 + 5 * 72, { fill: C.surface, radius: 16, stroke: C.border }),
  frame('Kuota Head', 0, 0, 1312, 64, [
    rect('Kuota Head BG', 0, 0, 1312, 64, { fill: '#F9FAFB' }),
    text('KTH Trip', 'TRIP / TANGGAL', 88, 24, 12, 600, C.muted),
    text('KTH Terisi', 'KUOTA TERISI', 452, 24, 12, 600, C.muted),
    text('KTH Status', 'STATUS', 716, 24, 12, 600, C.muted),
    text('KTH Total', 'KUOTA TOTAL', 860, 24, 12, 600, C.muted),
  ]),
  kRow(64, 'Rinjani 3H2M', '10 Jul 2026 · Terminal Bungurasih', 11, 15, 'tersedia'),
  kRow(136, 'Rinjani 3H2M', '14 Agu 2026 · Terminal Bungurasih', 15, 15, 'penuh'),
  kRow(208, 'Semeru 2H1M', '05 Jul 2026 · Stasiun Malang Baru', 7, 12, 'tersedia'),
  kRow(280, 'Papandayan 1H', '21 Jun 2026 · Alun-alun Garut', 4, 20, 'tersedia'),
  kRow(352, 'Bromo Sunrise 2D', '02 Sep 2026 · Hotel Malang', 0, 18, 'tersedia'),
])

const adminKuota = {
  command: 'node.create',
  params: {
    type: 'frame',
    name: 'Desktop — Admin Kuota',
    x: 3500,
    y: 0,
    width: 1440,
    height: 900,
    props: { fills: [C.bg] },
    children: [
      nav(),
      header('Panel Admin', 'Kelola pemesanan peserta dan status pembayaran.', 'kuota'),
      frame('Kuota Note', 64, 212, 1312, 76, [
        rect('Kuota Note BG', 0, 0, 1312, 76, { fill: '#FFFBEB', radius: 12, stroke: '#FDE68A' }),
        text('Kuota Note Title', 'Kuota total tidak bisa dikurangi di bawah jumlah kursi yang sudah terisi.', 24, 16, 13, 600, '#92400E'),
        text('Kuota Note Body', 'Sistem menolak perubahan dan menampilkan pesan error — mencegah overbooking.', 24, 40, 12, 400, '#B45309'),
      ]),
      kuotaTable,
    ],
  },
}

/* ---------- Login ---------- */
const login = {
  command: 'node.create',
  params: {
    type: 'frame',
    name: 'Desktop — Admin Login',
    x: 5000,
    y: 0,
    width: 1440,
    height: 900,
    props: { fills: [C.bg] },
    children: [
      nav(),
      frame('Login Card', 460, 220, 520, 400, [
        rect('Login Card BG', 0, 0, 520, 400, { fill: C.surface, radius: 20, stroke: C.border }),
        rect('Login Icon BG', 232, 40, 56, 56, { fill: C.brand100, radius: 28 }),
        text('Login Icon', '🔒', 232, 52, 22, 400, C.brand700, { width: 56, align: 'center' }),
        text('Login Title', 'Masuk sebagai Admin', 0, 116, 22, 700, C.text, { font: 'Poppins', width: 520, align: 'center' }),
        text('Login Sub', 'Kelola pemesanan dan kuota jadwal.', 0, 152, 13, 400, C.muted, { width: 520, align: 'center' }),
        text('Login Label', 'Password', 40, 196, 13, 600, C.text),
        rect('Login Input', 40, 220, 440, 48, { fill: C.surface, radius: 10, stroke: C.border }),
        text('Login Placeholder', '••••••••', 56, 234, 14, 400, C.muted),
        rect('Login Button BG', 40, 292, 440, 48, { fill: C.brand700, radius: 10 }),
        text('Login Button Label', 'Masuk', 0, 306, 15, 600, '#FFFFFF', { width: 520, align: 'center' }),
        text('Login Hint', 'Password default: admin123', 0, 358, 11, 400, C.muted, { width: 520, align: 'center' }),
      ]),
    ],
  },
}

const script = [adminPemesanan, adminKuota, login]
const fs = require('node:fs')
const path = require('node:path')
fs.writeFileSync(path.join(__dirname, 'admin.json'), JSON.stringify(script, null, 2))
console.log('wrote assets/admin.json, commands:', script.length)
