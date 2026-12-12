import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Hem, LegMode, SoftBoxGeometry, RoundTorsoGeometry, CurvedPrintGeometry, BAND_ROUND } from './CharacterFit';
import { findBottom, findTop } from '../../services/wardrobe';

const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};

/** "HÅFA ADAI" in round white letters with a black outline, above three little original island friends. */
function hafaPrint() {
  return tex(256, 256, g => {
    g.clearRect(0, 0, 256, 256);
    g.font = '900 46px "Jua", "Arial Rounded MT Bold", "Nunito", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#1d1d1f'; g.fillStyle = '#ffffff';
    g.strokeText('HÅFA', 128, 54); g.fillText('HÅFA', 128, 54);
    g.strokeText('ADAI', 128, 104); g.fillText('ADAI', 128, 104);
    const outline = (fn: () => void, fill: string) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1d1d1f'; g.stroke(); };
    const eyes = (x: number, y: number, d = 9) => { g.fillStyle = '#1d1d1f'; [-d, d].forEach(o => { g.beginPath(); g.arc(x + o, y, 3.2, 0, Math.PI * 2); g.fill(); }); };
    const cheeks = (x: number, y: number, d = 16) => { g.fillStyle = '#ff9fb4'; [-d, d].forEach(o => { g.beginPath(); g.ellipse(x + o, y, 5, 3, 0, 0, Math.PI * 2); g.fill(); }); };
    const smile = (x: number, y: number) => { g.beginPath(); g.arc(x, y, 5, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 2.5; g.strokeStyle = '#1d1d1f'; g.stroke(); };
    // Left: a coral crab with raised claws
    const cx = 52, cy = 186;
    [-1, 1].forEach(s => { outline(() => g.ellipse(cx + s * 30, cy - 26, 9, 11, s * 0.4, 0, Math.PI * 2), '#ff6f61'); });
    outline(() => g.ellipse(cx, cy, 32, 24, 0, 0, Math.PI * 2), '#ff7a6a');
    eyes(cx, cy - 4); cheeks(cx, cy + 4, 19); smile(cx, cy + 4);
    // Middle: a cream bunny with a hibiscus
    const bx = 128, by = 184;
    [-1, 1].forEach(s => outline(() => g.ellipse(bx + s * 12, by - 40, 8, 22, s * 0.15, 0, Math.PI * 2), '#fff8ef'));
    outline(() => g.ellipse(bx, by, 32, 28, 0, 0, Math.PI * 2), '#fff8ef');
    outline(() => { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.moveTo(bx + 22, by - 24); g.ellipse(bx + 22 + Math.cos(a) * 6, by - 24 + Math.sin(a) * 6, 5, 5, 0, 0, Math.PI * 2); } }, '#ff5a8a');
    eyes(bx, by - 2); cheeks(bx, by + 6, 19); smile(bx, by + 6);
    // Right: a lilac sea turtle
    const tx = 204, ty = 188;
    outline(() => g.ellipse(tx, ty - 26, 14, 12, 0, 0, Math.PI * 2), '#c9e9a8');
    [-1, 1].forEach(s => outline(() => g.ellipse(tx + s * 30, ty + 6, 10, 6, s * 0.5, 0, Math.PI * 2), '#c9e9a8'));
    outline(() => g.ellipse(tx, ty, 30, 24, 0, 0, Math.PI * 2), '#b9a3ef');
    g.strokeStyle = '#8f78d6'; g.lineWidth = 2; [[-12, -6], [12, -6], [0, 10]].forEach(([dx, dy]) => { g.beginPath(); g.arc(tx + dx, ty + dy, 7, 0, Math.PI * 2); g.stroke(); });
    eyes(tx, ty - 28, 6); smile(tx, ty - 22);
  });
}

