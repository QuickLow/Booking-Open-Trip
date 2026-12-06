// Generator skrip FigCraft untuk desain landing page.
// Jalankan: node assets/gen-design.js  → assets/design-a.json

const C = {
  brand900: '#0F5132',
  brand700: '#1B7A43',
  brand100: '#DCFCE7',
  accent: '#F59E0B',
  accent100: '#FEF3C7',
  bg: '#FAFAF9',
  surface: '#FFFFFF',
  text: '#1F2937',
  muted: '#6B7280',
  border: '#E5E7EB',
  success: '#16A34A',
  danger: '#DC2626',
  photo: '#CBD5C8',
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
    ...(opts.tracking ? { letterSpacing: opts.tracking } : {}),
    ...(opts.upper ? { textCase: 'upper' } : {}),
    ...(opts.opacity ? { opacity: opts.opacity } : {}),
    ...(opts.lineHeight ? { lineHeight: opts.lineHeight } : {}),
  },
})

const rect = (name, x, y, w, h, opts = {}) => ({
  type: 'rectangle',
  name,
  x,
  y,
  props: {
    fills: opts.fill ? [opts.fill] : [],
    ...(opts.radius !== undefined ? { cornerRadius: opts.radius } : {}),
    ...(opts.stroke ? { strokes: [opts.stroke], strokeWeight: opts.strokeWeight || 1 } : {}),
    ...(opts.opacity !== undefined ? { opacity: opts.opacity } : {}),
  },
  ...(opts.width !== undefined ? {} : {}),
  width: w,
  height: h,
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
    ...(opts.stroke ? { strokes: [opts.stroke], strokeWeight: opts.strokeWeight || 1 } : {}),
    ...(opts.clip ? { clip: true } : {}),
  },
  children,
})

const button = (name, label, x, y, w, h, bg, fg, opts = {}) => {
  const children = []
  if (bg !== 'none') children.push(rect(name + ' BG', 0, 0, w, h, { fill: bg, radius: 10, ...opts }))
  else children.push(rect(name + ' BG', 0, 0, w, h, { fill: undefined, radius: 10, stroke: opts.stroke, ...opts }))
  children.push(text(name + ' Label', label, 0, (h - 20) / 2, 15, 600, fg, { width: w, align: 'center', }))
  return frame(name, x, y, w, h, children)
}

/* ---------- Kartu trip ---------- */
const tripCard = (name, opts) => {
  const { photo, badge, badgeBg, badgeBg2, title, meta, price, used, total, ctaBg, ctaFg } = opts
  const barW = 380
  const fillW = Math.round((used / total) * barW)
  const children = [
    rect(name + ' Photo', 0, 0, 420, 230, { fill: C.photo, radius: [16, 16, 0, 0] }),
    frame(name + ' Badge', 16, 16, 84, 28, [
      rect(name + ' Badge BG', 0, 0, 84, 28, { fill: badgeBg2 || badgeBg, radius: 999 }),
      text(name + ' Badge Text', badge, 0, 5, 12, 600, badgeBg2 ? C.danger : C.text, { width: 84, align: 'center' }),
    ]),
    text(name + ' Title', title, 20, 246, 21, 600, C.text, { font: 'Poppins' }),
    text(name + ' Meta', meta, 20, 280, 13, 500, C.muted),
    text(name + ' Price', price, 20, 312, 22, 700, C.brand900, { font: 'Poppins' }),
    text(name + ' Unit', 'per kursi', 20, 342, 12, 400, C.muted),
    rect(name + ' Bar Track', 20, 372, barW, 8, { fill: C.border, radius: 4 }),
    rect(name + ' Bar Fill', 20, 372, Math.max(fillW, 8), 8, { fill: used / total >= 0.8 ? C.danger : C.brand700, radius: 4 }),
    text(name + ' Bar Label', `Sisa ${total - used} dari ${total} kursi`, 20, 390, 12, 500, C.muted),
    button(name + ' CTA', 'Pesan', 20, 416, 380, 44, ctaBg, ctaFg),
  ]
  return frame(name, opts.x, 168, 420, 476, children, { fill: C.surface, radius: 16, stroke: C.border, clip: true })
}

