import React from 'react';

/**
 * Example product pictures for the wellness shop: small original flat illustrations (no photos copied from
 * any store). When a 쿠팡 파트너스 link is connected, its own product image can replace these.
 * Every drawing sits in a 100×100 box on a soft floor shadow.
 */
const Shadow = () => <ellipse cx="50" cy="88" rx="30" ry="5" fill="rgba(60,40,20,0.14)" />;

const ART: Record<string, React.ReactNode> = {
  felt_sauna_hat: <>
    <Shadow />
    <path d="M22 70 Q20 40 50 26 Q80 40 78 70 Z" fill="#e9d2ad" />
    <path d="M22 70 Q50 80 78 70 L80 76 Q50 88 20 76 Z" fill="#d9b98a" />
    <path d="M32 50 Q50 44 68 50" stroke="#cfae7c" strokeWidth="2" fill="none" />
    <circle cx="50" cy="26" r="4" fill="#d9b98a" />
  </>,
  hair_turban: <>
    <Shadow />
    <ellipse cx="50" cy="58" rx="30" ry="22" fill="#f8c9d6" />
    <path d="M22 58 Q50 30 78 56" stroke="#f2aec1" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M30 66 Q50 48 72 64" stroke="#f2aec1" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M46 36 Q50 22 58 34 Q54 40 46 36 Z" fill="#f2aec1" />
  </>,
  mushroom_sauna_hat: <>
    <Shadow />
    <path d="M18 62 Q18 26 50 24 Q82 26 82 62 Z" fill="#e8584a" />
    <rect x="30" y="60" width="40" height="18" rx="6" fill="#f7ead6" />
    {[[34, 40, 6], [56, 34, 5], [68, 50, 5], [44, 52, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff6ee" />)}
  </>,
  birch_vihta: <>
    <Shadow />
    <rect x="46" y="58" width="8" height="26" rx="3" fill="#f2efe6" />
    {[52, 58, 64].map(y => <rect key={y} x="46" y={y + 4} width="8" height="1.6" fill="#2f2f2f" opacity="0.5" />)}
    <rect x="44" y="56" width="12" height="5" rx="2" fill="#a77b4f" />
    {/* Leafy birch twigs fanning up out of the bound handle */}
    {[18, 11].map((len, layer) => Array.from({ length: 9 - layer * 2 }, (_, i) => { const n = 9 - layer * 2; const a = -0.95 + i * (1.9 / (n - 1)); const x = 50 + Math.sin(a) * len, y = 57 - Math.cos(a) * (len + 6); return <g key={`${layer}${i}`}>
      <path d={`M50 57 L${x} ${y}`} stroke="#8a6a45" strokeWidth="1.2" />
      <ellipse cx={x} cy={y} rx="7.5" ry="4.5" transform={`rotate(${a * 57 - 90} ${x} ${y})`} fill={(i + layer) % 2 ? '#7fb35a' : '#95c56c'} />
    </g>; }))}
  </>,
  sauna_poncho: <>
    <Shadow />
    <path d="M28 30 Q50 18 72 30 L84 80 Q50 88 16 80 Z" fill="#cfc6ec" />
    <path d="M38 30 Q50 44 62 30 Q50 22 38 30 Z" fill="#b6aade" />
    {[38, 50, 62].map(x => <path key={x} d={`M${x} 40 L${x - 2} 82`} stroke="#bdb2e3" strokeWidth="2" />)}
  </>,
  loyly_aroma: <>
    <Shadow />
    <rect x="36" y="34" width="28" height="48" rx="8" fill="#9fd6df" />
    <rect x="42" y="22" width="16" height="14" rx="3" fill="#6b8f6a" />
    <rect x="40" y="48" width="20" height="18" rx="3" fill="#f6fbfb" />
    <path d="M50 52 Q44 60 50 62 Q56 60 50 52 Z" fill="#79c2cf" />
  </>,
  sauna_mat: <>
    <Shadow />
    <path d="M20 66 L50 52 L82 64 L52 80 Z" fill="#d9b88a" />
    <path d="M20 66 L52 80 L52 84 L20 70 Z" fill="#c09a68" />
    <path d="M52 80 L82 64 L82 68 L52 84 Z" fill="#b48c5b" />
    {[0, 1, 2].map(i => <path key={i} d={`M${28 + i * 10} ${66 - i * 3} L${58 + i * 9} ${78 - i * 6}`} stroke="#c9a674" strokeWidth="1.5" />)}
  </>,
  sauna_timer: <>
    <Shadow />
    <rect x="30" y="18" width="40" height="7" rx="3" fill="#a77b4f" />
    <rect x="30" y="76" width="40" height="7" rx="3" fill="#a77b4f" />
    <path d="M36 25 Q36 46 50 50 Q64 46 64 25 Z" fill="#eaf6fa" stroke="#c9dfe6" />
    <path d="M36 76 Q36 54 50 50 Q64 54 64 76 Z" fill="#eaf6fa" stroke="#c9dfe6" />
    <path d="M40 76 Q50 62 60 76 Z" fill="#f2c46a" />
    <path d="M43 31 Q50 42 57 31 Z" fill="#f2c46a" />
  </>,
  yangmeori_towel: <>
    <Shadow />
    <ellipse cx="50" cy="60" rx="26" ry="20" fill="#f8c9d6" />
    {[-1, 1].map(s => <g key={s}><circle cx={50 + s * 25} cy="48" r="11" fill="#f2aec1" /><circle cx={50 + s * 25} cy="48" r="5.5" fill="#f8c9d6" /></g>)}
    <path d="M30 60 Q50 70 70 60" stroke="#f2aec1" strokeWidth="3" fill="none" />
  </>,
  jjimjil_set: <>
    <Shadow />
    <path d="M28 22 L42 18 Q50 24 58 18 L72 22 L80 38 L70 42 L68 52 L32 52 L30 42 L20 38 Z" fill="#f8b77f" />
    <path d="M32 54 L68 54 L70 84 L54 84 L50 66 L46 84 L30 84 Z" fill="#f29c5c" />
    <path d="M44 20 Q50 28 56 20" stroke="#e98a46" strokeWidth="2" fill="none" />
  </>,
  lavender_salt: <>
    <Shadow />
    <path d="M30 38 L70 38 L66 84 L34 84 Z" fill="#efe9fb" stroke="#d6c6f4" />
    <path d="M32 54 L68 54 L66 84 L34 84 Z" fill="#c9b3f0" />
    <rect x="28" y="30" width="44" height="10" rx="3" fill="#b9a3e6" />
    {[[42, 22], [50, 18], [58, 22]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="2.5" ry="5" fill="#9b7fd8" />)}
    <path d="M50 30 L50 18" stroke="#7fae5a" strokeWidth="1.5" />
  </>,
  yuzu_bathbomb: <>
    <Shadow />
    {[[34, 66], [66, 66], [50, 46]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="16" fill="#ffe06b" /><circle cx={x - 5} cy={y - 5} r="4" fill="#fff4b8" /></g>)}
    <path d="M50 30 Q56 24 62 28 Q56 32 50 30 Z" fill="#7fb35a" />
  </>,
  hinoki_cube: <>
    <Shadow />
    {[[30, 66], [52, 72], [62, 54], [40, 50], [72, 70]].map(([x, y], i) => <g key={i}>
      <path d={`M${x} ${y} l10 -5 l10 5 l-10 5 Z`} fill="#f0dfbf" />
      <path d={`M${x} ${y} l10 5 l0 10 l-10 -5 Z`} fill="#dcc39a" />
      <path d={`M${x + 10} ${y + 5} l10 -5 l0 10 l-10 5 Z`} fill="#c9ad80" />
    </g>)}
  </>,
  silk_eyemask: <>
    <Shadow />
    <path d="M14 46 Q18 34 34 36 Q50 40 66 36 Q82 34 86 46 Q84 64 66 62 Q50 58 34 62 Q16 64 14 46 Z" fill="#9db8e6" />
    <path d="M10 46 L14 46 M86 46 L90 46" stroke="#7f9fd6" strokeWidth="3" strokeLinecap="round" />
    {[-1, 1].map(s => <path key={s} d={`M${50 + s * 22 - 8} 50 Q${50 + s * 22} 55 ${50 + s * 22 + 8} 50`} stroke="#f6f8ff" strokeWidth="2" fill="none" strokeLinecap="round" />)}
  </>,
  cork_yoga_mat: <>
    <Shadow />
    <rect x="16" y="56" width="52" height="24" rx="4" fill="#cfa577" />
    <circle cx="72" cy="62" r="16" fill="#cfa577" />
    <circle cx="72" cy="62" r="11" fill="#b88b5c" />
    <circle cx="72" cy="62" r="6" fill="#a37a4e" />
    {[[24, 62], [34, 70], [46, 64], [56, 72], [28, 74]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.3" fill="#a37a4e" />)}
  </>,
};

export const hasProductArt = (id: string) => id in ART;

export default function ProductArt({ id, size = 92 }: { id: string; size?: number }) {
  const art = ART[id];
  if (!art) return null;
  return <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-hidden="true" style={{ display: 'block' }}>{art}</svg>;
}
