// Logo Gunung Nusantara: puncak ganda + matahari di dalam badge.
// Warna memakai token App.css supaya ikut tema.
export default function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="Gunung Nusantara">
      <rect width="40" height="40" rx="11" fill="var(--brand-100, #dcfce7)" />
      <circle cx="28.5" cy="11.5" r="3.2" fill="var(--accent, #f59e0b)" />
      <path d="M4.5 30 L14.5 12.5 L21 22.5 L25.5 16.5 L35.5 30 Z" fill="var(--brand-900, #0f5132)" />
    </svg>
  )
}