/* ---------- Desktop ---------- */
const hero = frame('01 Hero', 0, 0, 1440, 620, [
  rect('Hero Photo', 0, 0, 1440, 620, { fill: C.brand900 }),
  rect('Hero Overlay', 0, 0, 1440, 620, { fill: C.brand900, opacity: 0.66 }),
  text('Nav Brand', 'Gunung Nusantara', 64, 24, 18, 600, '#FFFFFF', { font: 'Poppins' }),
  text('Nav Links', 'Trip          Cara Daftar          FAQ          Kontak', 760, 29, 14, 500, '#FFFFFF', { opacity: 0.85 }),
  frame('Nav Admin Button', 1276, 18, 100, 38, [
    rect('Nav Admin BG', 0, 0, 100, 38, { fill: '#FFFFFF1A', radius: 10, stroke: '#FFFFFF66' }),
    text('Nav Admin Label', 'Admin', 0, 9, 14, 600, '#FFFFFF', { width: 100, align: 'center' }),
  ]),
  text('Hero Eyebrow', 'OPEN TRIP DARI MALANG', 64, 168, 12, 700, C.accent, { tracking: 2 }),
  text('Hero Title', 'Pendakian Tanpa Ribet,\nKursi Terjamin.', 64, 196, 54, 700, '#FFFFFF', { font: 'Poppins', lineHeight: '115%', width: 760 }),
  text('Hero Sub', 'Pilih jadwal, pesan kursi, dan berangkat. Sisa kuota selalu real-time — tanpa chat bolak-balik.', 64, 352, 17, 400, '#FFFFFF', { opacity: 0.88, width: 640, lineHeight: '160%' }),
  button('Hero CTA Primary', 'Lihat Jadwal', 64, 436, 200, 54, C.accent, C.text),
  frame('Hero CTA Ghost', 280, 436, 236, 54, [
    rect('Hero Ghost BG', 0, 0, 236, 54, { fill: '#FFFFFF14', radius: 10, stroke: '#FFFFFF55' }),
    text('Hero Ghost Label', 'Konsultasi WhatsApp', 0, 16, 15, 600, '#FFFFFF', { width: 236, align: 'center' }),
  ]),
  text('Hero Trust', '★ 4.9  ·  2.400+ pendaki  ·  8 tahun beroperasi', 64, 528, 14, 500, '#FFFFFF', { opacity: 0.8 }),
])

const tripSection = frame('02 Trip Populer', 0, 620, 1440, 750, [
  text('Trip Heading', 'Trip Populer', 64, 66, 34, 700, C.text, { font: 'Poppins' }),
  text('Trip Sub', 'Jadwal terbaru dengan kuota real-time. Pilih yang cocok, langsung pesan.', 64, 114, 15, 400, C.muted),
  tripCard('Card Rinjani', { x: 64, photo: 'rinjani', badge: 'Sisa 4', badgeBg: C.accent, title: 'Rinjani 3H2M', meta: 'Gunung Rinjani · 3 hari 2 malam', price: 'Rp 1.850.000', used: 11, total: 15, ctaBg: C.brand700, ctaFg: '#FFFFFF' }),
  tripCard('Card Semeru', { x: 510, photo: 'semeru', badge: 'Sisa 5', badgeBg: C.accent, title: 'Semeru 2H1M', meta: 'Gunung Semeru · 2 hari 1 malam', price: 'Rp 1.250.000', used: 7, total: 12, ctaBg: C.brand700, ctaFg: '#FFFFFF' }),
  tripCard('Card Papandayan', { x: 956, photo: 'papandayan', badge: 'Sisa 16', badgeBg: C.accent, title: 'Papandayan 1H', meta: 'Gunung Papandayan · 1 hari', price: 'Rp 450.000', used: 4, total: 20, ctaBg: C.accent, ctaFg: C.text }),
])

const items = (title, body, x) => [
  rect('Why Icon ' + title, x, 0, 52, 52, { fill: C.brand100, radius: 26 }),
  text('Why Icon Text ' + title, '✓', x, 12, 22, 700, C.brand700, { width: 52, align: 'center' }),
  text('Why Title ' + title, title, x + 68, -2, 18, 600, C.text, { font: 'Poppins' }),
  text('Why Body ' + title, body, x + 68, 28, 14, 400, C.muted, { width: 300, lineHeight: '160%' }),
]

