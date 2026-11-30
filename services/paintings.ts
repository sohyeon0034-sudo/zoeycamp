/** Seaside paintings drawn stroke by stroke on the easel; `p` (0..1) is how far the painting has got. */
export const PAINT_SCENES = [
  { id: 'sunset', name: '노을 지는 바다', icon: '🌅' },
  { id: 'palms', name: '야자수 해변', icon: '🌴' },
  { id: 'lighthouse', name: '등대와 파도', icon: '🗼' },
];

export function drawPainting(ctx: CanvasRenderingContext2D, scene: string, p: number, W = 256, H = 192) {
  ctx.fillStyle = '#fbf7ee'; ctx.fillRect(0, 0, W, H);
  const step = (a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  ctx.save();
  // 1) sky wash, painted top to bottom
  const sky = step(0, 0.3);
  if (sky > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.6);
    if (scene === 'sunset') { g.addColorStop(0, '#6b5ca5'); g.addColorStop(0.5, '#ff9a76'); g.addColorStop(1, '#ffd98a'); }
    else if (scene === 'palms') { g.addColorStop(0, '#7fd0f0'); g.addColorStop(1, '#d9f3ff'); }
    else { g.addColorStop(0, '#9ab7d6'); g.addColorStop(1, '#e6eef5'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.6 * sky);
  }
  // 2) sea, left to right
  const sea = step(0.25, 0.55);
  if (sea > 0) {
    const g = ctx.createLinearGradient(0, H * 0.58, 0, H);
    g.addColorStop(0, scene === 'sunset' ? '#c76b8a' : '#2fb5c9'); g.addColorStop(1, scene === 'sunset' ? '#3b3f7a' : '#137a99');
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.58, W * sea, H * 0.42);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const y = H * 0.66 + i * 10; ctx.beginPath(); ctx.moveTo(10 + i * 20, y); ctx.quadraticCurveTo(40 + i * 20, y - 4, Math.min(W * sea, 80 + i * 25), y); ctx.stroke(); }
  }
  // 3) the subject
  const sub = step(0.5, 0.85);
  if (sub > 0) {
    ctx.globalAlpha = sub;
    if (scene === 'sunset') {
      ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(W * 0.55, H * 0.58, 26, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,207,90,0.6)'; for (let i = 0; i < 5; i++) ctx.fillRect(W * 0.55 - 20 + i * 3, H * 0.62 + i * 8, 40 - i * 6, 3);
    } else if (scene === 'palms') {
      ctx.fillStyle = '#f3dca8'; ctx.beginPath(); ctx.moveTo(0, H); ctx.quadraticCurveTo(W * 0.4, H * 0.72, W * 0.7, H); ctx.fill();
      ctx.strokeStyle = '#8a6544'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(W * 0.25, H * 0.95); ctx.quadraticCurveTo(W * 0.2, H * 0.6, W * 0.3, H * 0.3); ctx.stroke();
      ctx.fillStyle = '#3f9a45'; for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(W * 0.3, H * 0.3); ctx.rotate(k * 1.05); ctx.beginPath(); ctx.ellipse(28, 0, 30, 7, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    } else {
      ctx.fillStyle = '#5a5f66'; ctx.beginPath(); ctx.moveTo(W * 0.62, H * 0.7); ctx.lineTo(W * 0.95, H * 0.7); ctx.lineTo(W, H * 0.8); ctx.lineTo(W * 0.58, H * 0.8); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(W * 0.74, H * 0.3, 18, H * 0.4);
      ctx.fillStyle = '#e5484d'; for (let i = 0; i < 3; i++) ctx.fillRect(W * 0.74, H * 0.34 + i * 22, 18, 9);
      ctx.fillStyle = '#ffe08a'; ctx.fillRect(W * 0.735, H * 0.24, 20, 10);
    }
    ctx.globalAlpha = 1;
  }
  // 4) highlights and a signature
  const fin = step(0.85, 1);
  if (fin > 0) {
    ctx.globalAlpha = fin;
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) ctx.fillRect((i * 47) % W, H * 0.62 + (i * 13) % 50, 6, 1.5);
    if (scene !== 'sunset') { ctx.fillStyle = '#ffffff'; [[40, 30], [150, 22]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.arc(x + 10, y - 3, 7, 0, Math.PI * 2); ctx.arc(x + 19, y, 6, 0, Math.PI * 2); ctx.fill(); }); }
    ctx.font = 'italic 10px serif'; ctx.fillStyle = '#5a4a3a'; ctx.textAlign = 'right'; ctx.fillText('— 휴가 중에', W - 8, H - 8);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** Finished painting as an image for the photo album. */
export function paintingDataUrl(scene: string): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas'); c.width = 320; c.height = 240;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  drawPainting(ctx, scene, 1, 320, 240);
  return c.toDataURL('image/jpeg', 0.85);
}