function stripePrint() { return tex(64, 64, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2b4a8a'; for (let y = 0; y < 64; y += 16) g.fillRect(0, y, 64, 7); }, [1, 3]); }
function flowerPrint(bg: string, petals: string[], heart: string) {
  return tex(128, 128, g => {
    g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
    [[16, 18], [60, 10], [104, 30], [38, 56], [86, 70], [14, 96], [60, 108], [112, 112]].forEach(([x, y], i) => {
      g.fillStyle = petals[i % petals.length];
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.2, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = heart; g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill();
    });
  }, [2, 1.5]);
}

export const mixLegColor = (bottomId: string | undefined, skin: string) => { const b = findBottom(bottomId); return b.style === 'pants' ? b.color : skin; };
/** Colour of the short sleeve band (tee) or whole arm (cardigan); undefined = bare arms. */
export const mixSleeve = (topId: string | undefined) => { const t = findTop(topId); return t.style === 'tee' ? (t.print === 'stripe' ? '#ffffff' : t.color) : undefined; };
export const mixArmColor = (topId: string | undefined, skin: string) => { const t = findTop(topId); return t.style === 'cardigan' ? t.color : skin; };

/**
 * Crew neckline: a sloped shoulder surface (lathe) from the neck out over the collarbones with a ribbed rim.
 * It sits just above the skin at the neck base and the shirt's shoulder yoke, so those never flicker through.
 */
function TeeCollar({ h, rim }: { h: number; rim: string }) {
  // A soft ribbed crew neck that hugs the base of the neck, resting on the rounded shoulders.
  return <group position={[0, h / 2 - 0.004, 0]} scale={[1, 1, 0.86]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.077, 0.012, 10, 40]} /><meshToonMaterial color={rim} /></mesh>
  </group>;
}

const SHORTS_LEG_ROUND = { ...BAND_ROUND, botShrink: 0.97 };
const CROP_ROUND = { ...BAND_ROUND, topRound: 0.3, topShrink: 0.5, pear: 0 };

export function MixOutfit({ top, bottom, skin, legMode, w, h, d, legH, layer = false }: { top?: string; bottom?: string; skin: string; legMode: LegMode; w: number; h: number; d: number; legH: number; layer?: boolean }) {
  // layer: worn over a swimsuit, so only the pieces that are set are drawn (slightly larger) and no skin torso.
  const T = findTop(top), B = findBottom(bottom);
  const showTop = !layer || !!top, showBottom = !layer || !!bottom;
  if (layer) { w += 0.012; d += 0.012; }
  const maps = useMemo(() => ({ hafa: hafaPrint(), stripe: stripePrint(), blue: flowerPrint('#5b8fe0', ['#ffffff', '#cfe6ff'], '#ffe27a'), yellow: flowerPrint('#ffe48a', ['#ffffff', '#ff9a5a'], '#ff7a3a') }), []);
  const hipY = -h / 2;
  const topMap = T.print === 'stripe' ? maps.stripe : T.print === 'blue_floral' ? maps.blue : undefined;
  const bottomMap = B.print === 'yellow_floral' ? maps.yellow : undefined;
  const crop = T.style === 'crop' || T.style === 'cardigan';
  const topH = crop ? h * 0.56 : h - 0.06;
  const topY = crop ? h / 2 - topH / 2 : -0.02;
  return <group>
    {!layer && <mesh><RoundTorsoGeometry args={[w, h, d]} /><meshToonMaterial color={skin} /></mesh>}
    {showTop && <>
    {/* ---- top ---- */}
    {T.style === 'cardigan' ? <>
      <mesh position={[0, topY, -0.02]}><SoftBoxGeometry args={[w + 0.035, topH, d + 0.01]} /><meshToonMaterial color={T.color} /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * (w / 4 + 0.01), topY, d / 2 + 0.005]}><SoftBoxGeometry args={[w / 2 - 0.03, topH, 0.03]} /><meshToonMaterial color={T.color} /></mesh>)}
      {[0.06, 0, -0.06].map(y => <mesh key={y} position={[0.025, topY + y, d / 2 + 0.024]}><sphereGeometry args={[0.009, 8, 6]} /><meshToonMaterial color={T.trim ?? '#ffffff'} /></mesh>)}
    </> : crop
      ? <mesh position={[0, topY, 0]}><RoundTorsoGeometry args={[w + 0.03, topH, d + 0.04]} opts={CROP_ROUND} /><meshToonMaterial color={topMap ? '#ffffff' : T.color} map={topMap} /></mesh>
      : <mesh position={[0, topY + 0.03, 0]}><RoundTorsoGeometry args={[w + 0.03, h, d + 0.04]} /><meshToonMaterial color={topMap ? '#ffffff' : T.color} map={topMap} /></mesh>}
    {/* Rounded shoulder line: a soft yoke across the top so the torso flows into the sleeves instead of a boxy corner */}
    {T.style === 'cardigan' && <mesh position={[0, h / 2 - 0.05, T.style === 'cardigan' ? -0.02 : 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, (d + 0.04) / 0.11]}><capsuleGeometry args={[0.055, w - 0.07, 6, 16]} /><meshToonMaterial color={topMap ? (T.print === 'stripe' ? '#ffffff' : T.color) : T.color} /></mesh>}
    {T.style === 'tank' && [-1, 1].map(s => <mesh key={s} position={[s * (w / 2 - 0.07), h / 2 - 0.02, 0]}><SoftBoxGeometry args={[0.05, 0.07, d + 0.05]} /><meshToonMaterial color={T.color} /></mesh>)}
    {T.style === 'tank' && [-0.08, -0.04, 0, 0.04, 0.08].map(x => <mesh key={x} position={[x, 0.02, d / 2 + 0.021]}><boxGeometry args={[0.004, h - 0.14, 0.003]} /><meshToonMaterial color={new THREE.Color(T.color).multiplyScalar(0.88).getStyle()} /></mesh>)}
    {(T.style === 'tee' || T.style === 'crop') && <TeeCollar h={h} rim={T.print === 'stripe' ? '#2b4a8a' : new THREE.Color(T.color).multiplyScalar(0.92).getStyle()} />}
    {T.style === 'blouse' && <>
      <mesh position={[0, h / 2 - 0.09, 0]}><SoftBoxGeometry args={[w + 0.09, 0.08, d + 0.09]} /><meshToonMaterial color={T.color} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-w / 2 + 0.02 + i * (w - 0.04) / 6, h / 2 - 0.135, d / 2 + 0.047]}><sphereGeometry args={[0.018, 8, 6]} /><meshToonMaterial color={T.color} /></mesh>)}
    </>}
    {crop && T.trim && T.style === 'crop' && <mesh position={[0, h / 2 - topH, 0]}><SoftBoxGeometry args={[w + 0.045, 0.025, d + 0.06]} /><meshToonMaterial color={T.trim} /></mesh>}
    {T.print === 'hafa' && <mesh position={[0, topY + 0.03, 0]}><CurvedPrintGeometry w={w + 0.03} h={h} d={d + 0.04} size={w * 0.74} cy={0.0} /><meshBasicMaterial map={maps.hafa} transparent toneMapped={false} /></mesh>}
    </>}
    {showBottom && <>
    {/* ---- bottom ---- */}
    {B.style === 'shorts' && <>
      <mesh position={[0, hipY + 0.06, 0]}><RoundTorsoGeometry args={[w + 0.04, 0.12, d + 0.05]} opts={BAND_ROUND} /><meshToonMaterial color={B.color} /></mesh>
      {legMode !== 'seated' && legMode !== 'cross' && [-1, 1].map(s => <group key={s}>
        <mesh position={[s * 0.088, hipY - 0.035, 0]}><RoundTorsoGeometry args={[0.16, 0.13, d * 0.8]} opts={SHORTS_LEG_ROUND} /><meshToonMaterial color={B.color} /></mesh>
        <mesh position={[s * 0.088, hipY - 0.1, 0]}><RoundTorsoGeometry args={[0.165, 0.026, d * 0.8 + 0.008]} opts={BAND_ROUND} /><meshToonMaterial color={B.trim ?? B.color} /></mesh>
      </group>)}
    </>}
    {B.style === 'pants' && <mesh position={[0, hipY + 0.06, 0]}><RoundTorsoGeometry args={[w + 0.035, 0.12, d + 0.045]} opts={BAND_ROUND} /><meshToonMaterial color={B.color} /></mesh>}
    {(B.style === 'mini' || B.style === 'midi' || B.style === 'long') && <Hem color={bottomMap ? '#ffffff' : B.color} map={bottomMap} width={w + (B.style === 'long' ? 0.1 : 0.08)} depth={d + (B.style === 'long' ? 0.12 : 0.1)} topY={-0.1} hipY={hipY} below={B.style === 'mini' ? 0.09 : B.style === 'midi' ? 0.2 : 0.34} legLength={legH} mode={legMode} />}
    {B.style === 'mini' && legMode === 'standing' && Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-w / 2 + i * w / 8, hipY - 0.03, d / 2 + 0.055]}><boxGeometry args={[0.004, 0.17, 0.004]} /><meshToonMaterial color="#e6e2d8" /></mesh>)}
    </>}
  </group>;
}

