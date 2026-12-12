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
/** Where the sloping beach meets the water surface (y = -0.5). */
export const WATERLINE_R = ISLAND_RADIUS + 1.9;

/** Beach profile (radius, height) from the island's flat top down under the lagoon. */
const BEACH_PROFILE: Array<[number, number]> = [
  [ISLAND_RADIUS - 0.3, 0.0], [ISLAND_RADIUS + 0.3, -0.03], [ISLAND_RADIUS + 0.9, -0.13], [ISLAND_RADIUS + 1.5, -0.3],
  [ISLAND_RADIUS + 2.1, -0.52], [ISLAND_RADIUS + 2.9, -0.74], [ISLAND_RADIUS + 4.2, -0.95], [ISLAND_RADIUS + 6.5, -1.15],
  [ISLAND_RADIUS + 10, -1.35], [ISLAND_RADIUS + 16, -1.6], [ISLAND_RADIUS + 30, -1.9], [90, -2.2],
];
export const beachY = (r: number) => {
  for (let i = 1; i < BEACH_PROFILE.length; i++) {
    const [r0, y0] = BEACH_PROFILE[i - 1], [r1, y1] = BEACH_PROFILE[i];
    if (r <= r1) return y0 + (y1 - y0) * Math.max(0, (r - r0) / (r1 - r0));
  }
  return BEACH_PROFILE[BEACH_PROFILE.length - 1][1];
};

/** A flat ring laid on the beach slope (shared by the sand and the caustic light on it). */
function slopeRing(r0: number, r1: number, rings: number, lift: number, colorAt?: (r: number, y: number) => THREE.Color) {
  const seg = 128;
  const pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= rings; j++) {
    const r = r0 + (r1 - r0) * Math.pow(j / rings, 1.6);
    const y = beachY(r) + lift;
    const c = colorAt?.(r, y);
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      uv.push(i / seg, r);
      if (c) col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + seg + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (colorAt) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * Sandy beach that slopes smoothly from the island top down into the lagoon and on to the sea floor,
 * so dry sand, wet sand and the sandy shallows read as one continuous shore (no cliff edge).
 */
export function BeachSlope({ topColor, map, bump }: { topColor: string; map?: THREE.Texture; bump?: THREE.Texture }) {
  const geo = useMemo(() => {
    // One continuous gradient by distance: it starts at exactly the island-top colour (same sand texture, same
    // planar UVs) so there's no seam, eases a touch lighter through the shallows, then very gently deeper offshore.
    const dry = new THREE.Color(topColor), shallow = dry.clone().lerp(new THREE.Color('#ffffff'), 0.12), far = dry.clone().lerp(new THREE.Color('#e9d6aa'), 0.35);
    const ss = (e0: number, e1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    const g = slopeRing(ISLAND_RADIUS - 0.3, 90, 48, 0, r => dry.clone().lerp(shallow, ss(ISLAND_RADIUS + 0.5, ISLAND_RADIUS + 10, r)).lerp(far, ss(ISLAND_RADIUS + 12, ISLAND_RADIUS + 60, r)));
    // Planar UVs matching the island top's CircleGeometry mapping, so the grain continues across the edge.
    const pos = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (2 * ISLAND_RADIUS) + 0.5, -pos.getZ(i) / (2 * ISLAND_RADIUS) + 0.5);
    uv.needsUpdate = true;
    return g;
  }, [topColor]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors map={map} bumpMap={bump} bumpScale={bump ? 0.12 : 0} roughness={0.9} side={THREE.DoubleSide} /></mesh>;
}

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
export function GradientSky({ mood, overcast = 0 }: { mood: SkyMood; overcast?: number }) {
  const [top, bottom] = SKY[mood];
  const uniforms = useMemo(() => ({ top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) } }), []);
  // Weather greys the sky; the colours ease over ~0.5s so a change shows right away but never pops.
  const targetTop = useMemo(() => new THREE.Color(top).lerp(new THREE.Color(mood === 'night' ? '#1c2030' : '#8a9db0'), overcast), [top, mood, overcast]);
  const targetBottom = useMemo(() => new THREE.Color(bottom).lerp(new THREE.Color(mood === 'night' ? '#30364a' : '#d3dbe2'), overcast), [bottom, mood, overcast]);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 7);
    uniforms.top.value.lerp(targetTop, k);
    uniforms.bottom.value.lerp(targetBottom, k);
  });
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
  // flat, soft white underside (no small rim balls, no pink)
  for (let i = 0; i < 4; i++) { const u = i / 3 - 0.5; puffs.push({ p: [u * width * 0.75, 0.0, (rnd() - 0.5) * 0.8], r: 1.6 + rnd() * 0.3, pink: true }); }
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
    {c.puffs.map((p, k) => <mesh key={k} position={p.p} scale={p.pink ? [1.4, 0.5, 0.95] : [1, 0.92, 0.9]}>
      <sphereGeometry args={[p.r, 20, 14]} />
      <meshStandardMaterial color="#ffffff" emissive="#f4f8ff" emissiveIntensity={0.28} roughness={1} />
    </mesh>)}
  </group>)}</group>;
}

