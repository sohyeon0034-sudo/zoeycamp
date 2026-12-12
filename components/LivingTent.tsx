import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { drawFrame } from './OutdoorCinema';
import * as THREE from 'three';
import { TentState } from '../types';
import { RoundedBox } from '@react-three/drei';
import { PATTERN_ACCENT, RUG_SHAPE, rugTexture } from './TentLooks';

export default function LivingTent({ tent, texture, color, watching = false }: { tent: TentState; texture: THREE.Texture; color: string; watching?: boolean }) {
  if (tent.type === 'OUTDOOR') return <OutdoorTent tent={tent} texture={texture} color={color} watching={watching} />;
  if (tent.type === 'WINDOW') return <DomeTent tent={tent} texture={texture} color={color} watching={watching} />;
  if (tent.type === 'SQUARE') return <CabinTent tent={tent} texture={texture} color={color} watching={watching} />;
  if (tent.type === 'CAMPER') return <CamperVan tent={tent} texture={texture} color={color} watching={watching} />;
  const scale = tent.size === 'SMALL' ? 0.8 : tent.size === 'LARGE' ? 1.2 : 1;
  const timber = '#765d45';
  const fabric = { color, map: texture, roughness: 0.92, side: THREE.DoubleSide };
  const gable = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.6, 2.08); shape.lineTo(0, 2.9); shape.lineTo(1.6, 2.08); shape.closePath();
    return shape;
  }, []);
  return <group scale={scale}>
    {/* Raised groundsheet and porch make the interior read as a usable room. */}
    <mesh position={[0, 0.045, 0.55]} receiveShadow><boxGeometry args={[3.3, 0.09, 4.8]} /><meshStandardMaterial color="#9c805d" roughness={0.9} /></mesh>
    <mesh position={[0, 0.098, -0.1]} receiveShadow><boxGeometry args={[3.12, 0.016, 3.45]} /><meshStandardMaterial color="#c9ae86" roughness={0.95} /></mesh>
    {/* Solid lower walls with genuine window openings on both sides. */}
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * 1.6, 0.48, 0]} castShadow><boxGeometry args={[0.045, 0.8, 3.6]} /><meshStandardMaterial {...fabric} /></mesh>
      <mesh position={[side * 1.6, 1.97, 0]} castShadow><boxGeometry args={[0.045, 0.26, 3.6]} /><meshStandardMaterial {...fabric} /></mesh>
      {[-1.35, 1.35].map(z => <mesh key={z} position={[side * 1.6, 1.36, z]} castShadow><boxGeometry args={[0.045, 1.02, 0.9]} /><meshStandardMaterial {...fabric} /></mesh>)}
      <mesh position={[side * 1.605, 1.36, 0]}><boxGeometry args={[0.012, 0.94, 1.8]} /><meshStandardMaterial color="#a4c4bf" transparent opacity={0.2} roughness={0.25} depthWrite={false} /></mesh>
      <mesh position={[side * 1.62, 1.36, 0]}><boxGeometry args={[0.03, 1.03, 0.035]} /><meshStandardMaterial color={timber} /></mesh>
      <mesh position={[side * 1.62, 1.36, 0]}><boxGeometry args={[0.03, 0.035, 1.8]} /><meshStandardMaterial color={timber} /></mesh>
      <mesh position={[side * 1.56, 1.36, -0.83]}><boxGeometry args={[0.05, 1, 0.14]} /><meshStandardMaterial color="#efe2c6" /></mesh>
    </group>)}
    <mesh position={[0, 1.1, -1.8]} castShadow><boxGeometry args={[3.2, 2.05, 0.045]} /><meshStandardMaterial {...fabric} /></mesh>
    {/* Full-height double entrance, not a doorway painted on a closed shell. */}
    {[-1, 1].map(side => <mesh key={side} position={[side * 1.22, 1.08, 1.8]} castShadow><boxGeometry args={[0.76, 2.05, 0.045]} /><meshStandardMaterial {...fabric} /></mesh>)}
    {[1.82, -1.82].map(z => <mesh key={z} position={[0, 0, z]}><shapeGeometry args={[gable]} /><meshStandardMaterial {...fabric} /></mesh>)}
    {tent.isDoorOpen ? [-1, 1].map(side => <mesh key={side} position={[side * 0.85, 1.12, 1.83]}><cylinderGeometry args={[0.085, 0.085, 1.98, 12]} /><meshStandardMaterial {...fabric} /></mesh>) : [-1, 1].map(side => <mesh key={side} position={[side * 0.42, 1.08, 1.84]}><boxGeometry args={[0.84, 2.04, 0.025]} /><meshStandardMaterial {...fabric} /></mesh>)}
    {/* Broad fabric roof, exposed poles, and a usable front awning. */}
    {[-1, 1].map(side => <mesh key={side} position={[side * 0.85, 2.5, 0]} rotation={[0, 0, side * -0.45]} castShadow><boxGeometry args={[1.91, 0.055, 3.95]} /><meshStandardMaterial {...fabric} /></mesh>)}
    <mesh position={[0, 2.92, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 3.95, 10]} /><meshStandardMaterial color={timber} /></mesh>
    {[-1.55, 1.55].flatMap(x => [-1.75, 1.75].map(z => <mesh key={`${x}-${z}`} position={[x, 1.1, z]}><cylinderGeometry args={[0.035, 0.04, 2.12, 10]} /><meshStandardMaterial color={timber} /></mesh>))}
    <mesh position={[0, 2.05, 2.48]} rotation={[0.12, 0, 0]} castShadow><boxGeometry args={[3.35, 0.045, 1.45]} /><meshStandardMaterial color={tent.type === 'TRIANGLE' ? color : '#e5d3ad'} map={tent.type === 'TRIANGLE' ? texture : undefined} side={THREE.DoubleSide} /></mesh>
    {[-1.58, 1.58].map(x => <mesh key={x} position={[x, 1.02, 3.14]}><cylinderGeometry args={[0.025, 0.03, 2.04, 8]} /><meshStandardMaterial color={timber} /></mesh>)}
    <TentInterior tent={tent} watching={watching} />
  </group>;
}