const whySection = frame('03 Kenapa Kami', 0, 1370, 1440, 280, [
  text('Why Heading', 'Kenapa Pilih Kami', 64, 36, 32, 700, C.text, { font: 'Poppins' }),
  text('Why Sub', 'Dipercaya ribuan pendaki dari kota-kota besar di Jawa.', 64, 84, 15, 400, C.muted),
  frame('Why Item 1', 64, 150, 380, 90, items('Kuota Real-time', 'Kursi terkunci saat kamu pesan — tidak pernah overbooking.', 0)),
  frame('Why Item 2', 510, 150, 380, 90, items('Guide Berpengalaman', 'Pemandu lokal bersertifikat di setiap keberangkatan.', 0)),
  frame('Why Item 3', 956, 150, 380, 90, items('Bayar Fleksibel', 'DP dulu, pelunasan mendekati hari keberangkatan.', 0)),
])

const testimonial = (name, quote, role, x) => frame('Testi ' + name, x, 100, 420, 176, [
  text('Testi Stars ' + name, '★★★★★', 24, 22, 14, 400, C.accent),
  text('Testi Quote ' + name, quote, 24, 50, 15, 400, C.text, { width: 372, lineHeight: '155%' }),
  text('Testi Name ' + name, name, 24, 118, 14, 600, C.text),
  text('Testi Role ' + name, role, 24, 140, 12, 400, C.muted),
], { fill: C.surface, radius: 16, stroke: C.border })

const testiSection = frame('04 Testimoni', 0, 1650, 1440, 290, [
  text('Testi Heading', 'Kata Mereka', 64, 26, 32, 700, C.text, { font: 'Poppins' }),
  testimonial('Rani Kusuma', '"Kuotanya jelas, jadi tidak deg-degan kursi keburu habis. Pesan 5 menit langsung dapat nomor."', 'Pendaki Rinjani', 64),
  testimonial('Dimas Pratama', '"Admin cepat balas dan status pembayaran transparan. Nggak perlu chat panjang."', 'Pendaki Semeru', 510),
  testimonial('Ayu Lestari', '"Pertama kali naik gunung, guide-nya sabar dan itinerary jelas."', 'Pendaki Papandayan', 956),
])

const ctaSection = frame('05 CTA', 0, 1940, 1440, 200, [
  rect('CTA BG', 64, 24, 1312, 156, { fill: C.brand700, radius: 20 }),
  text('CTA Title', 'Siap mendaki bareng kami?', 112, 58, 30, 700, '#FFFFFF', { font: 'Poppins' }),
  text('CTA Sub', 'Kuota langsung dicek, balasan cepat via WhatsApp.', 112, 104, 15, 400, '#FFFFFF', { opacity: 0.85 }),
  button('CTA Button', 'Chat WhatsApp', 1056, 78, 244, 50, C.accent, C.text),
])

const footer = frame('06 Footer', 0, 2140, 1440, 220, [
  rect('Footer BG', 0, 0, 1440, 220, { fill: C.brand900 }),
  text('Footer Brand', 'Gunung Nusantara Trip', 64, 40, 18, 600, '#FFFFFF', { font: 'Poppins' }),
  text('Footer Address', 'Jl. Semeru No. 12, Malang, Jawa Timur', 64, 74, 14, 400, '#FFFFFF', { opacity: 0.72 }),
  text('Footer Hours', 'Senin–Sabtu · 08.00–20.00 WIB', 64, 98, 14, 400, '#FFFFFF', { opacity: 0.72 }),
  text('Footer WA', 'WA 0812-3456-7890', 1080, 40, 14, 500, '#FFFFFF', { width: 296 }),
  text('Footer IG', '@gunungnusantara', 1080, 66, 14, 400, '#FFFFFF', { opacity: 0.72, width: 296 }),
  text('Footer Copy', '© 2026 Gunung Nusantara Trip. Semua hak dilindungi.', 64, 170, 12, 400, '#FFFFFF', { opacity: 0.55 }),
])

const desktop = {
  command: 'node.create',
  params: {
    type: 'frame',
    name: 'Desktop — Landing',
    x: 0,
    y: 0,
    width: 1440,
    height: 2360,
    props: { fills: [C.bg] },
    children: [hero, tripSection, whySection, testiSection, ctaSection, footer],
  },
}

