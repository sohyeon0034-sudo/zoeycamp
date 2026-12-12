import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Finished dishes for the cafe & picnic recipes, in a chunky, glossy toy style: thick rounded shapes,
 * bright candy colours and scalloped plates. Cooked at the outdoor kitchen and eaten at a table
 * (RetreatModels' FoodModel draws these, scaled down to table size). Each faces +z, resting on y = 0.
 */

export const FOOD_DISH_IDS = ['pancake', 'kimbap', 'bento', 'cookies', 'pizza', 'stew', 'kids_meal', 'cake', 'jam_toast', 'tuna_sushi', 'spam_musubi'];

const M = (color: string, rough = 0.55, extra: Record<string, unknown> = {}) => <meshStandardMaterial color={color} roughness={rough} {...extra} />;

/** Dishes used to stand on a side table; now they are served straight onto a table. */
function SideTable({ children }: { color?: string; children: React.ReactNode }) {
  return <group>{children}</group>;
}

/** Plate with a scalloped rim. */
function Plate({ r = 0.22, color = '#ffd3e2', rim = '#ffb3cb', octagon = false }: { r?: number; color?: string; rim?: string; octagon?: boolean }) {
  const seg = octagon ? 8 : 28;
  return <group>
    <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[r, r * 0.8, 0.025, seg]} />{M(color, 0.35)}</mesh>
    {!octagon && Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * r, 0.022, Math.sin(a) * r]}><sphereGeometry args={[0.028, 8, 6]} />{M(rim, 0.35)}</mesh>; })}
    {octagon && <mesh position={[0, 0.024, 0]} rotation={[Math.PI / 2, 0, Math.PI / 8]}><torusGeometry args={[r * 0.96, 0.012, 6, 8]} />{M(rim, 0.35)}</mesh>}
  </group>;
}

function Strawberry({ s = 1 }: { s?: number }) {
  return <group scale={s}>
    <mesh scale={[1, 1.15, 1]}><sphereGeometry args={[0.03, 10, 8]} />{M('#ff3d5a', 0.3)}</mesh>
    <mesh position={[0, 0.03, 0]}><coneGeometry args={[0.02, 0.015, 6]} />{M('#4fae52')}</mesh>
  </group>;
}

function Flame() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.scale.y = 1 + Math.sin(clock.elapsedTime * 14 + ref.current.id) * 0.18; });
  return <mesh ref={ref} position={[0, 0.03, 0]}><coneGeometry args={[0.01, 0.035, 8]} /><meshStandardMaterial color="#ffcf4a" emissive="#ff9a2a" emissiveIntensity={1.4} /></mesh>;
}

// ------------------------------------------------------------------ dishes

function Cake() {
  return <group>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.24, 0.18, 0.05, 24]} />{M('#ffffff', 0.3)}</mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.2, 0.2, 0.13, 28]} />{M('#fff7ef', 0.5)}</mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.202, 0.202, 0.025, 28]} />{M('#ff9fb4', 0.5)}</mesh>
    <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.14, 0.14, 0.11, 24]} />{M('#fff7ef', 0.5)}</mesh>
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <mesh key={`c${i}`} position={[Math.cos(a) * 0.2, 0.19, Math.sin(a) * 0.2]}><sphereGeometry args={[0.025, 8, 6]} />{M('#ffffff', 0.4)}</mesh>; })}
    {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return <group key={`s${i}`} position={[Math.cos(a) * 0.1, 0.31, Math.sin(a) * 0.1]}><Strawberry /></group>; })}
    {[-0.05, 0, 0.05].map((x, i) => <group key={x} position={[x, 0.33, i === 1 ? -0.04 : 0.03]}>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.008, 0.008, 0.07, 6]} />{M(['#7fd3ff', '#ffd86b', '#7fe0a8'][i])}</mesh>
      <group position={[0, 0.065, 0]}><Flame /></group>
    </group>)}
  </group>;
}