/** Bed, trunk, plant and hanging lamp shared by every tent style (bed on the right, pillow at the back). */
export const TENT_BED = { x: 0.98, top: 0.28, footZ: 0 };

function TentTV({ playing }: { playing: boolean }) {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 144;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  const last = useRef(-1);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (last.current >= 0 && (!playing || t - last.current < 0.15)) return;
    last.current = t;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (playing) drawFrame(ctx, ['ocean', 'cartoon', 'space'][Math.floor(t / 20) % 3], t);
    else { ctx.fillStyle = '#15181c'; ctx.fillRect(0, 0, 256, 144); }
    tex.needsUpdate = true;
  });
  // Low cabinet against the left wall, screen facing into the tent (+x).
  return <group position={[-1.22, 0.1, 0.45]} rotation={[0, Math.PI / 2, 0]}>
    <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.8, 0.32, 0.3]} /><meshStandardMaterial color="#b98a57" /></mesh>
    {[-0.2, 0.2].map(x => <mesh key={x} position={[x, 0.16, 0.152]}><boxGeometry args={[0.34, 0.24, 0.005]} /><meshStandardMaterial color="#a77b4f" /></mesh>)}
    <mesh position={[0, 0.34, 0]}><boxGeometry args={[0.18, 0.04, 0.12]} /><meshStandardMaterial color="#2b2b2b" /></mesh>
    <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.78, 0.46, 0.04]} /><meshStandardMaterial color="#1c1c1f" /></mesh>
    <mesh position={[0, 0.62, 0.021]}><planeGeometry args={[0.72, 0.405]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
  </group>;
}