/** Pale turquoise lagoon band and two rings of white foam lapping at the island's edge. */
export function ShoreWater({ night = false }: { night?: boolean }) {
  const foamA = useRef<THREE.Mesh>(null);
  const foamB = useRef<THREE.Mesh>(null);
  const foamTex = useMemo(() => {
    // Wavy, scalloped foam edge drawn once and repeated around the ring.
    // Drawn on a scratch canvas, then copied blurred so the foam has feathered edges instead of a hard white line.
    const src = document.createElement('canvas'); src.width = 512; src.height = 64;
    const ctx = src.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 64);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let x = 0; x <= 512; x += 8) ctx.lineTo(x, 26 + Math.sin(x / 512 * Math.PI * 12) * 8 + Math.sin(x / 512 * Math.PI * 30) * 3);
    ctx.lineTo(512, 0); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc((i * 53) % 512, 34 + (i * 17) % 14, 2 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
    const c = document.createElement('canvas'); c.width = 512; c.height = 64;
    const out = c.getContext('2d')!;
    out.filter = 'blur(5px)'; out.drawImage(src, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(10, 1);
    return t;
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (foamA.current) { foamA.current.scale.setScalar(1 + Math.sin(t * 0.9) * 0.008); (foamA.current.material as THREE.MeshBasicMaterial).opacity = (night ? 0.22 : 0.42) + Math.sin(t * 0.9) * 0.06; }
    if (foamB.current) { const p = (t * 0.18) % 1; foamB.current.scale.setScalar(1 + p * 0.06); (foamB.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * (night ? 0.08 : 0.18); }
    foamTex.offset.x = t * 0.004;
  });
  return <group>
    <mesh ref={foamA} position={[0, -0.47, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <ringGeometry args={[WATERLINE_R - 0.5, WATERLINE_R + 0.6, 128, 1]} />
      <meshLambertMaterial map={foamTex} color="#f3f7f4" transparent opacity={0.42} depthWrite={false} />
    </mesh>
    <mesh ref={foamB} position={[0, -0.475, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <ringGeometry args={[WATERLINE_R + 0.9, WATERLINE_R + 1.2, 128, 1]} />
      <meshLambertMaterial color="#f3f7f4" transparent opacity={0.18} depthWrite={false} />
    </mesh>
  </group>;
}

/** Four-point star sparkles twinkling on the water near the island. */
export function StarSparkles({ count = 70 }: { count?: number }) {
  const refs = useRef<THREE.Group[]>([]);
  const stars = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = i * 2.399 + 0.3, r = WATERLINE_R + 2 + Math.pow(((i * 37) % 100) / 100, 0.8) * 30;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.3 + (i % 4) * 0.1, phase: i * 1.37, speed: 1.6 + (i % 5) * 0.45 };
  }), [count]);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const st = stars[i];
      const k = Math.max(0, Math.sin(t * st.speed + st.phase));
      g.scale.setScalar(st.s * Math.pow(k, 3));
      g.quaternion.copy(camera.quaternion);
    });
  });
  return <group>{stars.map((s, i) => <group key={i} ref={el => { if (el) refs.current[i] = el; }} position={[s.x, -0.4, s.z]}>
    {[0, Math.PI / 2].map(r => <mesh key={r} rotation={[0, 0, r]}><planeGeometry args={[1.3, 0.1]} /><meshBasicMaterial color={i % 3 ? '#ffffff' : '#fff4c2'} transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>)}
    <mesh><circleGeometry args={[0.12, 12]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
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

/**
 * Dancing light ripples (caustics) on the sandy lagoon floor: a soft web of bright lines laid on the
 * seabed slope and drifting slowly, added on top of the sand.
 */
export function SeabedCaustics() {
  const geo = useMemo(() => slopeRing(WATERLINE_R + 0.2, ISLAND_RADIUS + 26, 24, 0.02), []);
  const tex = useMemo(() => {
    const S = 256, c = document.createElement('canvas'); c.width = S; c.height = S;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S);
    // Cells: jittered grid points; draw each cell's rounded outline as a glowing line.
    // One jittered point per grid cell; only the 3x3 neighbouring cells are checked (fast to build).
    const G = 6, cell = S / G;
    const pt = (gx: number, gy: number): [number, number] => {
      const x = ((gx % G) + G) % G, y = ((gy % G) + G) % G;
      return [(gx + 0.2 + ((x * 7 + y * 13) % 10) / 16) * cell, (gy + 0.2 + ((x * 11 + y * 5) % 10) / 16) * cell];
    };
    const img = ctx.getImageData(0, 0, S, S);
    for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) {
      let d1 = 1e9, d2 = 1e9;
      const cx = Math.floor(xx / cell), cy = Math.floor(yy / cell);
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const [px, py] = pt(cx + ox, cy + oy);
        const d = Math.hypot(xx - px, yy - py);
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      const edge = Math.max(0, 1 - (d2 - d1) / 4);
      const v = Math.pow(edge, 1.6) * 255;
      const k = (yy * S + xx) * 4; img.data[k] = v; img.data[k + 1] = v; img.data[k + 2] = v; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(44, 0.34);
    return t;
  }, []);
  const tex2 = useMemo(() => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(34, 0.27); return t; }, [tex]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    tex.offset.set(t * 0.004, t * 0.02);
    tex2.offset.set(-t * 0.003, -t * 0.015 + 0.3);
  });
  // Warm-white light web, brightest in the shallows and fading toward deeper water.
  return <group>
    {[tex, tex2].map((m, i) => <mesh key={i} geometry={geo} renderOrder={0}>
      <meshBasicMaterial map={m} color={i ? '#fff3c4' : '#ffffff'} transparent opacity={i ? 0.1 : 0.16} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>)}
  </group>;
}