function PancakePlate() {
  return <SideTable color="#fff0f5">
    <Plate r={0.25} />
    {[0, 1, 2].map(i => <group key={i} position={[0, 0.045 + i * 0.05, 0]}>
      <mesh><cylinderGeometry args={[0.15, 0.15, 0.045, 24]} />{M('#f6c98a', 0.6)}</mesh>
      <mesh position={[0, -0.005, 0]}><cylinderGeometry args={[0.152, 0.152, 0.02, 24]} />{M('#e8a861', 0.6)}</mesh>
    </group>)}
    {/* Syrup pooling on top and dripping down the sides */}
    <mesh position={[0, 0.175, 0]} scale={[1, 0.25, 1]}><sphereGeometry args={[0.12, 18, 10]} />{M('#c97a2a', 0.15, { transparent: true, opacity: 0.85 })}</mesh>
    {[0.3, 2.1, 4.0].map(a => <mesh key={a} position={[Math.cos(a) * 0.14, 0.13, Math.sin(a) * 0.14]} scale={[0.6, 1.4, 0.6]}><sphereGeometry args={[0.025, 8, 6]} />{M('#c97a2a', 0.15)}</mesh>)}
    <mesh position={[0.02, 0.2, 0.01]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.06, 0.03, 0.06]} />{M('#ffe58a', 0.4)}</mesh>
    {[[0.18, 0.03, 0.1], [-0.17, 0.03, 0.08], [0.05, 0.03, -0.19], [-0.08, 0.03, 0.18]].map((p, i) => <group key={i} position={p as [number, number, number]} rotation={[0, i, 0]}>{i % 2 ? <mesh><sphereGeometry args={[0.03, 10, 8]} />{M('#4f5fd6', 0.3)}</mesh> : <Strawberry />}</group>)}
  </SideTable>;
}

function KimbapPlate() {
  const slices = useMemo(() => [[0, 0], [0.11, 0.04], [-0.11, 0.03], [0.05, -0.1], [-0.06, -0.1], [0.06, 0.12], [-0.07, 0.13]], []);
  return <SideTable color="#eef0ff">
    <Plate r={0.26} color="#e4e7ff" rim="#c7cdf5" octagon />
    {slices.map(([x, z], i) => <group key={i} position={[x, 0.06, z]} rotation={[0, i * 0.7, 0]}>
      <mesh><cylinderGeometry args={[0.055, 0.055, 0.06, 18]} />{M('#1f2a22', 0.6)}</mesh>
      <mesh position={[0, 0.031, 0]}><cylinderGeometry args={[0.047, 0.047, 0.002, 18]} />{M('#ffffff', 0.7)}</mesh>
      {[['#ff8a3d', 0.015, 0.01], ['#ffd84a', -0.015, 0.01], ['#4fae52', 0, -0.016], ['#ff6b9a', 0, 0.002]].map(([c, dx, dz], k) => <mesh key={k} position={[dx as number, 0.033, dz as number]}><cylinderGeometry args={[0.01, 0.01, 0.003, 8]} />{M(c as string)}</mesh>)}
    </group>)}
  </SideTable>;
}

function BentoBox() {
  return <SideTable color="#fff6d6">
    <group rotation={[0, -0.3, 0]}>
      {/* Pink box with the lid propped open behind */}
      <mesh position={[0, 0.05, 0]}><boxGeometry args={[0.42, 0.09, 0.28]} />{M('#ff7fb8', 0.35)}</mesh>
      <mesh position={[0, 0.092, 0]}><boxGeometry args={[0.38, 0.005, 0.24]} />{M('#ffe0ef', 0.6)}</mesh>
      <mesh position={[0, 0.2, -0.17]} rotation={[-1.2, 0, 0]}><boxGeometry args={[0.42, 0.28, 0.025]} />{M('#ff9fcb', 0.35)}</mesh>
      <mesh position={[-0.04, 0.09, 0]}><boxGeometry args={[0.005, 0.03, 0.24]} />{M('#ff7fb8', 0.35)}</mesh>
      {/* Two sandwich triangles standing up */}
      {[0.05, 0.13].map((x, i) => <group key={x} position={[x, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh rotation={[0, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.05, 3]} />{M('#fff2d4', 0.7)}</mesh>
        <mesh><cylinderGeometry args={[0.085, 0.085, 0.014, 3]} />{M(i ? '#ff6b5a' : '#7fd36f', 0.5)}</mesh>
      </group>)}
      {/* Apple and a little juice bottle */}
      <group position={[-0.12, 0.13, 0.03]}>
        <mesh><sphereGeometry args={[0.05, 14, 12]} />{M('#7fd36f', 0.35)}</mesh>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.004, 0.004, 0.03, 4]} />{M('#7a5636')}</mesh>
      </group>
      <group position={[-0.13, 0.1, -0.07]}>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.03, 0.03, 0.1, 12]} />{M('#ff9aa8', 0.2, { transparent: true, opacity: 0.85 })}</mesh>
        <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.032, 0.032, 0.025, 12]} />{M('#ffd84a', 0.4)}</mesh>
      </group>
    </group>
  </SideTable>;
}