function TentInterior({ tent, watching, lampY = 1.87, ceiling }: { tent: TentState; watching: boolean; lampY?: number; /** Height the lamp cord hangs from (default: as before). */ ceiling?: number }) {
  const top = ceiling ?? lampY + 0.9;
  const cord = Math.max(0.05, top - lampY - 0.1);
  const timber = '#765d45';
  return <>
    <TentRug id={tent.rug} />
    {/* Keep the middle free for the avatar; furniture stays against the walls. */}
    <mesh position={[0.98, 0.18, -0.75]}><boxGeometry args={[0.68, 0.2, 1.5]} /><meshStandardMaterial color="#d9ceb3" /></mesh>
    <mesh position={[0.98, 0.31, -1.2]}><boxGeometry args={[0.53, 0.12, 0.37]} /><meshStandardMaterial color="#98ac94" /></mesh>
    <group position={[-1.1, 0.1, -0.45]}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.29, 0.25, 0.3, 20]} /><meshStandardMaterial color="#ad8a61" /></mesh>
      <mesh position={[0, 0.37, 0]}><boxGeometry args={[0.3, 0.13, 0.12]} /><meshStandardMaterial color="#e5d9bc" /></mesh>
      <mesh position={[-0.07, 0.37, 0.065]}><circleGeometry args={[0.04, 14]} /><meshStandardMaterial color="#675f50" /></mesh>
    </group>
    <mesh position={[0.4, 0.16, 0.55]} scale={[1, 0.32, 1]}><sphereGeometry args={[0.25, 20, 12]} /><meshStandardMaterial color="#a3b194" /></mesh>
    <mesh position={[0, lampY + 0.1 + cord / 2, 0]}><cylinderGeometry args={[0.012, 0.012, cord, 8]} /><meshStandardMaterial color={timber} /></mesh>
    <mesh position={[0, lampY, 0]}><sphereGeometry args={[0.105, 16, 12]} /><meshStandardMaterial color={tent.isLit ? '#fff1c7' : '#c6bd9e'} emissive="#ffd49a" emissiveIntensity={tent.isLit ? 1.4 : 0} /></mesh>
    {tent.isLit && <pointLight position={[0, lampY - 0.07, 0]} color="#ffdca5" intensity={3} distance={6} decay={2} />}
    {/* Soft blanket on the bed */}
    <mesh position={[0.98, 0.295, -0.45]}><boxGeometry args={[0.7, 0.03, 0.9]} /><meshStandardMaterial color="#f2c6cf" roughness={1} /></mesh>
    {tent.tv && <TentTV playing={watching} />}
  </>;
}

/**
 * Outdoor-style tunnel tent: two-tone flysheet over three arched poles, a dark bathtub floor skirt,
 * a front vestibule, guy lines and stakes. Same footprint and furniture as the cabin tent.
 */