/* ---------- Mobile ---------- */
const mCard = (name, title, meta, price, used, total, x, y) => {
  const fillW = Math.round(((used / total) * 350))
  return frame(name, x, y, 350, 440, [
    rect(name + ' Photo', 0, 0, 350, 190, { fill: C.photo, radius: [16, 16, 0, 0] }),
    frame(name + ' Badge', 14, 14, 84, 26, [
      rect(name + ' Badge BG', 0, 0, 84, 26, { fill: C.accent, radius: 999 }),
      text(name + ' Badge Text', `Sisa ${total - used}`, 0, 4, 12, 600, C.text, { width: 84, align: 'center' }),
    ]),
    text(name + ' Title', title, 18, 204, 19, 600, C.text, { font: 'Poppins' }),
    text(name + ' Meta', meta, 18, 234, 12, 500, C.muted),
    text(name + ' Price', price, 18, 264, 19, 700, C.brand900, { font: 'Poppins' }),
    rect(name + ' Bar Track', 18, 306, 314, 7, { fill: C.border, radius: 4 }),
    rect(name + ' Bar Fill', 18, 306, Math.max(Math.round((used / total) * 314), 7), 7, { fill: C.brand700, radius: 4 }),
    button(name + ' CTA', 'Pesan', 18, 372, 314, 44, C.brand700, '#FFFFFF'),
  ], { fill: C.surface, radius: 16, stroke: C.border, clip: true })
}

const mobile = {
  command: 'node.create',
  params: {
    type: 'frame',
    name: 'Mobile — Landing',
    x: 1520,
    y: 0,
    width: 390,
    height: 2130,
    props: { fills: [C.bg] },
    children: [
      frame('m01 Hero', 0, 0, 390, 470, [
        rect('mHero Photo', 0, 0, 390, 470, { fill: C.brand900 }),
        rect('mHero Overlay', 0, 0, 390, 470, { fill: C.brand900, opacity: 0.66 }),
        text('mNav Brand', 'Gunung Nusantara', 20, 18, 16, 600, '#FFFFFF', { font: 'Poppins' }),
        text('mNav Admin', 'Admin', 290, 20, 13, 600, '#FFFFFF', { width: 80, align: 'center', opacity: 0.85 }),
        text('mHero Eyebrow', 'OPEN TRIP DARI MALANG', 20, 96, 11, 700, C.accent, { tracking: 1.5 }),
        text('mHero Title', 'Pendakian Tanpa Ribet, Kursi Terjamin.', 20, 124, 30, 700, '#FFFFFF', { font: 'Poppins', width: 340, lineHeight: '118%' }),
        text('mHero Sub', 'Pilih jadwal, pesan kursi, berangkat. Kuota real-time.', 20, 236, 14, 400, '#FFFFFF', { opacity: 0.88, width: 330, lineHeight: '155%' }),
        button('mHero CTA', 'Lihat Jadwal', 20, 300, 180, 48, C.accent, C.text),
        text('mHero Trust', '★ 4.9 · 2.400+ pendaki', 20, 372, 12, 500, '#FFFFFF', { opacity: 0.8 }),
      ]),
      frame('m02 Trip', 0, 470, 390, 1440, [
        text('mTrip Heading', 'Trip Populer', 20, 24, 24, 700, C.text, { font: 'Poppins' }),
        text('mTrip Sub', 'Kuota real-time, tanpa overbooking.', 20, 60, 13, 400, C.muted),
        mCard('mCard Rinjani', 'Rinjani 3H2M', 'Gunung Rinjani · 3H2M', 'Rp 1.850.000', 11, 15, 20, 92),
        mCard('mCard Semeru', 'Semeru 2H1M', 'Gunung Semeru · 2H1M', 'Rp 1.250.000', 7, 12, 20, 548),
        mCard('mCard Papandayan', 'Papandayan 1H', 'Gunung Papandayan · 1H', 'Rp 450.000', 4, 20, 20, 1004),
      ]),
      frame('m03 Footer', 0, 1910, 390, 150, [
        rect('mFooter BG', 0, 0, 390, 150, { fill: C.brand900 }),
        text('mFooter Brand', 'Gunung Nusantara Trip', 20, 28, 15, 600, '#FFFFFF', { font: 'Poppins' }),
        text('mFooter Addr', 'Malang, Jawa Timur · WA 0812-3456-7890', 20, 56, 12, 400, '#FFFFFF', { opacity: 0.72 }),
        text('mFooter Copy', '© 2026 Gunung Nusantara Trip', 20, 110, 11, 400, '#FFFFFF', { opacity: 0.5 }),
      ]),
    ],
  },
}

const script = [desktop, mobile]
const fs = require('node:fs')
const path = require('node:path')
fs.writeFileSync(path.join(__dirname, 'design-a.json'), JSON.stringify(script, null, 2))
console.log('wrote assets/design-a.json, commands:', script.length)