function CookieBox() {
  return <SideTable color="#f7efe2">
    <mesh position={[0, 0.04, 0]}><boxGeometry args={[0.34, 0.07, 0.28]} />{M('#fffaf0', 0.4)}</mesh>
    {[[-0.08, -0.06], [0.08, -0.06], [-0.08, 0.07], [0.08, 0.07]].map(([x, z], i) => <group key={i} position={[x, 0.09, z]}>
      <mesh scale={[1, 0.55, 1]}><sphereGeometry args={[0.075, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />{M('#d9a066', 0.7)}</mesh>
      {Array.from({ length: 6 }, (_, k) => { const a = k * 1.1 + i; return <mesh key={k} position={[Math.cos(a) * 0.04, 0.035, Math.sin(a) * 0.04]}><sphereGeometry args={[0.01, 6, 5]} />{M('#5a3520')}</mesh>; })}
    </group>)}
  </SideTable>;
}

function JamToast() {
  return <group>
    <Plate r={0.22} color="#fff3e0" rim="#ffd2a8" />
    {[[-0.06, 0.4], [0.07, -0.3]].map(([x, r], i) => <group key={i} position={[x, 0.03 + i * 0.03, 0]} rotation={[0, r, 0.0]}>
      <mesh><boxGeometry args={[0.2, 0.03, 0.19]} />{M('#e9a95e', 0.8)}</mesh>
      <mesh position={[0, 0.016, 0]}><boxGeometry args={[0.17, 0.005, 0.16]} />{M('#f8dca8', 0.8)}</mesh>
      <mesh position={[0, 0.02, 0]} scale={[1, 0.25, 0.9]}><sphereGeometry args={[0.07, 14, 8]} />{M('#d92b3a', 0.2)}</mesh>
    </group>)}
    <group position={[0.15, 0.02, 0.12]}><Strawberry s={1.2} /></group>
  </group>;
}

function Pizza() {
  return <group>
    <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.24, 0.24, 0.03, 28]} />{M('#d9a872', 0.8)}</mesh>
    <mesh position={[0.3, 0.015, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />{M('#c08a5c', 0.8)}</mesh>
    <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.2, 0.2, 0.025, 28]} />{M('#f2c06a', 0.7)}</mesh>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.175, 0.175, 0.008, 28]} />{M('#ffd84a', 0.5)}</mesh>
    {Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.03 + (i % 3) * 0.05; return <mesh key={i} position={[Math.cos(a) * r, 0.066, Math.sin(a) * r]}><cylinderGeometry args={[0.025, 0.025, 0.006, 14]} />{M('#d93a3a', 0.5)}</mesh>; })}
    {Array.from({ length: 6 }, (_, i) => { const a = i * 1.7 + 0.5; return <mesh key={`g${i}`} position={[Math.cos(a) * 0.1, 0.068, Math.sin(a) * 0.1]}><sphereGeometry args={[0.01, 6, 5]} />{M('#4fae52')}</mesh>; })}
    {/* One slice pulled slightly out */}
    {[0, 1].map(i => <mesh key={`l${i}`} position={[0, 0.07, 0]} rotation={[0, i * Math.PI / 3, 0]}><boxGeometry args={[0.4, 0.004, 0.004]} />{M('#e9a95e')}</mesh>)}
  </group>;
}