function OutdoorTent({ tent, texture, color, watching }: { tent: TentState; texture: THREE.Texture; color: string; watching: boolean }) {
  const scale = tent.size === 'SMALL' ? 0.8 : tent.size === 'LARGE' ? 1.2 : 1;
  const fly = { color, map: texture, roughness: 0.75, side: THREE.DoubleSide };
  const H = 1.3; // vertical stretch of the 1.6m-radius tunnel → ~2.1m tall
  return <group scale={scale}>
    <mesh position={[0, 0.045, 0.55]} receiveShadow><boxGeometry args={[3.3, 0.09, 4.8]} /><meshStandardMaterial color="#8a8f86" roughness={0.95} /></mesh>
    {/* Tunnel body */}
    <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, H]} castShadow>
      <cylinderGeometry args={[1.62, 1.62, 3.6, 28, 1, true, Math.PI / 2, Math.PI]} /><meshStandardMaterial {...fly} />
    </mesh>
    {/* Contrast bathtub skirt along the bottom */}
    {[-1, 1].map(side => <mesh key={side} position={[side * 1.6, 0.25, 0]}><boxGeometry args={[0.05, 0.32, 3.62]} /><meshStandardMaterial color="#3a3f44" roughness={0.9} /></mesh>)}
    {/* Back wall */}
    <mesh position={[0, 0.09, -1.8]} scale={[1, H, 1]}><circleGeometry args={[1.62, 28, 0, Math.PI]} /><meshStandardMaterial {...fly} /></mesh>
    {/* Front: closed panel, or rolled-up door with a mesh inner door */}
    {tent.isDoorOpen
      ? <>
          <mesh position={[0, 0.09, 1.8]} scale={[1, H, 1]}><ringGeometry args={[1.05, 1.62, 28, 1, 0, Math.PI]} /><meshStandardMaterial {...fly} /></mesh>
          <mesh position={[0, 1.4, 1.84]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 1.3, 10]} /><meshStandardMaterial color="#e8742c" /></mesh>
        </>
      : <mesh position={[0, 0.09, 1.8]} scale={[1, H, 1]}><circleGeometry args={[1.62, 28, 0, Math.PI]} /><meshStandardMaterial {...fly} /></mesh>}
    {/* Arched poles (orange like expedition tents) */}
    {[-1.75, -0.6, 0.6, 1.75].map(z => <mesh key={z} position={[0, 0.09, z]} scale={[1, H, 1]}><torusGeometry args={[1.65, 0.03, 6, 28, Math.PI]} /><meshStandardMaterial color="#e8742c" /></mesh>)}
    {/* Ridge seam */}
    <mesh position={[0, 0.09 + 1.62 * H + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 3.6, 8]} /><meshStandardMaterial color="#3a3f44" /></mesh>
    {/* Vestibule awning on trekking poles */}
    <mesh position={[0, 1.75, 2.35]} rotation={[0.35, 0, 0]} castShadow><boxGeometry args={[2.4, 0.04, 1.2]} /><meshStandardMaterial {...fly} /></mesh>
    {[-1.05, 1.05].map(x => <mesh key={x} position={[x, 0.78, 2.9]}><cylinderGeometry args={[0.02, 0.02, 1.56, 6]} /><meshStandardMaterial color="#9aa0a6" metalness={0.7} /></mesh>)}
    {/* Guy lines and stakes */}
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => {
      const from = new THREE.Vector3(sx * 1.2, 1.6, sz * 1.2);
      const to = new THREE.Vector3(sx * 2.4, 0.05, sz * 2.4);
      const mid = from.clone().add(to).multiplyScalar(0.5);
      const len = from.distanceTo(to);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
      return <group key={i}>
        <mesh position={mid} quaternion={q}><cylinderGeometry args={[0.006, 0.006, len, 4]} /><meshStandardMaterial color="#f2f2f2" /></mesh>
        <mesh position={[to.x, 0.08, to.z]}><cylinderGeometry args={[0.02, 0.01, 0.16, 5]} /><meshStandardMaterial color="#c0c4c8" metalness={0.7} /></mesh>
      </group>;
    })}
    <TentInterior tent={tent} watching={watching} lampY={1.6} />
  </group>;
}

