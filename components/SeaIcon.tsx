import React, { useId } from 'react';

/** Sea & island profile icons: simple filled shapes on a soft gradient square (no outlines, no text). */
export const SEA_ICONS: Record<string, string> = {
  fish: '열대어', coral: '산호', shell: '조개', starfish: '불가사리', turtle: '거북이', whale: '고래',
  jelly: '해파리', octopus: '문어', palm: '야자수', wave: '파도', moon: '달밤', sun: '햇살',
};

const BG: Record<string, [string, string]> = {
  fish: ['#bfeaff', '#6cc6f0'], coral: ['#c9f3ec', '#79d6c8'], shell: ['#fff1dc', '#f6d2a8'], starfish: ['#b9ecf2', '#5fc1d6'],
  turtle: ['#c7f2e4', '#5fcfb3'], whale: ['#dceeff', '#9cc7f2'], jelly: ['#3d4f8f', '#1f2a5a'], octopus: ['#ffe9e4', '#ffc2b6'],
  palm: ['#ffd9a8', '#ff9f80'], wave: ['#fff6e6', '#ffe3bf'], moon: ['#3b4a7a', '#1b2448'], sun: ['#fff4c2', '#ffd36b'],
};

function Art({ id }: { id: string }) {
  switch (id) {
    case 'fish': return <g>
      <path d="M352 256 L452 186 Q436 256 452 326 Z" fill="#ff8a3d" />
      <ellipse cx="236" cy="256" rx="150" ry="104" fill="#ffa24c" />
      <path d="M176 160 Q196 256 176 352 Q148 352 120 320 Q140 256 120 192 Q148 160 176 160 Z" fill="#ffffff" />
      <path d="M268 156 Q290 256 268 356 L238 358 Q258 256 238 154 Z" fill="#ffffff" />
      <path d="M220 152 Q250 100 310 112 Q300 140 280 158 Z" fill="#ff8a3d" />
      <circle cx="146" cy="236" r="18" fill="#2b2f3a" /><circle cx="152" cy="230" r="6" fill="#fff" />
    </g>;
    case 'coral': return <g fill="#ff7f7a" stroke="#ff7f7a" strokeLinecap="round" strokeWidth="38" >
      <path d="M256 430 L256 250 M256 320 L170 230 L170 150 M170 230 L120 190 M256 280 L340 200 L340 120 M340 200 L400 170 M256 250 L240 140" fill="none" />
      <circle cx="170" cy="150" r="22" stroke="none" /><circle cx="340" cy="120" r="22" stroke="none" /><circle cx="400" cy="170" r="20" stroke="none" /><circle cx="120" cy="190" r="20" stroke="none" /><circle cx="240" cy="140" r="20" stroke="none" />
      <ellipse cx="256" cy="440" rx="150" ry="34" fill="#f3e2c2" stroke="none" />
    </g>;
    case 'shell': return <g>
      <path d="M256 410 L120 230 Q130 110 256 100 Q382 110 392 230 Z" fill="#ff9fa8" />
      {[-52, -26, 0, 26, 52].map(a => <path key={a} d="M256 410 L248 120 L264 120 Z" transform={`rotate(${a} 256 410)`} fill="#ffd0d4" />)}
      <path d="M206 396 Q256 450 306 396 L280 380 L232 380 Z" fill="#ff8790" />
    </g>;
    case 'starfish': return <g transform="rotate(-8 256 266)">
      <path d="M256 92 L300 214 L430 218 L328 298 L364 424 L256 352 L148 424 L184 298 L82 218 L212 214 Z" fill="#ff9e58" stroke="#ff9e58" strokeWidth="36" strokeLinejoin="round" />
      {[[256, 170], [256, 230], [330, 240], [190, 240], [300, 320], [212, 320], [256, 290]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill="#ffd1a3" />)}
    </g>;
    case 'turtle': return <g>
      {[[150, 180, -35], [362, 180, 35], [160, 340, 35], [352, 340, -35]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx="58" ry="30" transform={`rotate(${r} ${x} ${y})`} fill="#7fd08a" />)}
      <ellipse cx="256" cy="118" rx="46" ry="52" fill="#7fd08a" />
      <circle cx="238" cy="104" r="9" fill="#2b2f3a" /><circle cx="274" cy="104" r="9" fill="#2b2f3a" />
      <ellipse cx="256" cy="268" rx="130" ry="140" fill="#3f9e6c" />
      <path d="M256 190 L300 220 L300 280 L256 310 L212 280 L212 220 Z" fill="#69c18a" />
      {[[256, 160], [330, 210], [330, 320], [256, 360], [182, 320], [182, 210]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="24" fill="#69c18a" />)}
    </g>;
    case 'whale': return <g>
      <path d="M90 270 Q100 160 250 160 Q390 160 410 250 L470 200 Q470 260 440 290 Q470 320 470 360 L400 310 Q360 380 230 380 Q100 380 90 270 Z" fill="#4f8fd8" />
      <path d="M104 300 Q160 370 260 366 Q360 362 392 300 Q300 330 200 320 Q140 314 104 300 Z" fill="#dbe9ff" />
      <circle cx="170" cy="250" r="12" fill="#1f2a44" />
      <path d="M220 150 Q210 100 180 90 M230 150 Q240 96 270 86" stroke="#ffffff" strokeWidth="16" strokeLinecap="round" fill="none" />
    </g>;
    case 'jelly': return <g>
      {[180, 220, 256, 292, 332].map((x, i) => <path key={x} d={`M${x} 260 Q${x + (i % 2 ? 22 : -22)} 330 ${x} 380 Q${x + (i % 2 ? -22 : 22)} 420 ${x} 450`} stroke="#ffc6e9" strokeWidth="14" strokeLinecap="round" fill="none" />)}
      <path d="M130 270 Q130 120 256 120 Q382 120 382 270 Q350 290 320 270 Q288 292 256 270 Q224 292 192 270 Q162 292 130 270 Z" fill="#ff9fd6" />
      <ellipse cx="210" cy="180" rx="34" ry="22" fill="#ffd5ee" />
    </g>;
    case 'octopus': return <g>
      {[-60, -30, 0, 30, 60].map(a => <path key={a} d="M256 290 Q256 380 236 420 Q256 440 270 420 Q290 370 280 290 Z" transform={`rotate(${a} 256 280)`} fill="#ff7b8a" />)}
      <ellipse cx="256" cy="220" rx="120" ry="110" fill="#ff8b98" />
      <circle cx="214" cy="226" r="16" fill="#2b2f3a" /><circle cx="298" cy="226" r="16" fill="#2b2f3a" />
      <ellipse cx="190" cy="262" rx="20" ry="11" fill="#ffc1c8" /><ellipse cx="322" cy="262" rx="20" ry="11" fill="#ffc1c8" />
      <circle cx="270" cy="150" r="14" fill="#ffb3bc" /><circle cx="306" cy="172" r="9" fill="#ffb3bc" />
    </g>;
    case 'palm': return <g>
      <circle cx="350" cy="160" r="70" fill="#fff0b3" />
      <path d="M0 400 Q256 350 512 400 L512 512 L0 512 Z" fill="#ffe2b8" />
      <path d="M236 400 Q230 300 270 200 L292 206 Q256 300 262 400 Z" fill="#a8744a" />
      {[[-150, '#3fae74'], [-110, '#56c08a'], [-60, '#3fae74'], [-20, '#56c08a'], [20, '#3fae74']].map(([a, c], i) => <path key={i} d="M280 200 Q340 160 410 190 Q350 180 280 210 Z" transform={`rotate(${a} 280 204)`} fill={c as string} />)}
      <circle cx="268" cy="214" r="12" fill="#7a5233" /><circle cx="292" cy="218" r="12" fill="#7a5233" />
    </g>;
    case 'wave': return <g>
      <path d="M0 300 Q90 200 180 260 Q150 200 220 190 Q330 180 360 300 Q430 260 512 290 L512 512 L0 512 Z" fill="#3fb4d8" />
      <path d="M0 360 Q120 300 240 350 Q360 400 512 340 L512 512 L0 512 Z" fill="#7fd3ea" />
      <path d="M0 420 Q140 380 280 420 Q400 452 512 410 L512 512 L0 512 Z" fill="#c4eef7" />
      <circle cx="196" cy="214" r="14" fill="#ffffff" /><circle cx="232" cy="200" r="10" fill="#ffffff" />
    </g>;
    case 'moon': return <g>
      <path d="M300 110 A150 150 0 1 0 410 340 A120 120 0 1 1 300 110 Z" fill="#ffe08a" />
      {[[120, 130, 10], [170, 360, 7], [400, 120, 8], [420, 220, 6], [90, 260, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff6d6" />)}
    </g>;
    case 'sun': return <g>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x="246" y="60" width="20" height="60" rx="10" transform={`rotate(${i * 30} 256 256)`} fill="#ffb13b" />)}
      <circle cx="256" cy="256" r="110" fill="#ff9f2e" />
      <circle cx="220" cy="240" r="12" fill="#7a4a1c" /><circle cx="292" cy="240" r="12" fill="#7a4a1c" />
      <path d="M216 284 Q256 318 296 284" stroke="#7a4a1c" strokeWidth="12" strokeLinecap="round" fill="none" />
    </g>;
    default: return null;
  }
}

export function SeaIcon({ id = 'fish' }: { id?: string }) {
  const uid = useId().replace(/:/g, '');
  const [a, b] = BG[id] ?? BG.fish;
  return <svg viewBox="0 0 512 512" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
    <defs><linearGradient id={`s${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <rect width="512" height="512" fill={`url(#s${uid})`} />
    <Art id={id} />
  </svg>;
}