function Stew() {
  return <group>
    <Plate r={0.2} color="#e8f3ff" rim="#c7ddf5" />
    {/* Round bowl of creamy stew with chunky vegetables and a spoon */}
    <mesh position={[0, 0.08, 0]}><sphereGeometry args={[0.16, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />{M('#ffffff', 0.3, { side: THREE.DoubleSide })}</mesh>
    <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.15, 24]} />{M('#ffe7b0', 0.5)}</mesh>
    {[[0.06, 0.03, '#ff8a3d'], [-0.05, 0.05, '#7fd36f'], [0.01, -0.07, '#ff8a3d'], [-0.07, -0.03, '#c9905e'], [0.08, -0.05, '#c9905e']].map(([x, z, c], i) => <mesh key={i} position={[x as number, 0.085, z as number]} rotation={[0, i, 0]}><boxGeometry args={[0.035, 0.02, 0.035]} />{M(c as string, 0.5)}</mesh>)}
    <mesh position={[0.1, 0.12, 0.04]} rotation={[0.3, 0, -0.9]}><cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />{M('#e9e2d3', 0.3)}</mesh>
  </group>;
}

function KidsMeal() {
  // A big round omurice with a ketchup smiley, rosy cheeks and a little bear-ear rice pair, on a polka-dot plate.
  return <SideTable color="#efffe9">
    <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.27, 0.22, 0.03, 32]} />{M('#ffffff', 0.3)}</mesh>
    {Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.245, 0.031, Math.sin(a) * 0.245]}><cylinderGeometry args={[0.012, 0.012, 0.002, 10]} />{M(i % 2 ? '#ffb3c7' : '#9fd8f0', 0.4)}</mesh>; })}
    {/* Omelette dome */}
    <group position={[0, 0.03, 0.01]}>
      <mesh scale={[1.15, 0.62, 0.95]}><sphereGeometry args={[0.16, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />{M('#ffd84a', 0.4)}</mesh>
      {/* Bear ears made of rice peeking out */}
      {[-1, 1].map(s => <group key={s} position={[s * 0.12, 0.07, -0.08]}>
        <mesh><sphereGeometry args={[0.045, 14, 10]} />{M('#ffd84a', 0.4)}</mesh>
        <mesh position={[0, 0.005, 0.03]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.024, 10, 8]} />{M('#ff9fb4', 0.4)}</mesh>
      </group>)}
      {/* Ketchup face: eyes, smile, cheeks */}
      {[-0.05, 0.05].map(x => <mesh key={x} position={[x, 0.088, 0.06]} rotation={[-0.75, 0, 0]} scale={[1, 1.3, 0.5]}><sphereGeometry args={[0.016, 10, 8]} />{M('#d8322b', 0.2)}</mesh>)}
      {[-0.05, 0.05].map(x => <mesh key={`h${x}`} position={[x + 0.006, 0.094, 0.066]}><sphereGeometry args={[0.005, 6, 5]} />{M('#ffffff', 0.2)}</mesh>)}
      <mesh position={[0, 0.07, 0.095]} rotation={[-0.95, 0, Math.PI]}><torusGeometry args={[0.032, 0.007, 6, 16, Math.PI]} />{M('#d8322b', 0.2)}</mesh>
      {[-0.095, 0.095].map(x => <mesh key={`c${x}`} position={[x, 0.065, 0.085]} rotation={[-0.9, 0, 0]} scale={[1, 0.6, 0.35]}><sphereGeometry args={[0.022, 10, 8]} />{M('#ff8fa8', 0.5)}</mesh>)}
    </group>
    {/* Sides: broccoli tree, cherry tomato, star carrot, little flag */}
    <group position={[0.19, 0.03, 0.12]}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.008, 0.011, 0.04, 6]} />{M('#9ccf6a')}</mesh>
      {[[0, 0.05, 0], [0.02, 0.045, 0.01], [-0.02, 0.045, -0.01]].map((p, i) => <mesh key={i} position={p as [number, number, number]}><sphereGeometry args={[0.022, 8, 6]} />{M('#3f9a3f', 0.8)}</mesh>)}
    </group>
    <mesh position={[-0.2, 0.055, 0.1]}><sphereGeometry args={[0.028, 12, 10]} />{M('#ff3d3d', 0.25)}</mesh>
    <mesh position={[-0.17, 0.045, 0.17]} rotation={[0, 0.3, 0]}><cylinderGeometry args={[0.024, 0.024, 0.012, 5]} />{M('#ff8a3d')}</mesh>
    <group position={[0.05, 0.13, -0.05]}>
      <mesh><cylinderGeometry args={[0.003, 0.003, 0.11, 4]} />{M('#c9a46a')}</mesh>
      <mesh position={[0.022, 0.04, 0]}><boxGeometry args={[0.045, 0.03, 0.002]} />{M('#ffffff')}</mesh>
      <mesh position={[0.022, 0.04, 0.0015]}><circleGeometry args={[0.008, 10]} /><meshBasicMaterial color="#ff5a6a" /></mesh>
    </group>
  </SideTable>;
}