/** The rug in the middle of the floor: round or rectangular, with its own painted pattern. */
function TentRug({ id }: { id: string }) {
  const tex = useMemo(() => rugTexture(id), [id]);
  const shape = RUG_SHAPE[id] ?? 'round';
  return <mesh position={[-0.15, 0.112, 0.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    {shape === 'round' ? <circleGeometry args={[0.95, 40]} /> : <planeGeometry args={[1.5, 2.0]} />}
    <meshStandardMaterial map={tex} roughness={1} polygonOffset polygonOffsetFactor={-1} />
  </mesh>;
}

type StyleProps = { tent: TentState; texture: THREE.Texture; color: string; watching: boolean };
const sizeScale = (tent: TentState) => tent.size === 'SMALL' ? 0.8 : tent.size === 'LARGE' ? 1.2 : 1;

/** Round dome tent: a puffy patterned shell over crossing poles, with an arched door. */
function DomeTent({ tent, texture, color, watching }: StyleProps) {
  const fly = { color, map: texture, roughness: 0.85, side: THREE.DoubleSide };
  const R = 2.05, H = 0.95;
  return <group scale={sizeScale(tent)}>
    <mesh position={[0, 0.045, 0.3]} receiveShadow><cylinderGeometry args={[2.25, 2.3, 0.09, 40]} /><meshStandardMaterial color="#c9ae86" roughness={0.95} /></mesh>
    {/* Shell: open at the front when the door is rolled up */}
    <mesh position={[0, 0.09, 0]} scale={[1, H, 1]} castShadow>
      <sphereGeometry args={[R, 40, 20, tent.isDoorOpen ? Math.PI * 0.62 : 0, tent.isDoorOpen ? Math.PI * 1.76 : Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial {...fly} />
    </mesh>
    {/* Crossing poles */}
    {[Math.PI / 4, -Math.PI / 4].map(r => <mesh key={r} position={[0, 0.09, 0]} rotation={[0, r, 0]} scale={[1, H, 1]}><torusGeometry args={[R + 0.02, 0.028, 6, 40, Math.PI]} /><meshStandardMaterial color="#fff6e8" /></mesh>)}
    {/* Door trim (zipper arch) and a little rolled flap */}
    <mesh position={[0, 0.09, R * 0.93]} rotation={[0, 0, 0]} scale={[1, 1.55, 1]}><torusGeometry args={[0.78, 0.03, 6, 24, Math.PI]} /><meshStandardMaterial color="#fff6e8" /></mesh>
    {tent.isDoorOpen && <mesh position={[0, 1.3, R * 0.9]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 1.4, 12]} /><meshStandardMaterial {...fly} /></mesh>}
    {/* Top cap and little window */}
    <mesh position={[0, 0.09 + R * H, 0]}><sphereGeometry args={[0.12, 14, 10]} /><meshStandardMaterial color="#fff6e8" /></mesh>
    <mesh position={[R * 0.78, 1.05, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.32, 24]} /><meshStandardMaterial color="#cfe9ef" transparent opacity={0.55} side={THREE.DoubleSide} /></mesh>
    <TentInterior tent={tent} watching={watching} lampY={1.45} ceiling={1.95} />
  </group>;
}

/** Canvas cabin: straight walls on a timber frame, a gentle roof with overhang, windows and a porch. */
function CabinTent({ tent, texture, color, watching }: StyleProps) {
  const fabric = { color, map: texture, roughness: 0.9, side: THREE.DoubleSide };
  const timber = '#8a6a4b', W = 3.3, D = 3.7, Hh = 2.0;
  return <group scale={sizeScale(tent)}>
    <mesh position={[0, 0.06, 0.45]} receiveShadow castShadow><boxGeometry args={[W + 0.3, 0.12, D + 1.1]} /><meshStandardMaterial color="#b08a60" roughness={0.9} /></mesh>
    {/* Walls */}
    <mesh position={[0, Hh / 2 + 0.1, -D / 2]} castShadow><boxGeometry args={[W, Hh, 0.05]} /><meshStandardMaterial {...fabric} /></mesh>
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[s * W / 2, Hh / 2 + 0.1, 0]} castShadow><boxGeometry args={[0.05, Hh, D]} /><meshStandardMaterial {...fabric} /></mesh>
      {/* Window with cream frame */}
      <mesh position={[s * (W / 2 + 0.03), 1.25, -0.2]}><boxGeometry args={[0.02, 0.7, 1.1]} /><meshStandardMaterial color="#d6eef2" transparent opacity={0.6} /></mesh>
      <mesh position={[s * (W / 2 + 0.04), 1.25, -0.2]}><boxGeometry args={[0.02, 0.06, 1.2]} /><meshStandardMaterial color="#fff6e6" /></mesh>
      <mesh position={[s * (W / 2 + 0.04), 1.25, -0.2]}><boxGeometry args={[0.02, 0.78, 0.06]} /><meshStandardMaterial color="#fff6e6" /></mesh>
      {/* Front wall halves either side of the door */}
      <mesh position={[s * (W / 2 - 0.55), Hh / 2 + 0.1, D / 2]} castShadow><boxGeometry args={[1.1, Hh, 0.05]} /><meshStandardMaterial {...fabric} /></mesh>
    </group>)}
    {/* Door: open = tied back panels, closed = fabric panel */}
    {tent.isDoorOpen
      ? [-1, 1].map(s => <mesh key={s} position={[s * 0.5, 1.1, D / 2 + 0.03]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 1.9, 10]} /><meshStandardMaterial {...fabric} /></mesh>)
      : <mesh position={[0, Hh / 2 + 0.1, D / 2]}><boxGeometry args={[1.1, Hh, 0.04]} /><meshStandardMaterial {...fabric} /></mesh>}
    {/* Timber corner posts and top plates */}
    {[-1, 1].flatMap(sx => [-1, 1].map(sz => <mesh key={`${sx}${sz}`} position={[sx * W / 2, Hh / 2 + 0.1, sz * D / 2]}><boxGeometry args={[0.1, Hh, 0.1]} /><meshStandardMaterial color={timber} /></mesh>))}
    {/* Roof: two shallow planes with overhang and a ridge beam */}
    {[-1, 1].map(s => <mesh key={s} position={[s * W / 4 * 1.05, Hh + 0.42, 0.2]} rotation={[0, 0, s * -0.32]} castShadow><boxGeometry args={[W / 2 * 1.18, 0.08, D + 1.0]} /><meshStandardMaterial color="#f4ead8" roughness={0.85} /></mesh>)}
    <mesh position={[0, Hh + 0.66, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, D + 1.0, 8]} /><meshStandardMaterial color={timber} /></mesh>
    {/* Gable triangles */}
    {[-D / 2, D / 2].map(z => <mesh key={z} position={[0, Hh + 0.1, z]}><shapeGeometry args={[(() => { const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(0, 0.55); sh.lineTo(W / 2, 0); sh.closePath(); return sh; })()]} /><meshStandardMaterial {...fabric} /></mesh>)}
    {/* Porch posts and a string of bunting */}
    {[-1, 1].map(s => <mesh key={s} position={[s * (W / 2 + 0.05), 1.15, D / 2 + 0.75]}><boxGeometry args={[0.08, 2.1, 0.08]} /><meshStandardMaterial color={timber} /></mesh>)}
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-1.5 + i * 0.375, 2.0 - Math.sin(i / 8 * Math.PI) * 0.15, D / 2 + 0.76]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.09, 0.18, 3]} /><meshStandardMaterial color={['#ffb5a7', '#ffe08a', '#a8e0d1', '#c9b8ff'][i % 4]} /></mesh>)}
    <TentInterior tent={tent} watching={watching} lampY={1.75} ceiling={2.45} />
  </group>;
}