// ------------------------------------------------------------------ bags and apron

/** Two-tone backpack (light sky top, blue bottom) with a yellow crescent moon and stars, worn on the back. */
export function MoonBackpack({ shoulderY, depth }: { shoulderY: number; depth: number }) {
  const sky = '#a9dcf5', blue = '#3f7fd0', moon = '#ffd84a';
  return <group position={[0, shoulderY - 0.22, -depth / 2 - 0.07]}>
    <mesh position={[0, 0.045, 0]}><SoftBoxGeometry args={[0.3, 0.25, 0.12]} /><meshToonMaterial color={sky} /></mesh>
    <mesh position={[0, -0.115, 0]}><SoftBoxGeometry args={[0.302, 0.11, 0.122]} /><meshToonMaterial color={blue} /></mesh>
    {/* Front pocket in blue with a sky-blue zip line */}
    <mesh position={[0, -0.09, -0.065]}><SoftBoxGeometry args={[0.22, 0.12, 0.04]} /><meshToonMaterial color={blue} /></mesh>
    <mesh position={[0, -0.035, -0.086]}><boxGeometry args={[0.2, 0.006, 0.002]} /><meshToonMaterial color={sky} /></mesh>
    {/* Yellow crescent moon: a yellow disc with a sky disc biting into it */}
    <mesh position={[0.02, 0.075, -0.0615]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.055, 28]} /><meshBasicMaterial color={moon} /></mesh>
    <mesh position={[0.045, 0.09, -0.0625]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.05, 28]} /><meshBasicMaterial color={sky} /></mesh>
    {[[-0.085, 0.13, 0.013], [0.1, 0.14, 0.009], [-0.06, 0.01, 0.01], [0.105, 0.02, 0.007]].map(([x, y, r], i) => <mesh key={i} position={[x, y, -0.0615]} rotation={[0, Math.PI, i * 0.4]}><circleGeometry args={[r, 5]} /><meshBasicMaterial color={moon} /></mesh>)}
    {/* Straps and top handle */}
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.1, 0.08, 0.1]} rotation={[0.1, 0, 0]}><boxGeometry args={[0.035, 0.32, 0.015]} /><meshToonMaterial color={blue} /></mesh>)}
    <mesh position={[0, 0.18, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.035, 0.008, 6, 12, Math.PI]} /><meshToonMaterial color={blue} /></mesh>
  </group>;
}