/** Tuna nigiri on a long wooden geta board, with pink ginger and a dab of wasabi. */
/** Grain texture of akami: deep ruby red with fine pale sinew lines running diagonally, a little marbling at one edge. */
function tunaTexture(seed: number) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, 64); grad.addColorStop(0, '#b3132e'); grad.addColorStop(0.55, '#c41f39'); grad.addColorStop(1, '#a8102a');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 64);
  for (let k = -3; k < 9; k++) {
    const x0 = k * 16 + (seed * 5) % 9;
    g.strokeStyle = k % 2 ? 'rgba(255,190,198,0.55)' : 'rgba(255,214,220,0.35)'; g.lineWidth = k % 3 ? 1.2 : 2;
    g.beginPath(); g.moveTo(x0, 0); g.bezierCurveTo(x0 + 10, 20, x0 + 18, 40, x0 + 30, 64); g.stroke();
  }
  g.fillStyle = 'rgba(255,225,230,0.18)'; for (let k = 0; k < 40; k++) g.fillRect((k * 37 + seed * 13) % 128, (k * 23) % 64, 2, 1);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** One sashimi slice: a thick slab with squared, knife-cut ends, draped over the rice and glossy on top. */
function TunaSlice({ seed = 0 }: { seed?: number }) {
  const { geo, tex } = useMemo(() => {
    const L = 0.135, W = 0.064, T = 0.016;
    const g = new THREE.BoxGeometry(L, T, W, 16, 1, 4);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const u = x / (L / 2);                       // -1..1 along the slice
      const drape = -0.03 * Math.pow(Math.abs(u), 2.2); // ends fall over the sides of the rice
      const taper = 1 - 0.12 * Math.abs(u);       // a touch thinner at the tips
      pos.setXYZ(i, x, y * taper + drape + 0.004 * Math.sin(u * 3 + seed), z * (1 - 0.05 * Math.abs(u)));
    }
    g.computeVertexNormals();
    return { geo: g, tex: tunaTexture(seed) };
  }, [seed]);
  return <group>
    <mesh geometry={geo} castShadow><meshStandardMaterial map={tex} roughness={0.22} metalness={0.02} /></mesh>
    {/* Wet sheen along the top */}
    <mesh position={[0.008, 0.0095, -0.008]} rotation={[-Math.PI / 2, 0, 0.3]} scale={[1, 0.28, 1]}><circleGeometry args={[0.03, 16]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.22} depthWrite={false} /></mesh>
  </group>;
}

