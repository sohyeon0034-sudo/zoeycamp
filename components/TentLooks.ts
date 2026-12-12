import * as THREE from 'three';

/** Canvas painters for the tent fabric patterns and the rugs (512px tiles). */
const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const flower = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petal: string, heart: string) => {
  ctx.fillStyle = petal;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.75, r * 0.45, a, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = heart; dot(ctx, x, y, r * 0.55);
};

/** Paints one of the current tent patterns; returns false for retired ids (the old painter handles those). */
export function paintTentPattern(ctx: CanvasRenderingContext2D, type: string): boolean {
  const W = 512;
  switch (type) {
    case 'PEACH_SCALLOP':
      ctx.fillStyle = '#ffd9c2'; ctx.fillRect(0, 0, W, W);
      ctx.fillStyle = '#fff6ee';
      for (let y = 0; y < W; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < W + 64; x += 64) { ctx.beginPath(); ctx.arc(x, y + 64, 30, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = '#ffb59a'; for (let y = 0; y < W; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < W + 64; x += 64) dot(ctx, x, y + 50, 4);
      return true;
    case 'LEMON_GINGHAM':
      ctx.fillStyle = '#fffbe6'; ctx.fillRect(0, 0, W, W);
      ctx.fillStyle = 'rgba(255,214,90,0.45)';
      for (let p = 0; p < W; p += 64) { ctx.fillRect(p, 0, 32, W); ctx.fillRect(0, p, W, 32); }
      return true;
    case 'LILAC_DAISY':
      ctx.fillStyle = '#e6dcff'; ctx.fillRect(0, 0, W, W);
      for (let y = 0; y < W; y += 128) for (let x = 0; x < W; x += 128) { flower(ctx, x + 40, y + 40, 16, '#ffffff', '#ffd45a'); flower(ctx, x + 104, y + 100, 10, '#fff8fd', '#ffc34a'); }
      return true;
    case 'SKY_CLOUD':
      ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, W, W);
      ctx.fillStyle = '#ffffff';
      for (let y = 0; y < W; y += 128) for (let x = (y / 128) % 2 ? 64 : 0; x < W + 64; x += 128) { dot(ctx, x + 30, y + 64, 20); dot(ctx, x + 55, y + 54, 26); dot(ctx, x + 82, y + 66, 18); ctx.fillRect(x + 30, y + 64, 52, 20); }
      return true;
    case 'SAGE_SPRIG':
      ctx.fillStyle = '#e3eedb'; ctx.fillRect(0, 0, W, W);
      for (let y = 0; y < W; y += 96) for (let x = (y / 96) % 2 ? 48 : 0; x < W + 48; x += 96) {
        ctx.save(); ctx.translate(x + 30, y + 48); ctx.rotate(-0.5);
        ctx.strokeStyle = '#7fa27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -18); ctx.stroke();
        ctx.fillStyle = '#93b98c'; for (const s of [-1, 1]) for (const k of [-10, 2]) { ctx.beginPath(); ctx.ellipse(s * 7, k, 8, 4, s * -0.6, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      return true;
    case 'CORAL_WAVE':
      ctx.fillStyle = '#fff1ea'; ctx.fillRect(0, 0, W, W);
      ctx.strokeStyle = '#ff9c8a'; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (let y = 32; y < W; y += 64) { ctx.beginPath(); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, y + Math.sin(x / W * Math.PI * 8) * 12); ctx.stroke(); }
      return true;
    case 'CREAM_BERRY':
      ctx.fillStyle = '#fff7ec'; ctx.fillRect(0, 0, W, W);
      for (let y = 0; y < W; y += 128) for (let x = 0; x < W; x += 128) for (const [dx, dy, r] of [[40, 44, 1], [100, 104, 0.8]] as const) {
        ctx.fillStyle = '#ff6f86'; ctx.beginPath(); ctx.moveTo(x + dx, y + dy + 22 * r); ctx.quadraticCurveTo(x + dx - 20 * r, y + dy, x + dx - 12 * r, y + dy - 8 * r); ctx.quadraticCurveTo(x + dx, y + dy - 14 * r, x + dx + 12 * r, y + dy - 8 * r); ctx.quadraticCurveTo(x + dx + 20 * r, y + dy, x + dx, y + dy + 22 * r); ctx.fill();
        ctx.fillStyle = '#7cc46a'; ctx.beginPath(); ctx.ellipse(x + dx, y + dy - 11 * r, 10 * r, 4 * r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe9a8'; for (const [sx, sy] of [[-5, 0], [5, 2], [0, 9]]) dot(ctx, x + dx + sx * r, y + dy + sy * r, 1.6);
      }
      return true;
  }
  return false;
}

/** Main colour of a pattern, for trims (camper stripe, awning edge). */
export const PATTERN_ACCENT: Record<string, string> = {
  MINT_STRIPES: '#7db6aa', PEACH_SCALLOP: '#ffb59a', LEMON_GINGHAM: '#ffd45a', LILAC_DAISY: '#b9a6ee',
  SKY_CLOUD: '#7cc6f2', SAGE_SPRIG: '#8fb487', CORAL_WAVE: '#ff9c8a', CREAM_BERRY: '#ff6f86',
};

export const RUG_SHAPE: Record<string, 'round' | 'rect'> = { CLOUD_SHAG: 'round', PASTEL_RINGS: 'round', JUTE_ROUND: 'round', DAISY_MAT: 'round', BERBER: 'rect', MINT_CHECK: 'rect' };

const rugCache = new Map<string, THREE.Texture>();
export function rugTexture(id: string) {
  const key = RUG_SHAPE[id] ? id : 'CLOUD_SHAG';
  const hit = rugCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const ctx = c.getContext('2d')!;
  const W = 512, C = 256;
  switch (key) {
    case 'CLOUD_SHAG':
      ctx.fillStyle = '#fbf7f2'; ctx.fillRect(0, 0, W, W);
      for (let i = 0; i < 2600; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 250; ctx.fillStyle = `rgba(${215 + Math.random() * 40},${210 + Math.random() * 40},${205 + Math.random() * 40},0.5)`; dot(ctx, C + Math.cos(a) * r, C + Math.sin(a) * r, 2 + Math.random() * 3); }
      break;
    case 'PASTEL_RINGS':
      ['#ffd1dc', '#ffe8a8', '#c9f0dc', '#c8e4ff', '#e6d6ff', '#fff4f6'].forEach((col, i) => { ctx.fillStyle = col; dot(ctx, C, C, 256 - i * 42); });
      break;
    case 'JUTE_ROUND':
      ctx.fillStyle = '#d8b98a'; ctx.fillRect(0, 0, W, W);
      ctx.strokeStyle = '#b8955f'; ctx.lineWidth = 5;
      for (let r = 12; r < 256; r += 14) { ctx.beginPath(); ctx.arc(C, C, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = '#f1e2c4'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(C, C, 200, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'DAISY_MAT':
      ctx.fillStyle = '#fff6d6'; ctx.fillRect(0, 0, W, W);
      flower(ctx, C, C, 120, '#ffffff', '#ffcc4d');
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(C, C, 238, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'BERBER':
      ctx.fillStyle = '#f4ece0'; ctx.fillRect(0, 0, W, W);
      ctx.strokeStyle = '#5b4a3e'; ctx.lineWidth = 6;
      for (let y = 0; y < W; y += 96) for (let x = 0; x < W; x += 96) { ctx.beginPath(); ctx.moveTo(x + 48, y + 8); ctx.lineTo(x + 88, y + 48); ctx.lineTo(x + 48, y + 88); ctx.lineTo(x + 8, y + 48); ctx.closePath(); ctx.stroke(); }
      ctx.fillStyle = '#e8b9a0'; ctx.fillRect(0, 0, W, 14); ctx.fillRect(0, W - 14, W, 14);
      break;
    case 'MINT_CHECK':
      ctx.fillStyle = '#f2fbf7'; ctx.fillRect(0, 0, W, W);
      ctx.fillStyle = '#a9e0cb';
      for (let y = 0; y < W; y += 64) for (let x = (y / 64) % 2 ? 64 : 0; x < W; x += 128) ctx.fillRect(x, y, 64, 64);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, W - 18, W - 18);
      break;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  rugCache.set(key, t);
  return t;
}