/** Retro camper van: cream-and-colour body with rounded corners, round windows, chrome wheels and a patterned
 *  pull-out awning. The floor sits low like the tents so the bed and the resting character stay visible. */
function CamperVan({ tent, texture, color, watching }: StyleProps) {
  const accent = PATTERN_ACCENT[tent.pattern] ?? '#7db6aa';
  const cream = '#fff7ea', W = 3.3, D = 3.8, H = 2.05;
  const paint = (c: string) => <meshStandardMaterial color={c} roughness={0.4} />;
  return <group scale={sizeScale(tent)}>
    <mesh position={[0, 0.06, 0]} receiveShadow><boxGeometry args={[W, 0.12, D]} /><meshStandardMaterial color="#d9c4a2" roughness={0.9} /></mesh>
    {/* Side walls: colour band below, cream above, with round porthole windows */}
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[s * W / 2, 0.62, 0]} castShadow><boxGeometry args={[0.08, 1.0, D]} />{paint(accent)}</mesh>
      <mesh position={[s * W / 2, 1.6, 0]} castShadow><boxGeometry args={[0.08, 0.96, D]} />{paint(cream)}</mesh>
      <mesh position={[s * (W / 2 + 0.045), 1.12, 0]}><boxGeometry args={[0.02, 0.06, D]} /><meshStandardMaterial color="#ffffff" /></mesh>
      {[-0.9, 0.5].map(z => <group key={z} position={[s * (W / 2 + 0.045), 1.55, z]} rotation={[0, s * Math.PI / 2, 0]}>
        <mesh><circleGeometry args={[0.3, 24]} /><meshStandardMaterial color="#a8dbe6" roughness={0.1} side={THREE.DoubleSide} /></mesh>
        <mesh><torusGeometry args={[0.3, 0.035, 8, 28]} /><meshStandardMaterial color="#f4f4f2" metalness={0.4} roughness={0.3} /></mesh>
      </group>)}
    </group>)}
    {/* Rounded vertical corners soften the box */}
    {[-1, 1].flatMap(sx => [-1, 1].map(sz => <mesh key={`${sx}${sz}`} position={[sx * W / 2, 1.1, sz * D / 2]}><cylinderGeometry args={[0.12, 0.12, 2.0, 14]} />{paint(sz < 0 ? accent : cream)}</mesh>))}
    <mesh position={[0, H / 2 + 0.1, -D / 2]} castShadow><boxGeometry args={[W, H, 0.08]} />{paint(cream)}</mesh>
    {/* Rounded roof */}
    <mesh position={[0, H + 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.24]} castShadow><cylinderGeometry args={[W / 2 + 0.1, W / 2 + 0.1, D + 0.2, 32, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color={cream} roughness={0.4} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, H + 0.12, -0.6]}><boxGeometry args={[1.0, 0.08, 0.8]} /><meshStandardMaterial color="#e9e4da" /></mesh>
    {/* Rear doorway (entrance) */}
    {[-1, 1].map(s => <mesh key={s} position={[s * (W / 2 - 0.5), H / 2 + 0.1, D / 2]} castShadow><boxGeometry args={[1.0, H, 0.08]} />{paint(s < 0 ? accent : cream)}</mesh>)}
    {!tent.isDoorOpen && <mesh position={[0, H / 2 + 0.1, D / 2]}><boxGeometry args={[1.3, H, 0.06]} />{paint(cream)}</mesh>}
    {/* Cab at the far end with a rounded nose, big windscreen and round headlights */}
    <group position={[0, 0, -D / 2 - 0.8]}>
      <RoundedBox args={[W, 1.15, 1.6]} radius={0.35} smoothness={5} position={[0, 0.72, 0]} castShadow>{paint(accent)}</RoundedBox>
      <RoundedBox args={[W - 0.15, 0.75, 1.15]} radius={0.3} smoothness={5} position={[0, 1.5, 0.18]} castShadow>{paint(cream)}</RoundedBox>
      <mesh position={[0, 1.52, -0.42]} rotation={[0.3, 0, 0]}><planeGeometry args={[W - 0.6, 0.5]} /><meshStandardMaterial color="#a8dbe6" roughness={0.1} side={THREE.DoubleSide} /></mesh>
      {[-1, 1].map(s => <group key={s} position={[s * 1.1, 0.78, -0.81]}>
        <mesh><circleGeometry args={[0.17, 20]} /><meshStandardMaterial color="#fff6c8" emissive="#ffe8a0" emissiveIntensity={tent.isLit ? 0.9 : 0.15} side={THREE.DoubleSide} /></mesh>
        <mesh><torusGeometry args={[0.17, 0.03, 8, 24]} /><meshStandardMaterial color="#f4f4f2" metalness={0.5} roughness={0.3} /></mesh>
      </group>)}
      <mesh position={[0, 0.3, -0.82]}><boxGeometry args={[W - 0.3, 0.14, 0.08]} /><meshStandardMaterial color="#e8eaec" metalness={0.6} roughness={0.3} /></mesh>
    </group>
    {/* Wheels in arches */}
    {[-1, 1].flatMap(s => [-D / 2 - 0.75, D / 2 - 0.75].map(z => <group key={`${s}${z}`} position={[s * (W / 2 + 0.02), 0.32, z]} rotation={[0, 0, Math.PI / 2]}>
      <mesh><cylinderGeometry args={[0.34, 0.34, 0.26, 24]} /><meshStandardMaterial color="#3a3b40" roughness={0.9} /></mesh>
      <mesh position={[0, s * 0.135, 0]}><cylinderGeometry args={[0.19, 0.19, 0.02, 20]} /><meshStandardMaterial color="#f2f2f2" metalness={0.7} roughness={0.25} /></mesh>
    </group>))}
    {/* Pull-out awning over the entrance, scalloped edge */}
    <mesh position={[0, 2.35, D / 2 + 0.75]} rotation={[0.16, 0, 0]} castShadow><boxGeometry args={[W - 0.2, 0.04, 1.5]} /><meshStandardMaterial color={color} map={texture} side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-1.35 + i * 0.385, 2.18, D / 2 + 1.48]}><sphereGeometry args={[0.13, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color={i % 2 ? cream : accent} side={THREE.DoubleSide} /></mesh>)}
    {[-1, 1].map(s => <mesh key={s} position={[s * (W / 2 - 0.2), 1.12, D / 2 + 1.45]}><cylinderGeometry args={[0.025, 0.025, 2.2, 8]} /><meshStandardMaterial color="#d8dadc" metalness={0.6} /></mesh>)}
    <TentInterior tent={tent} watching={watching} lampY={1.7} ceiling={H + 0.1} />
  </group>;
}