function TunaSushi() {
  // Wooden geta board: three akami nigiri with glossy draped slices, knife-scored grain and a nori-free
  // rice bed; a ginger fan, a wasabi leaf and a soy dish with chopsticks on a rest.
  return <group rotation={[0, -0.2, 0]}>
    <mesh position={[0, 0.045, 0]}><boxGeometry args={[0.6, 0.04, 0.24]} />{M('#e2bf8a', 0.8)}</mesh>
    {[-0.21, 0.21].map(x => <mesh key={x} position={[x, 0.012, 0]}><boxGeometry args={[0.045, 0.03, 0.22]} />{M('#c49a62', 0.8)}</mesh>)}
    {Array.from({ length: 5 }, (_, i) => <mesh key={`g${i}`} position={[0, 0.066, -0.1 + i * 0.05]}><boxGeometry args={[0.6, 0.002, 0.003]} />{M('#d4ad76', 0.9)}</mesh>)}
    {[-0.16, -0.02, 0.12].map((x, i) => <group key={x} position={[x, 0.09, 0]} rotation={[0, 0.35 + (i - 1) * 0.06, 0]}>
      {/* Rice pillow with a few visible grains */}
      <mesh scale={[1, 0.62, 0.6]}><capsuleGeometry args={[0.042, 0.07, 6, 14]} />{M('#fffdf6', 0.95)}</mesh>
      {Array.from({ length: 8 }, (_, k) => <mesh key={k} position={[Math.cos(k * 1.7) * 0.045, -0.005 + (k % 3) * 0.008, Math.sin(k * 1.7) * 0.026]} rotation={[k, k * 2, 0]} scale={[1, 0.5, 0.5]}><sphereGeometry args={[0.008, 6, 4]} />{M('#ffffff', 0.9)}</mesh>)}
      {/* Tuna slice: thick, curved over the rice, deep red with lighter sinew stripes */}
      <group position={[0, 0.05, 0]}><TunaSlice seed={i} /></group>
    </group>)}
    {/* Pickled ginger fan and a wasabi dab on a little leaf */}
    <group position={[0.24, 0.07, 0.06]}>{[0, 1, 2, 3].map(i => <mesh key={i} position={[i * 0.006, i * 0.005, 0]} rotation={[-0.5, i * 0.5, 0]} scale={[1, 0.18, 0.8]}><sphereGeometry args={[0.026, 12, 6]} />{M('#ffc3c8', 0.35)}</mesh>)}</group>
    <mesh position={[0.24, 0.068, -0.05]} rotation={[-Math.PI / 2, 0, 0.4]} scale={[1, 1.8, 1]}><circleGeometry args={[0.025, 10]} /><meshStandardMaterial color="#4f9a3a" side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.24, 0.078, -0.05]} rotation={[0, 0.5, 0]} scale={[1, 0.65, 1]}><coneGeometry args={[0.018, 0.025, 10]} />{M('#9ccf55', 0.6)}</mesh>
    {/* Soy dish and chopsticks */}
    <group position={[-0.05, 0.0, 0.22]}>
      <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.05, 0.04, 0.03, 18]} />{M('#ffffff', 0.3)}</mesh>
      <mesh position={[0, 0.027, 0]}><cylinderGeometry args={[0.042, 0.042, 0.004, 18]} />{M('#3a1f12', 0.1)}</mesh>
    </group>
    <group position={[0.15, 0.015, 0.2]} rotation={[0, 0.15, 0]}>
      {[-0.012, 0.012].map(z => <mesh key={z} position={[0, 0.012, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.008, 0.3, 6]} />{M('#2b2b2e', 0.4)}</mesh>)}
      <mesh position={[-0.1, 0.005, 0]}><boxGeometry args={[0.02, 0.012, 0.05]} />{M('#b8d9e8', 0.3)}</mesh>
    </group>
  </group>;
}

/** Spam musubi: grilled luncheon-meat slices on rice blocks, belted with nori. */
function SpamMusubi() {
  return <SideTable>
    <Plate r={0.25} color="#fff4e0" rim="#ffd9a8" />
    {[[-0.15, 0.25], [0, -0.05], [0.15, -0.3]].map(([x, r], i) => <group key={i} position={[x, 0.03, i === 1 ? -0.03 : 0.03]} rotation={[0, r, 0]} scale={0.85}>
      <mesh position={[0, 0.045, 0]}><boxGeometry args={[0.13, 0.08, 0.2]} />{M('#fffdf6', 0.9)}</mesh>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.135, 0.03, 0.205]} />{M('#e8826a', 0.45)}</mesh>
      {[-0.05, 0, 0.05].map(z => <mesh key={z} position={[0, 0.116, z]}><boxGeometry args={[0.12, 0.002, 0.008]} />{M('#9a4a32', 0.6)}</mesh>)}
      {/* Nori belt */}
      <mesh position={[0, 0.065, 0]}><boxGeometry args={[0.14, 0.13, 0.06]} />{M('#1f2a22', 0.6)}</mesh>
    </group>)}
  </SideTable>;
}

export function FoodDish({ meal }: { meal: string }) {
  switch (meal) {
    case 'pancake': return <PancakePlate />;
    case 'kimbap': return <KimbapPlate />;
    case 'bento': return <BentoBox />;
    case 'cookies': return <CookieBox />;
    case 'pizza': return <Pizza />;
    case 'stew': return <Stew />;
    case 'kids_meal': return <KidsMeal />;
    case 'cake': return <Cake />;
    case 'jam_toast': return <JamToast />;
    case 'tuna_sushi': return <TunaSushi />;
    case 'spam_musubi': return <SpamMusubi />;
    default: return null;
  }
}
