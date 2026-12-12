import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import PalmTree from './PalmTree';

/**
 * Sky, clouds, shore water and far-off scenery in the candy-pastel look of the island concept
 * (design/style-concepts/12): a soft gradient sky, puffy pink-tinted clouds, a pale lagoon band
 * and white foam hugging the island, star-shaped sparkles on the water, little islets on the horizon.
 */

const ISLAND_RADIUS = 22;

export type SkyMood = 'day' | 'sunset' | 'pink' | 'dawn' | 'sunrise' | 'night';

const SKY: Record<SkyMood, [string, string]> = {
  // [zenith, horizon]
  day: ['#6cc4f2', '#dff4ff'],
  sunset: ['#8a7fd6', '#ffc39e'],
  pink: ['#d79ad9', '#ffe1ee'],
  dawn: ['#7f8fd6', '#f3d9f0'],
  sunrise: ['#8fb7ee', '#ffe0c4'],
  night: ['#14183e', '#3a3f7a'],
};

/** Big inverted sphere painted with a vertical gradient (unlit, so it stays clean). */
export function GradientSky({ mood }: { mood: SkyMood }) {
  const [top, bottom] = SKY[mood];
  const uniforms = useMemo(() => ({ top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) } }), []);
  uniforms.top.value.set(top);
  uniforms.bottom.value.set(bottom);
  return <mesh renderOrder={-10}>
    <sphereGeometry args={[150, 32, 16]} />
    <shaderMaterial
      side={THREE.BackSide}
      depthWrite={false}
      uniforms={uniforms}
      vertexShader={'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'}
      fragmentShader={'uniform vec3 top; uniform vec3 bottom; varying vec3 vPos; void main(){ float h = clamp(normalize(vPos).y * 1.6 + 0.08, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, pow(h, 0.8)), 1.0); }'}
    />
  </mesh>;
}

/**
 * Puffy cartoon clouds with real "cauliflower" detail: each cloud is a flat-bottomed base row of
 * medium puffs, a dome of bigger puffs on top, and many small puffs around the rim, plus a few
 * flattened pink puffs underneath. Seeded per cloud so shapes stay put; drifts very slowly.
 */
function cloudPuffs(seed: number) {
  let x = seed * 9301 + 49297;
  const rnd = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  const puffs: Array<{ p: [number, number, number]; r: number; pink?: boolean }> = [];
  const width = 9 + rnd() * 5;
  // base row: flat bottom
  for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; puffs.push({ p: [u * width, 0.4 + rnd() * 0.3, (rnd() - 0.5) * 1.6], r: 1.5 + rnd() * 0.6 }); }
  // dome
  for (let i = 0; i < 6; i++) { const u = i / 5 - 0.5; const h = Math.cos(u * Math.PI) ; puffs.push({ p: [u * width * 0.7, 1.4 + h * 1.6 + rnd() * 0.4, (rnd() - 0.5) * 1.4], r: 1.6 + h * 0.9 + rnd() * 0.4 }); }
  // small rim puffs for a detailed outline
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI; const rr = width * 0.5 + 0.4; puffs.push({ p: [Math.cos(a) * rr * (0.85 + rnd() * 0.2), 0.6 + Math.sin(a) * (2.6 + rnd() * 0.6), (rnd() - 0.5) * 2.2], r: 0.55 + rnd() * 0.45 }); }
  // soft pink belly
  for (let i = 0; i < 5; i++) { const u = i / 4 - 0.5; puffs.push({ p: [u * width * 0.8, -0.15, 0.6 + (rnd() - 0.5)], r: 1.2 + rnd() * 0.4, pink: true }); }
  return puffs;
}

export function PuffyClouds({ tint = '#ffd6ea' }: { tint?: string }) {
  const group = useRef<THREE.Group>(null);
  const clouds = useMemo(() => [
    [0.3, 62, 24, 1.1], [1.2, 70, 28, 1.35], [2.1, 58, 22, 0.95], [2.9, 66, 26, 1.2],
    [3.8, 60, 25, 1.0], [4.6, 72, 30, 1.45], [5.5, 64, 23, 1.1],
  ].map(([a, r, y, s], i) => ({ pos: [Math.cos(a) * r, y, Math.sin(a) * r] as [number, number, number], s, puffs: cloudPuffs(i + 1) })), []);
  useFrame((_, delta) => { if (group.current) group.current.rotation.y += delta * 0.004; });
  return <group ref={group}>{clouds.map((c, i) => <group key={i} position={c.pos} scale={c.s} rotation={[0, -Math.atan2(c.pos[2], c.pos[0]) + Math.PI / 2, 0]}>
    {c.puffs.map((p, k) => <mesh key={k} position={p.p} scale={p.pink ? [1.3, 0.45, 0.9] : [1, 0.92, 0.9]}>
      <sphereGeometry args={[p.r, 20, 14]} />
      {p.pink
        ? <meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.25} roughness={1} />
        : <meshStandardMaterial color="#ffffff" emissive="#f4f8ff" emissiveIntensity={0.28} roughness={1} />}
    </mesh>)}
  </group>)}</group>;
}