/** Shoulder bag: hangs at the hip on the right side, its handles curving up over the shoulder. */
export function ShoulderBag({ kind, shoulderY, w, d }: { kind: 'RATTAN_BAG' | 'ECO_BAG_PURPLE' | 'ECO_BAG_BROWN'; shoulderY: number; w: number; d: number }) {
  const rattan = kind === 'RATTAN_BAG';
  const color = kind === 'ECO_BAG_PURPLE' ? '#b39ae6' : kind === 'ECO_BAG_BROWN' ? '#a07a54' : '#d9b27a';
  const strapColor = rattan ? '#8a5a34' : color;
  const weave = useMemo(() => rattan ? tex(64, 64, g => { g.fillStyle = '#dcb47c'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#b88d52'; g.lineWidth = 3; for (let i = -64; i < 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } }, [3, 3]) : undefined, [rattan]);
  // Bag hangs just outside the hip, a little behind the arm; handles run up to the top of the shoulder.
  const bx = w / 2 + 0.1, by = shoulderY - 0.43, bz = -0.05;
  const bagTop = by + (rattan ? 0.11 : 0.13);
  const handles = useMemo(() => [-1, 1].map(s2 => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(bx, bagTop - 0.01, bz + s2 * 0.06),
    new THREE.Vector3(bx + 0.015, bagTop + 0.12, bz + s2 * 0.045),
    new THREE.Vector3(w / 2 + 0.03, shoulderY + 0.03, s2 * 0.035),
    new THREE.Vector3(w / 2 - 0.04, shoulderY + 0.025, s2 * 0.03),
  ]), 24, rattan ? 0.007 : 0.011, 6, false)), [bx, bagTop, bz, w, shoulderY, rattan]);
  return <group>
    <group position={[bx, by, bz]} rotation={[0, 0.35, 0]}>
      {rattan ? <>
        {/* Round woven rattan bag (face sideways) with a leather trim ring and a little clasp */}
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.115, 0.115, 0.06, 28]} /><meshToonMaterial color="#ffffff" map={weave} /></mesh>
        {[-1, 1].map(s2 => <mesh key={s2} position={[s2 * 0.031, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.112, 0.006, 6, 28]} /><meshToonMaterial color="#8a5a34" /></mesh>)}
        <mesh position={[0.034, 0.02, 0]}><boxGeometry args={[0.01, 0.03, 0.02]} /><meshStandardMaterial color="#d9b04a" metalness={0.6} roughness={0.3} /></mesh>
      </> : <>
        {/* Canvas tote: soft box with a folded top hem and a small round print */}
        <mesh><SoftBoxGeometry args={[0.05, 0.26, 0.22]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0, 0.12, 0]}><SoftBoxGeometry args={[0.056, 0.025, 0.226]} /><meshToonMaterial color={new THREE.Color(color).multiplyScalar(0.88).getStyle()} /></mesh>
        {[-1, 1].map(s2 => <mesh key={s2} position={[s2 * 0.0265, -0.01, 0]} rotation={[0, s2 * Math.PI / 2, 0]}><circleGeometry args={[0.042, 16]} /><meshBasicMaterial color={kind === 'ECO_BAG_PURPLE' ? '#fff4d6' : '#f3e6cf'} /></mesh>)}
      </>}
    </group>
    {handles.map((g, i) => <mesh key={i} geometry={g}><meshToonMaterial color={strapColor} /></mesh>)}
  </group>;
}

