import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Outdoor cinema. The audience sofa is at the origin facing +z; the screen stands 3m ahead
 * facing back toward it, with a projector behind the sofa and string lights overhead.
 * The film is drawn on a small canvas a few times a second (cheap, and enough to feel alive).
 */
const W = 256, H = 144;

export function drawFrame(ctx: CanvasRenderingContext2D, film: string | null, t: number) {
  if (!film) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1d2340'); g.addColorStop(1, '#3b2c55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🎬 오늘의 상영작', W / 2, 62);
    ctx.font = '13px sans-serif'; ctx.fillStyle = '#d9d2ff';
    ctx.fillText('소파에 앉아 영화를 골라보세요', W / 2, 90);
    return;
  }
  if (film === 'romance') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ffb37a'); g.addColorStop(0.55, '#ff7aa2'); g.addColorStop(1, '#5a3d7a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(W / 2, 92, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a55'; ctx.fillRect(0, 100, W, H - 100);
    // Two silhouettes slowly walking toward each other
    const d = 50 - Math.min(40, (t % 12) * 4);
    [W / 2 - d, W / 2 + d].forEach(x => { ctx.fillStyle = '#1f1530'; ctx.beginPath(); ctx.arc(x, 78, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 5, 84, 10, 18); });
    ctx.fillStyle = '#ff4d7d';
    for (let i = 0; i < 5; i++) { const y = H - ((t * 20 + i * 30) % H); ctx.font = '14px sans-serif'; ctx.fillText('♥', 30 + i * 48, y); }
  } else if (film === 'ocean') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#7fd8f5'); g.addColorStop(0.4, '#2aa7c9'); g.addColorStop(1, '#0b4f7a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Light rays
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(40 + i * 60, 0); ctx.lineTo(70 + i * 60, 0); ctx.lineTo(30 + i * 60 + Math.sin(t) * 10, H); ctx.lineTo(10 + i * 60, H); ctx.fill(); }
    // Whale gliding across
    const x = ((t * 18) % (W + 140)) - 70;
    ctx.fillStyle = '#244a72'; ctx.beginPath(); ctx.ellipse(x, 80 + Math.sin(t) * 6, 46, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 44, 80); ctx.lineTo(x - 66, 68 + Math.sin(t * 2) * 6); ctx.lineTo(x - 66, 92 + Math.sin(t * 2) * 6); ctx.fill();
    ctx.fillStyle = '#cfe6f2'; ctx.beginPath(); ctx.ellipse(x + 6, 88 + Math.sin(t) * 6, 34, 6, 0, 0, Math.PI); ctx.fill();
    // Bubbles
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc((i * 37) % W, H - ((t * 25 + i * 19) % H), 2 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
  } else if (film === 'magic') {
    // Magic school: a castle on a cliff at night, floating candles, a wand drawing sparkles.
    ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(210, 28, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b0f24'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 110); ctx.lineTo(90, 96); ctx.lineTo(160, 112); ctx.lineTo(W, 104); ctx.lineTo(W, H); ctx.fill();
    ctx.fillStyle = '#1d2347';
    [[60, 50, 14], [80, 38, 12], [100, 56, 16], [122, 44, 10]].forEach(([x, y, w]) => { ctx.fillRect(x, y, w, 100 - y); ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + w / 2, y - 18); ctx.lineTo(x + w + 3, y); ctx.fill(); });
    ctx.fillStyle = '#ffd86b'; [[66, 70], [86, 58], [106, 76], [126, 62], [70, 86]].forEach(([x, y]) => ctx.fillRect(x, y, 3, 4));
    for (let i = 0; i < 9; i++) { const x = 20 + i * 26, y = 20 + Math.sin(t * 1.5 + i) * 5 + (i % 3) * 8; ctx.fillStyle = '#f5efe0'; ctx.fillRect(x, y, 3, 9); ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(x + 1.5, y - 2, 2.2, 0, Math.PI * 2); ctx.fill(); }
    const wx = 170 + Math.cos(t * 2) * 30, wy = 80 + Math.sin(t * 3) * 14;
    for (let i = 0; i < 10; i++) { const k = i / 10; ctx.fillStyle = `rgba(255,${220 - i * 8},120,${1 - k})`; ctx.beginPath(); ctx.arc(wx - Math.cos(t * 2 - k) * 14 * k * 3, wy - Math.sin(t * 3 - k) * 6 * k * 3, 2.5 * (1 - k) + 0.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'left'; ctx.fillText('별빛 마법학교와 비밀 지팡이', 8, H - 8);
  } else if (film === 'ninja') {
    // Ninja anime: speed lines, a little ninja dashing across rooftops, spinning throwing stars.
    ctx.fillStyle = '#ffd38a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff9a5a'; ctx.beginPath(); ctx.arc(200, 40, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const y = (i * 13 + t * 200) % H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(60 + (i % 3) * 30, y); ctx.stroke(); }
    ctx.fillStyle = '#5a3b2e'; for (let i = 0; i < 6; i++) { const x = ((i * 60 - t * 120) % (W + 60) + W + 60) % (W + 60) - 30; ctx.fillRect(x, 104, 50, 40); ctx.beginPath(); ctx.moveTo(x - 6, 104); ctx.lineTo(x + 25, 92); ctx.lineTo(x + 56, 104); ctx.fill(); }
    const jump = Math.abs(Math.sin(t * 4)) * 18;
    ctx.fillStyle = '#2d3a5a'; ctx.beginPath(); ctx.arc(110, 74 - jump, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(104, 80 - jump, 12, 14);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(102, 72 - jump, 16, 3); ctx.fillRect(86 - Math.sin(t * 10) * 3, 72 - jump, 16, 2);
    ctx.save(); ctx.translate(150 + ((t * 80) % 100), 70); ctx.rotate(t * 12); ctx.fillStyle = '#9aa3ad';
    for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3, -9); ctx.lineTo(-3, -3); ctx.fill(); } ctx.restore();
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#3a2418'; ctx.textAlign = 'left'; ctx.fillText('바람의 닌자 소년: 그림자 분신술!', 8, 16);
  } else if (film === 'ifwe') {
    // Melodrama: rainy night street, two people sharing one umbrella under a street lamp.
    ctx.fillStyle = '#26324a'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#1a2236'; [[0, 40, 50], [55, 30, 40], [100, 50, 45], [150, 25, 50], [205, 45, 51]].forEach(([x, y, w]) => ctx.fillRect(x, y, w, H - y));
    ctx.fillStyle = '#ffd98a'; for (let i = 0; i < 14; i++) ctx.fillRect(8 + (i * 37) % 240, 50 + (i * 23) % 50, 4, 5);
    const g = ctx.createRadialGradient(70, 60, 2, 70, 60, 60); g.addColorStop(0, 'rgba(255,220,150,0.5)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(10, 0, 120, 144);
    ctx.fillStyle = '#111'; ctx.fillRect(68, 54, 3, 70);
    ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(150, 84, 22, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#0d1220'; [[140, 92], [160, 92]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 5, y + 6, 10, 22); });
    ctx.strokeStyle = 'rgba(200,220,255,0.5)'; ctx.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const x = (i * 29 + t * 40) % W, y = (i * 17 + t * 160) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 7); ctx.stroke(); }
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#ffd3dc'; ctx.textAlign = 'left'; ctx.fillText('어쩌면, 그때 우리', 8, H - 8);
  } else if (film === 'sunrise') {
    // Talk-till-dawn romance: a night train window, two silhouettes chatting, the sky slowly turning to dawn.
    const k = (Math.sin(t * 0.25) + 1) / 2;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgb(${30 + k * 120},${40 + k * 90},${80 + k * 60})`); g.addColorStop(1, `rgb(${60 + k * 190},${50 + k * 130},${90 + k * 40})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2b3a2e'; for (let i = 0; i < 8; i++) { const x = ((i * 50 - t * 60) % (W + 60) + W + 60) % (W + 60) - 30; ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x + 20, 70 - (i % 3) * 8); ctx.lineTo(x + 40, 100); ctx.fill(); }
    ctx.fillStyle = '#2b2018'; ctx.fillRect(0, 0, W, 14); ctx.fillRect(0, 100, W, 44); ctx.fillRect(0, 0, 14, H); ctx.fillRect(W - 14, 0, 14, H); ctx.fillRect(W / 2 - 3, 0, 6, 100);
    ctx.fillStyle = '#120d0a'; [[90, 86], [168, 86]].forEach(([x, y], i) => { ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 1.5, y - 14, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 10, y - 6, 20, 30); });
    ctx.fillStyle = '#ffffff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(['…그래서 넌 어떻게 생각해?', '이 기차가 멈추지 않았으면.', '해 뜨기 전까지만 걷자.'][Math.floor(t / 4) % 3], W / 2, 124);
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('해 뜨기 전, 비엔나행 기차', 18, 28);
  } else if (film === 'walking_house') {
    // Fantasy: a patchwork cottage clanking across green hills on little legs, puffing smoke.
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd3f5'); g.addColorStop(1, '#d9f2ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; [[40, 30], [160, 22], [220, 40]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.arc(x + 14, y - 4, 10, 0, Math.PI * 2); ctx.arc(x + 26, y, 9, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#7cc46a'; ctx.beginPath(); ctx.moveTo(0, 112); ctx.quadraticCurveTo(80, 90, 140, 108); ctx.quadraticCurveTo(200, 124, W, 100); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    const x = 128 + Math.sin(t * 0.4) * 50, bob = Math.abs(Math.sin(t * 3)) * 4;
    ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 3; [[-12, 1], [12, -1]].forEach(([dx, s]) => { ctx.beginPath(); ctx.moveTo(x + dx, 92 - bob); ctx.lineTo(x + dx + Math.sin(t * 3) * 6 * s, 112); ctx.stroke(); });
    ctx.fillStyle = '#b07a52'; ctx.fillRect(x - 26, 58 - bob, 52, 34); ctx.fillStyle = '#8a9a6a'; ctx.fillRect(x - 10, 46 - bob, 26, 16); ctx.fillStyle = '#c75b4a';
    ctx.beginPath(); ctx.moveTo(x - 30, 60 - bob); ctx.lineTo(x - 6, 40 - bob); ctx.lineTo(x + 30, 60 - bob); ctx.fill();
    ctx.fillStyle = '#6a7a8a'; ctx.fillRect(x + 14, 30 - bob, 8, 16);
    ctx.fillStyle = '#ffe08a'; ctx.fillRect(x - 18, 66 - bob, 8, 8); ctx.fillRect(x + 8, 70 - bob, 10, 7);
    for (let i = 0; i < 4; i++) { const p = (t * 0.6 + i / 4) % 1; ctx.fillStyle = `rgba(240,240,240,${1 - p})`; ctx.beginPath(); ctx.arc(x + 18 + p * 10, 26 - bob - p * 26, 4 + p * 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#2f5d4c'; ctx.textAlign = 'left'; ctx.fillText('언덕을 걷는 덜컹 오두막', 8, H - 8);
  } else if (film === 'space') {
    ctx.fillStyle = '#0b0d24'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 40; i++) { const x = (i * 53 - t * 30 * ((i % 3) + 1)) % W; ctx.fillRect((x + W) % W, (i * 29) % H, 1.5, 1.5); }
    ctx.fillStyle = '#ff9f5a'; ctx.beginPath(); ctx.arc(200, 40, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd7a8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(200, 40, 34, 8, -0.3, 0, Math.PI * 2); ctx.stroke();
    // Little rocket bobbing along
    const y = 84 + Math.sin(t * 1.5) * 10;
    ctx.fillStyle = '#f1f1f6'; ctx.beginPath(); ctx.ellipse(90, y, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff5e62'; ctx.beginPath(); ctx.moveTo(114, y); ctx.lineTo(104, y - 7); ctx.lineTo(104, y + 7); ctx.fill();
    ctx.fillStyle = '#6fd3ff'; ctx.beginPath(); ctx.arc(98, y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,${160 + Math.sin(t * 20) * 60},60,0.9)`; ctx.beginPath(); ctx.moveTo(66, y - 5); ctx.lineTo(46 - Math.random() * 8, y); ctx.lineTo(66, y + 5); ctx.fill();
  } else {
    // Cartoon: a cat chasing a yarn ball across a meadow
    ctx.fillStyle = '#bfe8ff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8fd16a'; ctx.fillRect(0, 100, W, H - 100);
    const x = ((t * 40) % (W + 80)) - 40;
    ctx.fillStyle = '#ff9fb4'; ctx.beginPath(); ctx.arc(x + 40, 104 - Math.abs(Math.sin(t * 5)) * 18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2a65a'; ctx.beginPath(); ctx.ellipse(x, 100, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 14, 90, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 9, 84); ctx.lineTo(x + 11, 76); ctx.lineTo(x + 15, 83); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 15, 83); ctx.lineTo(x + 19, 76); ctx.lineTo(x + 21, 85); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(60, 30, 14, 0, Math.PI * 2); ctx.arc(76, 28, 12, 0, Math.PI * 2); ctx.arc(46, 32, 10, 0, Math.PI * 2); ctx.fill();
  }
  // Letterbox + film grain line
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, (t * 60) % H, W, 1);
}

export default function OutdoorCinema({ film }: { film: string | null }) {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return { canvas: c, tex: t };
  }, []);
  const last = useRef(-1);
  const beam = useRef<THREE.Mesh>(null);
  useEffect(() => { last.current = -1; }, [film]);
  useEffect(() => () => tex.dispose(), [tex]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // Idle poster draws once; a playing film redraws ~8 times a second.
    if (last.current >= 0 && (!film || t - last.current < 0.12)) return;
    last.current = t;
    const ctx = canvas.getContext('2d');
    if (ctx) { drawFrame(ctx, film, t); tex.needsUpdate = true; }
    if (beam.current) (beam.current.material as THREE.MeshBasicMaterial).opacity = film ? 0.07 + Math.sin(t * 9) * 0.01 : 0;
  });
  return <group>
    {/* Screen on two posts, 3m ahead, facing the sofa */}
    <group position={[0, 0, 3]}>
      {[-1.25, 1.25].map(x => <mesh key={x} position={[x, 1.05, 0]} castShadow><cylinderGeometry args={[0.05, 0.06, 2.1, 8]} /><meshStandardMaterial color="#6b4c33" /></mesh>)}
      <mesh position={[0, 1.35, 0.02]}><boxGeometry args={[2.5, 1.45, 0.04]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[0, 1.35, -0.005]} rotation={[0, Math.PI, 0]}><planeGeometry args={[2.36, 1.33]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {[-1.25, 1.25].map(x => <mesh key={`r${x}`} position={[x, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.18, 12]} /><meshStandardMaterial color="#5a4a3a" /></mesh>)}
    </group>
    {/* Projector on a little stand behind the sofa + its faint beam */}
    <group position={[0.5, 0, -0.85]}>
      <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.025, 0.025, 0.8, 6]} /><meshStandardMaterial color="#555" /></mesh>
      <mesh position={[0, 0.85, 0]}><boxGeometry args={[0.22, 0.12, 0.26]} /><meshStandardMaterial color="#f2f2f2" /></mesh>
      <mesh position={[0, 0.85, 0.14]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.04, 12]} /><meshStandardMaterial color="#333" emissive="#fff6d0" emissiveIntensity={film ? 1 : 0} /></mesh>
    </group>
    <mesh ref={beam} position={[0.25, 1.1, 1.1]} rotation={[Math.PI / 2 - 0.13, 0, 0.1]}><coneGeometry args={[0.85, 3.8, 16, 1, true]} /><meshBasicMaterial color="#fff6d0" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} /></mesh>
    {/* Cosy sofa / beanbag loveseat */}
    <group>
      <mesh position={[0, 0.17, 0]} castShadow><boxGeometry args={[1.4, 0.34, 0.62]} /><meshStandardMaterial color="#f1e6d2" roughness={0.95} /></mesh>
      <mesh position={[0, 0.36, -0.02]}><boxGeometry args={[1.3, 0.08, 0.56]} /><meshStandardMaterial color="#fbf3e4" roughness={1} /></mesh>
      <mesh position={[0, 0.55, -0.27]} rotation={[-0.15, 0, 0]}><boxGeometry args={[1.4, 0.45, 0.14]} /><meshStandardMaterial color="#f1e6d2" roughness={0.95} /></mesh>
      {[-0.72, 0.72].map(x => <mesh key={x} position={[x, 0.3, 0]}><boxGeometry args={[0.14, 0.32, 0.62]} /><meshStandardMaterial color="#e8dac2" roughness={0.95} /></mesh>)}
      <mesh position={[-0.45, 0.5, -0.12]} rotation={[-0.3, 0.2, 0]}><boxGeometry args={[0.34, 0.26, 0.1]} /><meshStandardMaterial color="#ff9fb4" /></mesh>
      {/* Knitted blanket draped on one side */}
      <mesh position={[0.4, 0.41, 0.05]}><boxGeometry args={[0.5, 0.03, 0.55]} /><meshStandardMaterial color="#9fc9e8" roughness={1} /></mesh>
    </group>
    {/* Side table with popcorn and soda */}
    <group position={[1.0, 0, 0.15]}>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.2, 0.2, 0.03, 16]} /><meshStandardMaterial color="#c99a64" /></mesh>
      <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.03, 0.03, 0.22, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>
      <group position={[-0.06, 0.24, 0]}>
        <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.075, 0.055, 0.16, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
        {[0, 1, 2, 3].map(i => <mesh key={i} position={[0, 0.08, 0]} rotation={[0, i * Math.PI / 4, 0]}><boxGeometry args={[0.152, 0.161, 0.02]} /><meshStandardMaterial color="#e5484d" /></mesh>)}
        {Array.from({ length: 9 }, (_, i) => <mesh key={`p${i}`} position={[Math.cos(i * 2.2) * 0.04, 0.17 + (i % 3) * 0.015, Math.sin(i * 2.2) * 0.04]}><sphereGeometry args={[0.025, 7, 6]} /><meshStandardMaterial color="#fff2c2" /></mesh>)}
      </group>
      <mesh position={[0.1, 0.31, 0.05]}><cylinderGeometry args={[0.035, 0.03, 0.14, 10]} /><meshStandardMaterial color="#6fd3ff" /></mesh>
    </group>
    {/* String lights from screen posts back over the sofa */}
    {[-1.25, 1.25].map(x => <group key={x}>
      <mesh position={[x * 0.75, 0.9, -0.6]}><cylinderGeometry args={[0.025, 0.025, 1.8, 6]} /><meshStandardMaterial color="#6b4c33" /></mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const k = i / 6; const z = -0.6 + k * 3.6; const xx = x * (0.75 + k * 0.25); const y = 1.8 - Math.sin(k * Math.PI) * 0.25;
        return <mesh key={i} position={[xx, y, z]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#fff2b0" emissive="#ffd36b" emissiveIntensity={1.4} /></mesh>;
      })}
    </group>)}
  </group>;
}