/** Pale turquoise lagoon band and two rings of white foam lapping at the island's edge. */
export function ShoreWater({ night = false }: { night?: boolean }) {
  const foamA = useRef<THREE.Mesh>(null);
  const foamB = useRef<THREE.Mesh>(null);
  const foamTex = useMemo(() => {
    // Wavy, scalloped foam edge drawn once and repeated around the ring.
    const c = document.createElement('canvas'); c.width = 512; c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 64);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let x = 0; x <= 512; x += 8) ctx.lineTo(x, 26 + Math.sin(x / 512 * Math.PI * 12) * 8 + Math.sin(x / 512 * Math.PI * 30) * 3);
    ctx.lineTo(512, 0); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc((i * 53) % 512, 34 + (i * 17) % 14, 2 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(10, 1);
    return t;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (foamA.current) { foamA.current.scale.setScalar(1 + Math.sin(t * 0.9) * 0.008); (foamA.current.material as THREE.MeshBasicMaterial).opacity = 0.85 + Math.sin(t * 0.9) * 0.1; }
    if (foamB.current) { const p = (t * 0.18) % 1; foamB.current.scale.setScalar(1 + p * 0.06); (foamB.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.5; }
    foamTex.offset.x = t * 0.004;
  });
  return <group>
    {/* Shallow lagoon colour around the island */}
    <mesh position={[0, -0.485, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <ringGeometry args={[ISLAND_RADIUS - 1, ISLAND_RADIUS + 9, 96, 1]} />
      <meshBasicMaterial color={night ? '#3a6f8f' : '#9ff2e6'} transparent opacity={0.45} depthWrite={false} />
    </mesh>
    <mesh ref={foamA} position={[0, -0.47, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <ringGeometry args={[ISLAND_RADIUS - 0.4, ISLAND_RADIUS + 0.9, 128, 1]} />
      <meshBasicMaterial map={foamTex} color="#ffffff" transparent opacity={0.9} depthWrite={false} />
    </mesh>
    <mesh ref={foamB} position={[0, -0.475, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <ringGeometry args={[ISLAND_RADIUS + 1.2, ISLAND_RADIUS + 1.6, 128, 1]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.4} depthWrite={false} />
    </mesh>
  </group>;
}

/** Four-point star sparkles twinkling on the water near the island. */
export function StarSparkles({ count = 36 }: { count?: number }) {
  const refs = useRef<THREE.Group[]>([]);
  const stars = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = i * 2.399 + 0.3, r = ISLAND_RADIUS + 3 + ((i * 37) % 100) / 100 * 22;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.35 + (i % 4) * 0.12, phase: i * 1.37, speed: 1.2 + (i % 5) * 0.35 };
  }), [count]);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const st = stars[i];
      const k = Math.max(0, Math.sin(t * st.speed + st.phase));
      g.scale.setScalar(st.s * k * k);
      g.quaternion.copy(camera.quaternion);
    });
  });
  return <group>{stars.map((s, i) => <group key={i} ref={el => { if (el) refs.current[i] = el; }} position={[s.x, -0.2, s.z]}>
    {[0, Math.PI / 2].map(r => <mesh key={r} rotation={[0, 0, r]}><planeGeometry args={[1.2, 0.12]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>)}
  </group>)}</group>;
}

/** Little islets on the horizon: sand base, a green mound, a palm or two and lavender rocks. */
export function DistantIslets() {
  const islets = useMemo(() => [[0.9, 52, 1.2, 2], [2.3, 60, 1.6, 3], [3.7, 48, 1.0, 1], [5.0, 56, 1.4, 2], [5.9, 64, 1.1, 1]]
    .map(([a, r, s, palms]) => ({ pos: [Math.cos(a) * r, -0.5, Math.sin(a) * r] as [number, number, number], s, palms })), []);
  return <group>{islets.map((it, i) => <group key={i} position={it.pos} scale={it.s}>
    <mesh position={[0, 0.1, 0]} scale={[1, 0.28, 0.75]}><sphereGeometry args={[4.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f6e3b8" /></mesh>
    <mesh position={[0, 0.7, -0.4]} scale={[1, 0.45, 0.7]}><sphereGeometry args={[3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#8edb83" /></mesh>
    {Array.from({ length: it.palms }, (_, k) => <group key={k} position={[(k - (it.palms - 1) / 2) * 1.6, 1.2, -0.6]} scale={0.7}><PalmTree height={2.6} lean={0.2 + k * 0.1} seed={i * 3 + k} /></group>)}
    {[[-3.4, 0.6], [3.2, 0.9]].map(([x, z], k) => <mesh key={k} position={[x, 0.2, z]} scale={[1, 0.7, 0.9]}><dodecahedronGeometry args={[0.6, 1]} /><meshStandardMaterial color="#d9cbb4" roughness={0.9} /></mesh>)}
  </group>)}</group>;
}