/** White vinyl apron with a little red crab printed on the bib. */
export function CrabApron({ shoulderY, w, d, h }: { shoulderY: number; w: number; d: number; h: number }) {
  const crab = useMemo(() => tex(128, 128, g => {
    g.clearRect(0, 0, 128, 128); const cx = 64, cy = 70;
    g.fillStyle = '#e8423a'; g.strokeStyle = '#e8423a'; g.lineWidth = 5; g.lineCap = 'round';
    [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + s * 22, cy + k * 7); g.lineTo(cx + s * 38, cy + 6 + k * 9); g.stroke(); } g.beginPath(); g.moveTo(cx + s * 20, cy - 8); g.lineTo(cx + s * 32, cy - 26); g.stroke(); g.beginPath(); g.ellipse(cx + s * 34, cy - 34, 9, 11, s * 0.4, 0, Math.PI * 2); g.fill(); });
    g.beginPath(); g.ellipse(cx, cy, 26, 19, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; [-8, 8].forEach(o => { g.beginPath(); g.arc(cx + o, cy - 20, 5, 0, Math.PI * 2); g.fill(); });
    g.fillStyle = '#1d1d1f'; [-8, 8].forEach(o => { g.beginPath(); g.arc(cx + o, cy - 20, 2.4, 0, Math.PI * 2); g.fill(); });
  }), []);
  return <group position={[0, shoulderY, 0]}>
    <mesh position={[0, -h * 0.52, d / 2 + 0.03]}><boxGeometry args={[w * 1.0, h * 0.95, 0.012]} /><meshStandardMaterial color="#fbfbf8" roughness={0.15} metalness={0.05} /></mesh>
    <mesh position={[0, -h * 0.4, d / 2 + 0.037]}><planeGeometry args={[w * 0.58, w * 0.58]} /><meshBasicMaterial map={crab} transparent toneMapped={false} /></mesh>
    <mesh position={[0, -h * 0.72, 0]}><SoftBoxGeometry args={[w + 0.05, 0.03, d + 0.06]} /><meshToonMaterial color="#f1f1ee" /></mesh>
    <mesh position={[0, 0.03, 0.01]} rotation={[Math.PI / 2 - 0.25, 0, 0]}><torusGeometry args={[0.1, 0.008, 6, 20, Math.PI]} /><meshToonMaterial color="#f1f1ee" /></mesh>
  </group>;
}
