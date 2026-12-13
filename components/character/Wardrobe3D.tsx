import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Hem, LegMode, legModeFor, SoftBoxGeometry, RoundTorsoGeometry, CurvedPrintGeometry, BAND_ROUND, BodyShellGeometry } from './CharacterFit';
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
      ? <mesh><BodyShellGeometry w={w} h={h} d={d} y0={h / 2 - topH} y1={h / 2} mw={0.015} md={0.02} /><meshToonMaterial color={topMap ? '#ffffff' : T.color} map={topMap} /></mesh>
      : <mesh><BodyShellGeometry w={w} h={h} d={d} y0={-h / 2 + 0.012} y1={h / 2} mw={0.015} md={0.02} /><meshToonMaterial color={topMap ? '#ffffff' : T.color} map={topMap} /></mesh>}
    {/* Rounded shoulder line: a soft yoke across the top so the torso flows into the sleeves instead of a boxy corner */}
    {T.style === 'cardigan' && <mesh position={[0, h / 2 - 0.05, T.style === 'cardigan' ? -0.02 : 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, (d + 0.04) / 0.11]}><capsuleGeometry args={[0.055, w - 0.07, 6, 16]} /><meshToonMaterial color={topMap ? (T.print === 'stripe' ? '#ffffff' : T.color) : T.color} /></mesh>}
    {T.style === 'runvest' && <>
      {/* Hydration-style running vest: wide shoulder straps, chest pockets with soft flasks, a sternum strap */}
      {[-1, 1].map(s => <mesh key={s} position={[s * (w / 2 - 0.075), h / 2 - 0.02, 0]}><SoftBoxGeometry args={[0.075, 0.07, d + 0.05]} /><meshToonMaterial color={T.color} /></mesh>)}
      {[-1, 1].map(s => <group key={s} position={[s * 0.085, 0.03, d / 2 + 0.02]}>
        <mesh><SoftBoxGeometry args={[0.085, 0.15, 0.035]} /><meshToonMaterial color={T.color} /></mesh>
        <mesh position={[0, 0.06, 0.012]}><cylinderGeometry args={[0.022, 0.024, 0.07, 12]} /><meshToonMaterial color="#eef7ff" transparent opacity={0.9} /></mesh>
        <mesh position={[0, 0.1, 0.012]}><cylinderGeometry args={[0.012, 0.012, 0.02, 10]} /><meshToonMaterial color={T.trim ?? '#ffffff'} /></mesh>
      </group>)}
      <mesh position={[0, 0.05, d / 2 + 0.04]}><boxGeometry args={[0.12, 0.012, 0.008]} /><meshToonMaterial color={T.trim ?? '#ffffff'} /></mesh>
      <mesh position={[0, -0.02, -d / 2 - 0.02]}><SoftBoxGeometry args={[w - 0.04, h * 0.6, 0.04]} /><meshToonMaterial color={T.color} /></mesh>
    </>}
    {T.style === 'tank' && [-1, 1].map(s => <mesh key={s} position={[s * (w / 2 - 0.07), h / 2 - 0.02, 0]}><SoftBoxGeometry args={[0.05, 0.07, d + 0.05]} /><meshToonMaterial color={T.color} /></mesh>)}
    {T.style === 'tank' && [-0.08, -0.04, 0, 0.04, 0.08].map(x => <mesh key={x} position={[x, 0.02, d / 2 + 0.021]}><boxGeometry args={[0.004, h - 0.14, 0.003]} /><meshToonMaterial color={new THREE.Color(T.color).multiplyScalar(0.88).getStyle()} /></mesh>)}
    {(T.style === 'tee' || T.style === 'crop' || T.style === 'runvest') && <TeeCollar h={h} rim={T.print === 'stripe' ? '#2b4a8a' : new THREE.Color(T.color).multiplyScalar(0.92).getStyle()} />}
    {T.style === 'blouse' && <>
      <mesh position={[0, h / 2 - 0.09, 0]}><SoftBoxGeometry args={[w + 0.09, 0.08, d + 0.09]} /><meshToonMaterial color={T.color} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[-w / 2 + 0.02 + i * (w - 0.04) / 6, h / 2 - 0.135, d / 2 + 0.047]}><sphereGeometry args={[0.018, 8, 6]} /><meshToonMaterial color={T.color} /></mesh>)}
    </>}
    {crop && T.trim && T.style === 'crop' && <mesh position={[0, h / 2 - topH, 0]}><SoftBoxGeometry args={[w + 0.045, 0.025, d + 0.06]} /><meshToonMaterial color={T.trim} /></mesh>}
    {T.print === 'hafa' && <mesh><CurvedPrintGeometry w={w} h={h} d={d} size={w * 0.74} cy={topY + 0.03} lift={0.024} /><meshBasicMaterial map={maps.hafa} transparent toneMapped={false} /></mesh>}
    </>}
    {showBottom && <>
    {/* ---- bottom ---- */}
    {B.style === 'shorts' && <>
      <mesh><BodyShellGeometry w={w} h={h} d={d} y0={hipY} y1={hipY + 0.12} mw={0.02} md={0.025} /><meshToonMaterial color={B.color} /></mesh>
      {legMode !== 'seated' && legMode !== 'cross' && [-1, 1].map(s => <group key={s}>
        {/* Mid-thigh (5부) legs */}
        <mesh position={[s * 0.088, hipY - 0.01, 0]}><RoundTorsoGeometry args={[0.16, 0.08, d * 0.8]} opts={SHORTS_LEG_ROUND} /><meshToonMaterial color={B.color} /></mesh>
        <mesh position={[s * 0.088, hipY - 0.05, 0]}><RoundTorsoGeometry args={[0.165, 0.024, d * 0.8 + 0.008]} opts={BAND_ROUND} /><meshToonMaterial color={B.trim ?? B.color} /></mesh>
      </group>)}
    </>}
    {B.style === 'leggings5' && <>
      <mesh><BodyShellGeometry w={w} h={h} d={d} y0={hipY} y1={hipY + 0.1} mw={0.012} md={0.016} /><meshToonMaterial color={B.color} /></mesh>
      {legMode !== 'seated' && legMode !== 'cross' && [-1, 1].map(s => <group key={s}>
        {/* Tight 5부 legs reaching just above the knee */}
        <mesh position={[s * 0.088, hipY - 0.04, 0]}><RoundTorsoGeometry args={[0.15, 0.15, d * 0.74]} opts={SHORTS_LEG_ROUND} /><meshToonMaterial color={B.color} /></mesh>
        <mesh position={[s * 0.088, hipY - 0.112, 0]}><RoundTorsoGeometry args={[0.152, 0.014, d * 0.74 + 0.004]} opts={BAND_ROUND} /><meshToonMaterial color={B.trim ?? B.color} /></mesh>
      </group>)}
    </>}
    {B.style === 'pants' && <mesh><BodyShellGeometry w={w} h={h} d={d} y0={hipY} y1={hipY + 0.12} mw={0.0175} md={0.0225} /><meshToonMaterial color={B.color} /></mesh>}
    {(B.style === 'mini' || B.style === 'midi' || B.style === 'long') && <Hem color={bottomMap ? '#ffffff' : B.color} map={bottomMap} width={w + (B.style === 'long' ? 0.1 : 0.08)} depth={d + (B.style === 'long' ? 0.12 : 0.1)} topY={-0.1} hipY={hipY} below={B.style === 'mini' ? 0.09 : B.style === 'midi' ? 0.2 : 0.34} legLength={legH} mode={legMode} />}
    {B.style === 'mini' && legMode === 'standing' && Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-w / 2 + i * w / 8, hipY - 0.03, d / 2 + 0.055]}><boxGeometry args={[0.004, 0.17, 0.004]} /><meshToonMaterial color="#e6e2d8" /></mesh>)}
    </>}
  </group>;
}

