import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Toy-like kitchen cookware: chunky pastel shells, a thick white rim, a dark non-stick inside with a
 * soft honeycomb pattern, and rounded navy handles with a grip band and hanging hole.
 * Origin = the bottom of the pan, resting on the burner grate.
 */

const NAVY = '#2f2f52';
let honeyTex: THREE.CanvasTexture | null = null;
function honeycomb() {
  if (honeyTex) return honeyTex;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#34415a'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#4a5a78'; ctx.lineWidth = 2;
  const r = 12, h = Math.sqrt(3) * r;
  for (let row = -1; row < 256 / h + 1; row++) for (let col = -1; col < 256 / (r * 1.5) + 1; col++) {
    const x = col * r * 1.5, y = row * h + (col % 2 ? h / 2 : 0);
    ctx.beginPath();
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.closePath(); ctx.stroke();
  }
  honeyTex = new THREE.CanvasTexture(c); honeyTex.colorSpace = THREE.SRGBColorSpace;
  return honeyTex;
}

/** Long navy handle with a grey collar and a hole near the end, pointing along +x. */
function PanHandle({ len = 0.24, at = 0.15, y = 0.05 }: { len?: number; at?: number; y?: number }) {
  return <group position={[at, y, 0]} rotation={[0, 0, 0.18]}>
    <mesh position={[0.03, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.05, 14]} /><meshStandardMaterial color="#d8dde6" roughness={0.4} metalness={0.3} /></mesh>
    <mesh position={[0.05 + len / 2, 0, 0]} scale={[1, 0.55, 1]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.028, len, 6, 14]} /><meshStandardMaterial color={NAVY} roughness={0.5} /></mesh>
    <mesh position={[0.05 + len * 0.85, 0.016, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.8, 1, 1]}><torusGeometry args={[0.011, 0.004, 6, 14]} /><meshStandardMaterial color="#ffffff" /></mesh>
  </group>;
}

/** Shallow frying pan: lathe-turned pastel shell, white rolled rim, honeycomb inside. */
export function CuteFryPan({ color = '#f4cf4d', r = 0.15 }: { color?: string; r?: number }) {
  const shell = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.72, 0), new THREE.Vector2(r * 0.86, 0.006), new THREE.Vector2(r * 0.95, 0.025), new THREE.Vector2(r, 0.06),
  ], 36), [r]);
  return <group>
    <mesh geometry={shell} castShadow><meshStandardMaterial color={color} roughness={0.45} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.061, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.011, 10, 40]} /><meshStandardMaterial color="#ffffff" roughness={0.35} /></mesh>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.84, 36]} /><meshStandardMaterial map={honeycomb()} roughness={0.5} /></mesh>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[r * 0.95, r * 0.84, 0.035, 36, 1, true]} /><meshStandardMaterial color="#3c4964" roughness={0.5} side={THREE.BackSide} /></mesh>
    <PanHandle at={r} />
  </group>;
}

/** Deep enamel pot with a white rim, two loop handles and (optionally) a lid with a round knob. */
export function CutePot({ color = '#ff9fb4', r = 0.12, h = 0.16, lid = false }: { color?: string; r?: number; h?: number; lid?: boolean }) {
  const shell = useMemo(() => new THREE.LatheGeometry([
    new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.85, 0), new THREE.Vector2(r * 0.97, 0.015), new THREE.Vector2(r, 0.04), new THREE.Vector2(r, h),
  ], 36), [r, h]);
  return <group>
    <mesh geometry={shell} castShadow><meshStandardMaterial color={color} roughness={0.45} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.012, 10, 40]} /><meshStandardMaterial color="#ffffff" roughness={0.35} /></mesh>
    <mesh position={[0, h * 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r + 0.002, 0.005, 6, 40]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {[-1, 1].map(s => <group key={s} position={[s * (r + 0.012), h * 0.78, 0]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.3, 1]}><torusGeometry args={[0.024, 0.009, 8, 16, Math.PI]} /><meshStandardMaterial color={NAVY} /></mesh>
    </group>)}
    {lid && <group position={[0, h + 0.008, 0]}>
      <mesh scale={[1, 0.22, 1]}><sphereGeometry args={[r * 1.02, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ffffff" roughness={0.3} /></mesh>
      <mesh position={[0, r * 0.24, 0]}><sphereGeometry args={[0.02, 12, 10]} /><meshStandardMaterial color={NAVY} /></mesh>
    </group>}
  </group>;
}

/** Rounded kettle in pastel enamel with a white lid and navy knob. */
export function CuteKettle({ color = '#9fd8e0' }: { color?: string }) {
  return <group>
    <mesh position={[0, 0.08, 0]} scale={[1, 0.85, 1]} castShadow><sphereGeometry args={[0.09, 24, 16]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
    <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.045, 0.05, 0.02, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 0.17, 0]}><sphereGeometry args={[0.016, 10, 8]} /><meshStandardMaterial color={NAVY} /></mesh>
    <mesh position={[0.1, 0.1, 0]} rotation={[0, 0, -0.9]}><cylinderGeometry args={[0.009, 0.018, 0.11, 10]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
    <mesh position={[0, 0.16, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.06, 0.01, 8, 18, Math.PI]} /><meshStandardMaterial color={NAVY} /></mesh>
  </group>;
}

/** Square tamago pan / grill plate in the same style. */
export function CuteSquarePan({ color = '#f4cf4d', w = 0.2, d = 0.16, ridges = false }: { color?: string; w?: number; d?: number; ridges?: boolean }) {
  return <group>
    <mesh position={[0, 0.02, 0]} castShadow><boxGeometry args={[w + 0.02, 0.04, d + 0.02]} /><meshStandardMaterial color={color} roughness={0.45} /></mesh>
    <mesh position={[0, 0.041, 0]}><boxGeometry args={[w, 0.004, d]} /><meshStandardMaterial map={ridges ? undefined : honeycomb()} color={ridges ? '#34415a' : '#ffffff'} /></mesh>
    {ridges && [-0.4, -0.2, 0, 0.2, 0.4].map(k => <mesh key={k} position={[k * w, 0.046, 0]}><boxGeometry args={[0.008, 0.008, d * 0.95]} /><meshStandardMaterial color="#4a5a78" /></mesh>)}
    {[-1, 1].map(s => <mesh key={s} position={[0, 0.042, s * (d / 2 + 0.008)]}><boxGeometry args={[w + 0.02, 0.012, 0.012]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    {[-1, 1].map(s => <mesh key={`x${s}`} position={[s * (w / 2 + 0.008), 0.042, 0]}><boxGeometry args={[0.012, 0.012, d + 0.03]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    <PanHandle at={w / 2 + 0.01} y={0.035} />
  </group>;
}