// ------------------------------------------------------------------ bags and apron

/** Two-tone backpack (light sky top, blue bottom) with a yellow crescent moon and stars, worn on the back. */
const PACK_TOP = { topRound: 0.4, topShrink: 0.72, botRound: 0.001, botShrink: 1, pear: 0, n: 2.8 };
const PACK_BOT = { topRound: 0.001, topShrink: 1, botRound: 0.55, botShrink: 0.78, pear: 0, n: 2.8 };
const POCKET = { topRound: 0.3, topShrink: 0.8, botRound: 0.4, botShrink: 0.75, pear: 0, n: 2.4 };

/**
 * Two-tone moon backpack: a soft rounded pack (sky top, blue bottom) on the back, round padded straps that come
 * over the shoulders, down the front of the chest and tuck under the arms back to the pack.
 */
export function MoonBackpack({ shoulderY, depth }: { shoulderY: number; depth: number }) {
  const sky = '#a9dcf5', blue = '#3f7fd0', moon = '#ffd84a';
  const packZ = -depth / 2 - 0.075, packY = shoulderY - 0.22;
  const straps = useMemo(() => [-1, 1].map(s => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(s * 0.085, shoulderY - 0.07, packZ + 0.05),
    new THREE.Vector3(s * 0.1, shoulderY - 0.005, -0.07),
    new THREE.Vector3(s * 0.105, shoulderY + 0.02, 0.0),
    new THREE.Vector3(s * 0.11, shoulderY - 0.04, depth / 2 + 0.028),
    new THREE.Vector3(s * 0.12, shoulderY - 0.17, depth / 2 + 0.032),
    new THREE.Vector3(s * 0.16, shoulderY - 0.26, depth / 2 - 0.02),
    new THREE.Vector3(s * 0.15, shoulderY - 0.3, -depth / 2 - 0.01),
    new THREE.Vector3(s * 0.11, shoulderY - 0.3, packZ + 0.05),
  ]), 64, 0.011, 8, false)), [shoulderY, depth, packZ]);
  return <group>
    {straps.map((g, i) => <mesh key={i} geometry={g}><meshToonMaterial color={blue} /></mesh>)}
    <group position={[0, packY, packZ]}>
      <mesh position={[0, 0.045, 0]}><RoundTorsoGeometry args={[0.3, 0.25, 0.13]} opts={PACK_TOP} /><meshToonMaterial color={sky} /></mesh>
      <mesh position={[0, -0.13, 0]}><RoundTorsoGeometry args={[0.302, 0.1, 0.132]} opts={PACK_BOT} /><meshToonMaterial color={blue} /></mesh>
      {/* Rounded front pocket in blue with a sky-blue zip line */}
      <mesh position={[0, -0.085, -0.058]}><RoundTorsoGeometry args={[0.22, 0.12, 0.05]} opts={POCKET} /><meshToonMaterial color={blue} /></mesh>
      <mesh position={[0, -0.04, -0.084]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.17, 0.006]} /><meshBasicMaterial color={sky} /></mesh>
      {/* Yellow crescent moon: a yellow disc with a sky disc biting into it */}
      <mesh position={[0.02, 0.075, -0.0665]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.055, 28]} /><meshBasicMaterial color={moon} /></mesh>
      <mesh position={[0.045, 0.09, -0.0675]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.05, 28]} /><meshBasicMaterial color={sky} /></mesh>
      {[[-0.085, 0.12, 0.013], [0.095, 0.135, 0.009], [-0.07, 0.03, 0.01], [0.1, 0.03, 0.007]].map(([x, y, r], i) => <mesh key={i} position={[x, y, -0.062]} rotation={[0, Math.PI, i * 0.4]}><circleGeometry args={[r, 5]} /><meshBasicMaterial color={moon} /></mesh>)}
      {/* Top handle */}
      <mesh position={[0, 0.17, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.035, 0.009, 8, 16, Math.PI]} /><meshToonMaterial color={blue} /></mesh>
    </group>
  </group>;
}

const TOTE = { topRound: 0.08, topShrink: 0.92, botRound: 0.2, botShrink: 0.7, pear: 0.04, n: 2.4 };

/** Shoulder bag: hangs at the hip on the right side, its handles curving up over the shoulder. */
export function ShoulderBag({ kind, shoulderY, w, d, h = 0.5, pose = 'IDLE', armRef }: { kind: 'RATTAN_BAG' | 'ECO_BAG_PURPLE' | 'ECO_BAG_BROWN'; shoulderY: number; w: number; d: number; h?: number; pose?: string; armRef?: React.RefObject<THREE.Group> }) {
  const mode = legModeFor(pose);
  const seated = mode === 'seated' || mode === 'cross';
  const yawRef = useRef<THREE.Group>(null), swayRef = useRef<THREE.Group>(null);
  // Live motion: when the arm on the bag side reaches forward or out (eating, cooking, hugging, waving) the bag
  // slides round to the back of the shoulder so the arm never goes through it; while walking it sways gently.
  useFrame((_, dt) => {
    if (seated) return;
    const a = armRef?.current, k = 1 - Math.pow(0.001, dt);
    const pitch = a ? -a.rotation.x : 0, roll = a ? Math.abs(a.rotation.z) : 0;
    const busy = Math.min(1, Math.max(0, (Math.abs(pitch) - 0.35) / 0.45) + Math.max(0, (roll - 0.4) / 0.5));
    if (yawRef.current) yawRef.current.rotation.y += (0.7 * busy - yawRef.current.rotation.y) * k;
    if (swayRef.current) {
      const walk = busy > 0.05 ? 0 : -pitch * 0.35;
      swayRef.current.rotation.x += (walk - swayRef.current.rotation.x) * k;
    }
  });
  const rattan = kind === 'RATTAN_BAG';
  const color = kind === 'ECO_BAG_PURPLE' ? '#b39ae6' : kind === 'ECO_BAG_BROWN' ? '#a07a54' : '#d9b27a';
  const strapColor = rattan ? '#8a5a34' : color;
  const weave = useMemo(() => rattan ? tex(64, 64, g => { g.fillStyle = '#dcb47c'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#b88d52'; g.lineWidth = 3; for (let i = -64; i < 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } }, [3, 3]) : undefined, [rattan]);
  // Bag hangs just outside the hip, a little behind the arm; handles run up to the top of the shoulder.
  // Kept clear of the arm and mitten hand (arm hangs at about x = w/2 + 0.06 with a ~0.05 radius).
  // The arm's outer edge is at about w/2 + 0.11, so the bag (half as thick as 0.05) rests right against it
  // instead of hanging in the air beside it.
  const bx = w / 2 + (rattan ? 0.165 : 0.14), by = shoulderY - 0.42, bz = -0.06;
  const bagTop = by + (rattan ? 0.11 : 0.13);
  const handles = useMemo(() => [-1, 1].map(s2 => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(bx, bagTop - 0.01, bz + s2 * 0.06),
    new THREE.Vector3(bx + 0.005, bagTop + 0.13, bz + s2 * 0.045),
    new THREE.Vector3(w / 2 + 0.1, shoulderY + 0.05, -0.01 + s2 * 0.035),
    new THREE.Vector3(w / 2 + 0.03, shoulderY + 0.06, s2 * 0.03),
    new THREE.Vector3(w / 2 - 0.05, shoulderY + 0.025, s2 * 0.028),
  ]), 24, rattan ? 0.007 : 0.011, 6, false)), [bx, bagTop, bz, w, shoulderY, rattan]);
  // Seated: the bag rests on the seat beside the hip, handles flopped over its top.
  const seatY = shoulderY - h + 0.02;
  const flop = useMemo(() => [-1, 1].map(s2 => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.12, s2 * 0.06), new THREE.Vector3(0.03, 0.19, s2 * 0.035), new THREE.Vector3(0.07, 0.2, 0), new THREE.Vector3(0.09, 0.15, -s2 * 0.01),
  ]), 16, rattan ? 0.007 : 0.011, 6, false)), [rattan]);
  const body = <group rotation={[0, rattan ? 0.12 : 0.35, 0]}>
      {rattan ? <>
        {/* Round woven rattan bag (face sideways) with a leather trim ring and a little clasp */}
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.115, 0.115, 0.06, 28]} /><meshToonMaterial color="#ffffff" map={weave} /></mesh>
        {[-1, 1].map(s2 => <mesh key={s2} position={[s2 * 0.031, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.112, 0.006, 6, 28]} /><meshToonMaterial color="#8a5a34" /></mesh>)}
        <mesh position={[0.034, 0.02, 0]}><boxGeometry args={[0.01, 0.03, 0.02]} /><meshStandardMaterial color="#d9b04a" metalness={0.6} roughness={0.3} /></mesh>
      </> : <>
        {/* Canvas tote: soft box with a folded top hem and a small round print */}
        <mesh><RoundTorsoGeometry args={[0.05, 0.26, 0.22]} opts={TOTE} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0, 0.12, 0]}><RoundTorsoGeometry args={[0.058, 0.026, 0.226]} opts={BAND_ROUND} /><meshToonMaterial color={new THREE.Color(color).multiplyScalar(0.88).getStyle()} /></mesh>
        {[-1, 1].map(s2 => <mesh key={s2} position={[s2 * 0.0265, -0.01, 0]} rotation={[0, s2 * Math.PI / 2, 0]}><circleGeometry args={[0.042, 16]} /><meshBasicMaterial color={kind === 'ECO_BAG_PURPLE' ? '#fff4d6' : '#f3e6cf'} /></mesh>)}
      </>}
    </group>;
  if (seated) return <group position={[w / 2 + 0.16, seatY + (rattan ? 0.115 : 0.13), 0.03]} rotation={[0, 0, -0.12]}>
    {body}
    {flop.map((g, i) => <mesh key={i} geometry={g}><meshToonMaterial color={strapColor} /></mesh>)}
  </group>;
  return <group ref={yawRef}>
    <group position={[w / 2 - 0.02, shoulderY + 0.04, 0]}><group ref={swayRef}><group position={[-(w / 2 - 0.02), -(shoulderY + 0.04), 0]}>
      <group position={[bx, by, bz]}>{body}</group>
      {handles.map((g, i) => <mesh key={i} geometry={g}><meshToonMaterial color={strapColor} /></mesh>)}
    </group></group></group>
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
    {/* Bib follows the round front of the body */}
    <mesh position={[0, -h / 2, 0]}><CurvedPrintGeometry w={w} h={h} d={d} size={w * 0.92} sizeY={h * 0.92} cy={-h * 0.04} lift={0.026} /><meshStandardMaterial color="#fbfbf8" roughness={0.15} metalness={0.05} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -h / 2, 0]}><CurvedPrintGeometry w={w} h={h} d={d} size={w * 0.56} cy={h * 0.1} lift={0.03} /><meshBasicMaterial map={crab} transparent toneMapped={false} /></mesh>
    <mesh position={[0, -h / 2, 0]}><BodyShellGeometry w={w} h={h} d={d} y0={-h * 0.24} y1={-h * 0.18} mw={0.026} md={0.032} /><meshToonMaterial color="#f1f1ee" /></mesh>
    <mesh position={[0, 0.03, 0.01]} rotation={[Math.PI / 2 - 0.25, 0, 0]}><torusGeometry args={[0.1, 0.008, 6, 20, Math.PI]} /><meshToonMaterial color="#f1f1ee" /></mesh>
  </group>;
}
