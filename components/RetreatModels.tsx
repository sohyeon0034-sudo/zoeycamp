import { RoundedBox, Text } from '@react-three/drei';
import DecorLight from './DecorLight';
import { Bicycle, YogaMat } from './MovementActivities';
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import SeaSlide from './SeaSlide';
import CraftTable from './CraftTable';
import SodaCooler from './SodaCooler';
import { FoodDish, FOOD_DISH_IDS } from './FoodProps';
import { ClassicDish, CLASSIC_DISH_IDS } from './ClassicDishes';
import { ToyFruit } from './SmoothNature';
import OutdoorCinema from './OutdoorCinema';
import SelfCareBath from './SelfCareBath';
import { BoatPier, KayakStand, KiteStand, PlanktonCove, SeaEasel, SwimBuoys, TidePool, TreasureSign, VolleyballCourt } from './OceanPlay';
import { SwimTube } from './SeaToys';
import { CuteFryPan, CuteKettle, CutePot, CuteSquarePan } from './CuteCookware';
import { CRAFT_GOODS } from '../services/timedActivities';
import { useFrame } from '@react-three/fiber';
import { GameItem } from '../types';
import { GrapeVine, RicePaddy, WineBarrel } from './FarmPlus';
import { CUP_RECIPES, ICED_DRINKS, FRUIT_GROW_TIME, FRUIT_TREES, GROW_TIME, PATCH_CROPS, TEA_COLORS } from '../services/retreatActivities';
import { COCKTAILS } from '../services/timedActivities';

/** Soft round puff texture shared by every steam plume. */
let steamTex: THREE.Texture | null = null;
function getSteamTex() {
  if (steamTex) return steamTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.45, 'rgba(255,255,255,.55)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  steamTex = new THREE.CanvasTexture(c); return steamTex;
}

/**
 * Warm steam: soft wisps that curl up, swell and fade, with a faint warm tint low down
 * (used over saunas, hot springs, baths and hot dishes).
 */
export function Steam({ y = 1 }: { y?: number }) {
  const group = useRef<THREE.Group>(null);
  const N = 9;
  const tex = getSteamTex();
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({ a: i * 2.39, r: 0.08 + (i % 3) * 0.07, sp: 0.18 + (i % 4) * 0.03 })), []);
  useFrame(({ clock }) => {
    group.current?.children.forEach((child, i) => {
      const sd = seeds[i]; const phase = (clock.elapsedTime * sd.sp + i / N) % 1;
      const curl = sd.a + phase * 2.6;
      child.position.set(Math.cos(curl) * sd.r * (0.6 + phase), y + phase * 0.95, Math.sin(curl) * sd.r * (0.6 + phase));
      child.scale.setScalar(0.22 + phase * 0.55);
      const m = (child as THREE.Sprite).material as THREE.SpriteMaterial;
      m.opacity = Math.sin(Math.min(1, phase * 1.4) * Math.PI) * 0.6;
      m.rotation = curl * 0.4;
    });
  });
  return <group ref={group}>{seeds.map((_, i) => <sprite key={i}><spriteMaterial map={tex} color={i % 3 === 0 ? '#fff1e2' : '#ffffff'} transparent depthWrite={false} opacity={0} /></sprite>)}</group>;
}


const BOWL_MEALS = ['shabu', 'ramen', 'med_salad', 'tomato_soup'];

/** Steam puffs rising from a hot dish. */
function DishSteam({ y }: { y: number }) {
  const puffs = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => puffs.current.forEach((m, i) => { if (!m) return; const p = (clock.elapsedTime * 0.35 + i / 3) % 1; m.position.set(Math.sin(p * 5 + i * 2) * 0.03, y + p * 0.22, Math.cos(i * 2) * 0.03); m.scale.setScalar(0.02 + p * 0.035); (m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.35; }));
  return <>{[0, 1, 2].map(i => <mesh key={i} ref={el => { if (el) puffs.current[i] = el; }}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}</>;
}

/** Bowl and hot-pot dishes (origin = table surface). */
function BowlDish({ meal }: { meal: string }) {
  if (meal === 'shabu') return <group>
    {/* Shallow two-handled hot pot */}
    <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.15, 0.13, 0.08, 24, 1, true]} /><meshStandardMaterial color="#3f4a50" metalness={0.6} roughness={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.13, 0.13, 0.01, 24]} /><meshStandardMaterial color="#3f4a50" metalness={0.6} /></mesh>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.165, 0.07, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.022, 0.007, 6, 12, Math.PI]} /><meshStandardMaterial color="#2f3a40" /></mesh>)}
    <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.145, 24]} /><meshStandardMaterial color="#e8c98e" roughness={0.2} /></mesh>
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.26) * 0.08, 0.074, Math.sin(i * 1.26) * 0.08]} rotation={[-Math.PI / 2 + 0.2, 0, i * 1.26]}><circleGeometry args={[0.032, 10]} /><meshStandardMaterial color="#d98c8c" side={THREE.DoubleSide} /></mesh>)}
    {[[0.02, 0.02, '#8a6a4a'], [-0.04, -0.03, '#8a6a4a'], [0.05, -0.06, '#f28c28'], [-0.07, 0.05, '#4f9a45'], [0, -0.09, '#f5f1e6']].map(([x, z, c], i) => <mesh key={`v${i}`} position={[x as number, 0.08, z as number]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color={c as string} /></mesh>)}
    <DishSteam y={0.1} />
  </group>;
  const isRamen = meal === 'ramen', isSalad = meal === 'med_salad';
  const bowlColor = isRamen ? '#d63b3b' : isSalad ? '#ffffff' : '#f4ead2';
  const soup = isRamen ? '#e0823a' : meal === 'tomato_soup' ? '#d9432c' : '#9fcf7a';
  return <group>
    <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.11, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color={bowlColor} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, -0.055, 0]}><cylinderGeometry args={[0.05, 0.055, 0.02, 16]} /><meshStandardMaterial color={bowlColor} /></mesh>
    <group position={[0, 0.06, 0]}>
      {!isSalad && <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.1, 20]} /><meshStandardMaterial color={soup} roughness={0.25} /></mesh>}
      {isRamen && <>
        {[0.06, 0.045, 0.03].map((r, i) => <mesh key={r} position={[0.01, 0.035, 0]} rotation={[Math.PI / 2, 0, i]}><torusGeometry args={[r, 0.006, 4, 18]} /><meshStandardMaterial color="#f2d16b" /></mesh>)}
        <mesh position={[-0.04, 0.04, 0.03]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.025, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[-0.04, 0.041, 0.03]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.013, 10]} /><meshStandardMaterial color="#ffa531" /></mesh>
        {[[0.04, -0.03], [0.05, 0.03], [0.0, -0.05]].map(([x, z], i) => <mesh key={i} position={[x, 0.04, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.007, 0.003, 4, 8]} /><meshStandardMaterial color="#5f9a45" /></mesh>)}
        <mesh position={[0.07, 0.08, 0]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.004, 0.004, 0.2, 4]} /><meshStandardMaterial color="#c99a64" /></mesh>
      </>}
      {meal === 'tomato_soup' && <>
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.03, 0.006, 4, 18, Math.PI * 1.5]} /><meshBasicMaterial color="#fff6e8" /></mesh>
        {[[0.03, 0.02], [0.04, 0.0]].map(([x, z], i) => <mesh key={i} position={[x, 0.034, z]} rotation={[-Math.PI / 2, 0, i]} scale={[1, 0.6, 1]}><circleGeometry args={[0.012, 8]} /><meshBasicMaterial color="#3f8a3a" /></mesh>)}
        <mesh position={[0.15, -0.03, 0.04]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.08, 0.03, 0.05]} /><meshStandardMaterial color="#d9a35a" /></mesh>
      </>}
      {isSalad && <>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.8) * 0.05, 0.02 + (i % 2) * 0.01, Math.sin(i * 0.8) * 0.05]} rotation={[0.6, i, 0.3]} scale={[1, 0.25, 0.8]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color={i % 2 ? '#7fbf5a' : '#5fa046'} /></mesh>)}
        {[[0.03, 0.03, '#e0443a'], [-0.04, 0.02, '#e0443a'], [0.0, -0.04, '#2b2b2e'], [0.05, -0.02, '#2b2b2e'], [-0.02, 0.05, '#fffbe8'], [0.02, -0.06, '#fffbe8']].map(([x, z, c], i) => i < 4
          ? <mesh key={`t${i}`} position={[x as number, 0.045, z as number]}><sphereGeometry args={[i < 2 ? 0.016 : 0.01, 8, 6]} /><meshStandardMaterial color={c as string} roughness={0.3} /></mesh>
          : <mesh key={`f${i}`} position={[x as number, 0.045, z as number]} rotation={[0, i, 0]}><boxGeometry args={[0.018, 0.018, 0.018]} /><meshStandardMaterial color={c as string} /></mesh>)}
        {[[-0.05, -0.04], [0.06, 0.05]].map(([x, z], i) => <mesh key={`c${i}`} position={[x, 0.04, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.006, 12]} /><meshStandardMaterial color="#b8d98a" /></mesh>)}
      </>}
    </group>
    {!isSalad && <DishSteam y={0.12} />}
  </group>;
}


/** Which pan or pot each recipe is cooked in. */
export const COOKWARE: Record<string, string> = {
  pasta: 'wok', lemon_pasta: 'wok', kids_meal: 'wok', omelet: 'tamago', grilled_fish: 'grill', jam_toast: 'grill', tteokbokki: 'shallow', pancake: 'pancake',
  shabu: 'jeongol', seafood_boil: 'boilpot', steak: 'skillet', coconut_shrimp: 'fryer', ramen: 'ramenpot', tomato_soup: 'stockpot', stew: 'stockpot', tom_yum: 'stockpot', takoyaki: 'takoyaki',
  drip: 'kettle', latte: 'kettle', hot_choco: 'stockpot', iced_choco: 'board', tea_green: 'kettle', tea_chamomile: 'kettle', tea_earl: 'kettle', tea_hibiscus: 'kettle',
  riceball: 'board', med_salad: 'board', kimbap: 'board', bento: 'board', tuna_sushi: 'board', spam_musubi: 'grill',
  cookies: 'tray', cake: 'mixbowl', pizza: 'pizzastone',
  steamed_rice: 'stockpot', grape_juice: 'board', wine_glass: 'board',
};
/** Cookware for a recipe; anything not listed is made on the cutting board, so nothing is ever cooked over an empty burner. */
export const cookwareFor = (recipe: string) => COOKWARE[recipe] ?? 'board';

/** Ring of gas flame under a pan. */
function BurnerFlame() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.scale.y = 1 + Math.sin(clock.elapsedTime * 20) * 0.15; });
  return <group ref={ref}>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.08, 0.025, Math.sin(a) * 0.08]}><coneGeometry args={[0.012, 0.045, 6]} /><meshStandardMaterial color="#6fb6ff" emissive="#3a8dff" emissiveIntensity={1.4} transparent opacity={0.85} /></mesh>; })}</group>;
}

/** The cookware for a recipe, sized for one burner (origin = top of the grate). */
function Cookware({ kind, recipe }: { kind: string; recipe: string }) {
  const metal = <meshStandardMaterial color="#3f4a50" metalness={0.6} roughness={0.35} />;
  const handle = (len = 0.22, x = 0.2) => <mesh position={[x, 0.03, 0]} rotation={[0, 0, Math.PI / 2 - 0.15]}><cylinderGeometry args={[0.012, 0.014, len, 8]} /><meshStandardMaterial color="#2b2b2e" /></mesh>;
  switch (kind) {
    case 'wok': return <group>
      <CuteFryPan color="#f4cf4d" r={0.16} />
      {recipe === 'kids_meal' ? <>
        <mesh position={[0, 0.03, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.1, 14, 8]} /><meshStandardMaterial color="#f08a4b" /></mesh>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.8) * 0.06, 0.05, Math.sin(i * 0.8) * 0.06]}><sphereGeometry args={[0.009, 6, 5]} /><meshStandardMaterial color={['#7fd36f', '#ffd84a', '#ff5a3a'][i % 3]} /></mesh>)}
      </> : <>
        {[0.06, 0.045, 0.03].map((r, i) => <mesh key={r} position={[0, 0.02 + i * 0.006, 0]} rotation={[Math.PI / 2, 0, i]}><torusGeometry args={[r, 0.009, 4, 18]} /><meshStandardMaterial color={recipe === 'lemon_pasta' ? '#f7e2a0' : '#f0c46a'} /></mesh>)}
        {recipe === 'lemon_pasta'
          ? [[0.04, 0.03], [-0.04, -0.02]].map(([x, z], i) => <mesh key={i} position={[x, 0.045, z]} rotation={[-1.3, 0, i]}><cylinderGeometry args={[0.025, 0.025, 0.006, 14]} /><meshStandardMaterial color="#ffe14d" /></mesh>)
          : [[0.03, 0.03], [-0.04, 0.0], [0.0, -0.04]].map(([x, z], i) => <mesh key={i} position={[x, 0.04, z]}><sphereGeometry args={[0.016, 8, 6]} /><meshStandardMaterial color="#e1442f" /></mesh>)}
      </>}
    </group>;
    case 'tamago': return <group>
      <CuteSquarePan color="#ff9fb4" />
      <mesh position={[0, 0.048, 0]}><boxGeometry args={[0.16, 0.012, 0.12]} /><meshStandardMaterial color="#f7d35a" /></mesh>
      <mesh position={[-0.03, 0.068, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.13, 14]} /><meshStandardMaterial color="#f2c94e" /></mesh>
    </group>;
    case 'grill': return <group>
      <CuteSquarePan color="#9fd8e0" w={0.24} d={0.18} ridges />
      {recipe === 'jam_toast' ? [-0.05, 0.05].map(x => <mesh key={x} position={[x, 0.05, 0]}><boxGeometry args={[0.085, 0.015, 0.09]} /><meshStandardMaterial color="#e8b062" /></mesh>)
        : recipe === 'spam_musubi' ? [-0.05, 0.05].map(x => <mesh key={x} position={[x, 0.05, 0]}><boxGeometry args={[0.08, 0.02, 0.045]} /><meshStandardMaterial color="#d9785e" /></mesh>)
        : <mesh position={[0, 0.06, 0]} scale={[0.1, 0.022, 0.04]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color="#c98a45" /></mesh>}
    </group>;
    case 'shallow': return <group>
      <CuteFryPan color="#2b2b2e" r={0.17} />
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.15, 0.15, 0.01, 24]} /><meshStandardMaterial color="#d63b2b" roughness={0.2} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.05) * 0.07, 0.042, Math.sin(i * 1.05) * 0.07]} rotation={[Math.PI / 2, 0, i]}><capsuleGeometry args={[0.011, 0.04, 4, 6]} /><meshStandardMaterial color="#ff9f80" /></mesh>)}
    </group>;
    case 'boilpot': return <group>
      <CutePot color="#cfd6dc" r={0.13} h={0.2} />
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.125, 22]} /><meshStandardMaterial color="#d9733a" /></mesh>
      <mesh position={[0.02, 0.22, 0.01]} scale={[1, 0.45, 0.8]}><sphereGeometry args={[0.06, 12, 8]} /><meshStandardMaterial color="#e8502e" /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.07, 0.22, -0.03]} rotation={[0, 0, s * 0.6]}><capsuleGeometry args={[0.012, 0.04, 4, 6]} /><meshStandardMaterial color="#e8502e" /></mesh>)}
      <mesh position={[-0.06, 0.21, 0.05]} rotation={[0, 0.5, Math.PI / 2]}><capsuleGeometry args={[0.02, 0.06, 4, 8]} /><meshStandardMaterial color="#ffd84a" /></mesh>
    </group>;
    case 'skillet': return <group>
      <CuteFryPan color="#2b2b2e" r={0.16} />
      <mesh position={[0, 0.045, 0]} scale={[1, 0.35, 0.75]}><sphereGeometry args={[0.09, 16, 10]} /><meshStandardMaterial color="#7a3f24" roughness={0.5} /></mesh>
      {[-0.03, 0.01, 0.05].map(x => <mesh key={x} position={[x, 0.077, 0]} rotation={[0, 0.6, 0]}><boxGeometry args={[0.006, 0.003, 0.09]} /><meshBasicMaterial color="#3a1a0e" /></mesh>)}
      <mesh position={[0.08, 0.05, 0.06]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color="#ffe58a" /></mesh>
      {[0, 1, 2].map(i => <mesh key={i} position={[-0.07 + i * 0.02, 0.035, 0.08]} rotation={[0, 0.3, Math.PI / 2]}><cylinderGeometry args={[0.007, 0.008, 0.09, 6]} /><meshStandardMaterial color="#6aa84f" /></mesh>)}
    </group>;
    case 'fryer': return <group>
      <CutePot color="#ffd6e4" r={0.12} h={0.12} />
      <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.115, 22]} /><meshStandardMaterial color="#f2c24a" roughness={0.1} /></mesh>
      {[0, 2.1, 4.2].map(a => <mesh key={a} position={[Math.cos(a) * 0.05, 0.12, Math.sin(a) * 0.05]} rotation={[Math.PI / 2, 0, a]}><torusGeometry args={[0.022, 0.013, 6, 10, Math.PI * 1.4]} /><meshStandardMaterial color="#f6e6c4" /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={`b${i}`} position={[Math.cos(i) * 0.08, 0.115, Math.sin(i) * 0.08]}><sphereGeometry args={[0.006, 6, 4]} /><meshStandardMaterial color="#fff6d0" /></mesh>)}
    </group>;
    case 'pancake': return <group>
      <CuteFryPan color="#9fe0c0" r={0.17} />
      {[[-0.05, 0], [0.06, 0.02]].map(([x, z], i) => <mesh key={i} position={[x, 0.03, z]}><cylinderGeometry args={[0.055, 0.055, 0.015, 18]} /><meshStandardMaterial color="#f6c98a" /></mesh>)}
    </group>;
    case 'tray': return <group>
      <mesh position={[0, 0.01, 0]}><boxGeometry args={[0.3, 0.015, 0.22]} /><meshStandardMaterial color="#cfd6dc" metalness={0.6} roughness={0.35} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.09 + (i % 3) * 0.09, 0.03, i < 3 ? -0.05 : 0.05]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#e3b87a" /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={`c${i}`} position={[-0.09 + (i % 3) * 0.09 + 0.01, 0.045, (i < 3 ? -0.05 : 0.05) + 0.005]}><sphereGeometry args={[0.007, 6, 4]} /><meshStandardMaterial color="#4a2a15" /></mesh>)}
    </group>;
    case 'mixbowl': return <group>
      <mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.12, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#ffd6e4" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.045, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.1, 14, 8]} /><meshStandardMaterial color="#fffaf2" /></mesh>
      <mesh position={[0.05, 0.12, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.008, 0.008, 0.16, 6]} /><meshStandardMaterial color="#d9dde1" metalness={0.7} /></mesh>
      {[0, 1, 2].map(i => <mesh key={i} position={[0.0, 0.07, 0]} rotation={[0, i, -0.5]} scale={[0.5, 1, 1]}><torusGeometry args={[0.035, 0.003, 4, 12]} /><meshStandardMaterial color="#d9dde1" metalness={0.7} /></mesh>)}
    </group>;
    case 'pizzastone': return <group>
      <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.16, 0.16, 0.02, 24]} /><meshStandardMaterial color="#b98a5a" /></mesh>
      <mesh position={[0, 0.028, 0]}><cylinderGeometry args={[0.14, 0.14, 0.016, 24]} /><meshStandardMaterial color="#e8c27a" /></mesh>
      <mesh position={[0, 0.038, 0]}><cylinderGeometry args={[0.12, 0.12, 0.006, 24]} /><meshStandardMaterial color="#d9432c" /></mesh>
      <mesh position={[0, 0.043, 0]}><cylinderGeometry args={[0.105, 0.105, 0.005, 24]} /><meshStandardMaterial color="#ffe07a" /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.05) * 0.06, 0.048, Math.sin(i * 1.05) * 0.06]}><cylinderGeometry args={[0.018, 0.018, 0.005, 12]} /><meshStandardMaterial color="#b8362b" /></mesh>)}
    </group>;
    case 'jeongol': return <group position={[0, -0.04, 0]}><FoodModel meal="shabu" /></group>;
    case 'ramenpot': return <group>
      <CutePot color="#e8b84a" r={0.11} h={0.1} />
      <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.105, 20]} /><meshStandardMaterial color="#e2552f" /></mesh>
      {[0.05, 0.035].map((r, i) => <mesh key={r} position={[0, 0.095 + i * 0.004, 0]} rotation={[Math.PI / 2, 0, i]}><torusGeometry args={[r, 0.006, 4, 16]} /><meshStandardMaterial color="#f2d16b" /></mesh>)}
    </group>;
    case 'stockpot': return <group>
      <CutePot color={recipe === 'stew' ? '#9fd8e0' : recipe === 'tom_yum' ? '#ffffff' : '#ff9fb4'} r={0.12} h={0.2} />
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.115, 22]} /><meshStandardMaterial color={recipe === 'stew' ? '#f6ead2' : recipe === 'tom_yum' ? '#f07a2a' : '#d9432c'} /></mesh>
      {recipe === 'stew' && [[0.04, 0.02, '#f28c28'], [-0.04, -0.03, '#f6d59a'], [0.0, 0.05, '#8a4a2a']].map(([x, z, c], i) => <mesh key={i} position={[x as number, 0.205, z as number]}><boxGeometry args={[0.025, 0.02, 0.025]} /><meshStandardMaterial color={c as string} /></mesh>)}
      {recipe === 'tom_yum' && [0, 2.1, 4.2].map(a => <mesh key={a} position={[Math.cos(a) * 0.05, 0.208, Math.sin(a) * 0.05]} rotation={[Math.PI / 2, 0, a]}><torusGeometry args={[0.018, 0.009, 6, 10, Math.PI * 1.4]} /><meshStandardMaterial color="#ff8a5c" /></mesh>)}
      <mesh position={[0.05, 0.25, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.008, 0.008, 0.2, 6]} /><meshStandardMaterial color="#a77b4f" /></mesh>
    </group>;
    case 'takoyaki': return <group>
      <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.24, 0.03, 0.18]} /><meshStandardMaterial color="#2b2b2e" metalness={0.5} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-0.09 + (i % 4) * 0.06, 0.04, -0.05 + Math.floor(i / 4) * 0.05]}><sphereGeometry args={[0.022, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={i % 3 ? '#c98a45' : '#e8c27a'} /></mesh>)}
      {handle(0.14, 0.18)}
    </group>;
    case 'kettle': return <CuteKettle color={recipe === 'drip' ? '#9fd8e0' : '#ffd6e4'} />;
    default: return null;
  }
}

/** Outdoor kitchen: long counter, four-burner cooktop, cutting board, spice shelf and hanging utensils. */
export const KITCHEN_STYLES = [
  { id: 'island', name: '아일랜드식', icon: '🏠', note: '대리석 상판·펜던트 조명' },
  { id: 'hawaiian', name: '하와이안', icon: '🌺', note: '대나무·초가 지붕·티키 횃불' },
  { id: 'beach', name: '해변 비치', icon: '🏖️', note: '화이트 우드·줄무늬 차양' },
] as const;
const KITCHEN_PALETTE: Record<string, { cab: string; door: string; top: string; frame: string; stool: string; vein: boolean }> = {
  island: { cab: '#9fb8a0', door: '#b3c9b3', top: '#f3f0ea', frame: '#6b4c33', stool: '#c99a64', vein: true },
  hawaiian: { cab: '#a8743f', door: '#c79257', top: '#7a4a28', frame: '#8a6038', stool: '#d9b27a', vein: false },
  beach: { cab: '#cfe6ef', door: '#e9f5f9', top: '#fbfaf6', frame: '#f4f1ea', stool: '#e9d6b4', vein: false },
};

/** Style dressing over the kitchen: thatch roof + tiki torches (hawaiian) or a striped awning + lifebuoy (beach). */
function KitchenStyleDecor({ style }: { style: string }) {
  const awning = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d')!;
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#5aa9d6'; g.fillRect(i * 8, 0, 8, 8); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
  }, []);
  if (style === 'hawaiian') return <group>
    {/* Thatched palm roof */}
    <mesh position={[0, 2.12, -0.19]} rotation={[0, Math.PI / 4, 0]} scale={[1.55, 1, 0.95]}><coneGeometry args={[1.35, 0.55, 4, 1]} /><meshStandardMaterial color="#c9a25e" roughness={1} flatShading /></mesh>
    {Array.from({ length: 22 }, (_, i) => { const x = -1.45 + (i % 11) * 0.29, z = i < 11 ? 0.7 : -1.08; return <mesh key={i} position={[x, 1.86, z]} rotation={[i < 11 ? 0.35 : -0.35, 0, 0]}><coneGeometry args={[0.09, 0.28, 4]} /><meshStandardMaterial color={i % 2 ? '#b88d4c' : '#d1ac68'} roughness={1} /></mesh>; })}
    {/* Hibiscus garland along the beam */}
    {Array.from({ length: 11 }, (_, i) => <mesh key={`f${i}`} position={[-1.1 + i * 0.22, 1.82 - Math.sin(i / 10 * Math.PI) * 0.12, -0.12]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color={['#ff6f91', '#ffd45a', '#ffffff', '#ff9a5a'][i % 4]} /></mesh>)}
    {/* Tiki torches either side */}
    {[-1.45, 1.45].map(x => <group key={x} position={[x, 0, 0.55]}>
      <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.025, 0.03, 1.2, 8]} /><meshStandardMaterial color="#8a6038" /></mesh>
      <mesh position={[0, 1.25, 0]}><cylinderGeometry args={[0.06, 0.045, 0.14, 10]} /><meshStandardMaterial color="#b88d4c" roughness={1} /></mesh>
      <mesh position={[0, 1.36, 0]}><coneGeometry args={[0.045, 0.14, 8]} /><meshStandardMaterial color="#ffb347" emissive="#ff7a1a" emissiveIntensity={1.4} /></mesh>
    </group>)}
    {/* Monstera pot */}
    <group position={[1.5, 0, -0.75]}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.14, 0.11, 0.3, 12]} /><meshStandardMaterial color="#e9d6b4" /></mesh>
      {[0, 1.3, 2.6, 3.9, 5.2].map((a, i) => <mesh key={a} position={[Math.cos(a) * 0.15, 0.48 + (i % 2) * 0.1, Math.sin(a) * 0.15]} rotation={[Math.sin(a) * 0.7, a, Math.cos(a) * 0.7]} scale={[1, 0.12, 1.3]}><sphereGeometry args={[0.15, 10, 6]} /><meshStandardMaterial color="#3f8a4a" /></mesh>)}
    </group>
  </group>;
  if (style === 'beach') return <group>
    {/* Striped canvas awning sloping toward the front, with a scalloped edge */}
    <mesh position={[0, 1.98, 0.05]} rotation={[0.32, 0, 0]}><boxGeometry args={[2.6, 0.02, 1.5]} /><meshStandardMaterial map={awning} roughness={0.8} /></mesh>
    {Array.from({ length: 13 }, (_, i) => <mesh key={i} position={[-1.2 + i * 0.2, 1.72, 0.76]} rotation={[0.32, 0, 0]}><sphereGeometry args={[0.1, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color={i % 2 ? '#ffffff' : '#5aa9d6'} side={THREE.DoubleSide} /></mesh>)}
    {/* Lifebuoy and rope on a post */}
    <mesh position={[1.26, 1.25, 0.05]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.16, 0.05, 10, 24]} /><meshStandardMaterial color="#ff6b5a" /></mesh>
    {[0, 1, 2, 3].map(k => <mesh key={k} position={[1.26, 1.25 + Math.sin(k * Math.PI / 2) * 0.16, 0.05 + Math.cos(k * Math.PI / 2) * 0.16]} rotation={[k * Math.PI / 2, 0, 0]}><boxGeometry args={[0.105, 0.05, 0.11]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    {/* Surfboard leaning on the side and a shell string */}
    <mesh position={[-1.55, 0.85, 0.2]} rotation={[0.1, 0.3, 0.18]} scale={[0.32, 1.7, 0.05]}><sphereGeometry args={[0.5, 16, 10]} /><meshStandardMaterial color="#ffd36e" /></mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={`s${i}`} position={[-0.9 + i * 0.22, 1.78 - Math.sin(i / 8 * Math.PI) * 0.1, -0.12]} scale={[1, 0.7, 0.6]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color={['#ffe1d6', '#fff6e8', '#ffd0c2'][i % 3]} /></mesh>)}
  </group>;
  // Island (modern): hanging herbs and a little potted olive tree
  return <group>
    {[-0.9, -0.3, 0.3, 0.9].map((x, i) => <group key={x} position={[x, 1.82, -0.05]}>
      <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.004, 0.004, 0.16, 4]} /><meshStandardMaterial color="#6b4c33" /></mesh>
      <mesh position={[0, -0.2, 0]} scale={[1, 1.4, 1]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={['#5e9a55', '#7dbb6a', '#4f8a4a', '#8bc27a'][i]} roughness={0.9} /></mesh>
    </group>)}
    <group position={[1.5, 0, -0.7]}>
      <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.15, 0.12, 0.34, 14]} /><meshStandardMaterial color="#f3f0ea" /></mesh>
      <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.02, 0.03, 0.7, 6]} /><meshStandardMaterial color="#7a5a3a" /></mesh>
      <mesh position={[0, 1.05, 0]}><sphereGeometry args={[0.28, 12, 10]} /><meshStandardMaterial color="#8fae7a" roughness={0.9} /></mesh>
    </group>
  </group>;
}

function OutdoorKitchen({ recipe, meal, stationId, style = 'island' }: { recipe?: string; meal?: string; stationId?: string; style?: string }) {
  const P = KITCHEN_PALETTE[style] ?? KITCHEN_PALETTE.island;
  const burners: Array<[number, number]> = [[0.45, -0.15], [0.85, -0.15], [0.45, 0.17], [0.85, 0.17]];
  const ware = recipe ? cookwareFor(recipe) : undefined;
  const onBoard = ware === 'board';
  return <group>
    {/* Kitchen island: sage cabinets, a white marble top with waterfall ends and a breakfast-bar overhang at the back */}
    <mesh position={[0, 0.23, 0]} castShadow><boxGeometry args={[2.2, 0.46, 0.72]} /><meshStandardMaterial color={P.cab} roughness={0.7} /></mesh>
    {[-0.75, -0.25, 0.25, 0.75].map(x => <mesh key={x} position={[x, 0.24, 0.362]}><boxGeometry args={[0.46, 0.38, 0.01]} /><meshStandardMaterial color={P.door} roughness={0.7} /></mesh>)}
    {style === 'hawaiian' && [-0.75, -0.25, 0.25, 0.75].flatMap(x => [-0.15, -0.075, 0, 0.075, 0.15].map(d => <mesh key={`b${x}${d}`} position={[x + d, 0.24, 0.372]}><cylinderGeometry args={[0.03, 0.03, 0.36, 8]} /><meshStandardMaterial color="#d9b072" roughness={0.8} /></mesh>))}
    {style === 'beach' && [0.1, 0.2, 0.3, 0.4].map(y => <mesh key={`sl${y}`} position={[0, y, 0.37]}><boxGeometry args={[2.18, 0.006, 0.006]} /><meshStandardMaterial color="#a9c9d6" /></mesh>)}
    {[-0.75, -0.25, 0.25, 0.75].map(x => <mesh key={`k${x}`} position={[x, 0.38, 0.37]}><boxGeometry args={[0.12, 0.018, 0.02]} /><meshStandardMaterial color="#c9a45a" metalness={0.8} roughness={0.3} /></mesh>)}
    <mesh position={[0, 0.49, -0.19]} castShadow receiveShadow><boxGeometry args={[2.36, 0.08, 1.2]} /><meshStandardMaterial color={P.top} roughness={style === 'hawaiian' ? 0.6 : 0.25} /></mesh>
    {[-1.15, 1.15].map(x => <mesh key={`w${x}`} position={[x, 0.245, -0.19]}><boxGeometry args={[0.06, 0.49, 1.2]} /><meshStandardMaterial color={P.top} roughness={style === 'hawaiian' ? 0.6 : 0.25} /></mesh>)}
    {/* Marble veins */}
    {P.vein && [[-0.7, -0.5, 0.4], [0.3, -0.62, -0.3], [-0.2, 0.2, 0.2]].map(([x, z, r], i) => <mesh key={`v${i}`} position={[x, 0.531, z]} rotation={[-Math.PI / 2, 0, r]}><planeGeometry args={[0.6, 0.008]} /><meshStandardMaterial color="#c9c4bb" /></mesh>)}
    {/* Bar stools along the overhang */}
    {[-0.75, -0.15, 0.45].map(x => <group key={`s${x}`} position={[x, 0, -0.98]}>
      <mesh position={[0, 0.33, 0]}><cylinderGeometry args={[0.16, 0.15, 0.05, 18]} /><meshStandardMaterial color={P.stool} roughness={0.6} /></mesh>
      {[0, 1, 2, 3].map(k => <mesh key={k} position={[Math.cos(k * Math.PI / 2 + 0.78) * 0.1, 0.16, Math.sin(k * Math.PI / 2 + 0.78) * 0.1]} rotation={[Math.sin(k * Math.PI / 2 + 0.78) * 0.12, 0, -Math.cos(k * Math.PI / 2 + 0.78) * 0.12]}><cylinderGeometry args={[0.012, 0.014, 0.32, 6]} /><meshStandardMaterial color="#2b2b2e" /></mesh>)}
      <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.008, 5, 16]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
    </group>)}
    {/* Fruit bowl and a little vase on the bar side */}
    <group position={[0.95, 0.535, -0.55]}>
      <mesh position={[0, 0.04, 0]}><sphereGeometry args={[0.12, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} /></mesh>
      {[['#f28c28', 0.04, 0], ['#f2d43a', -0.04, 0.03], ['#e0443a', 0, -0.04]].map(([c, x, z], i) => <mesh key={i} position={[x as number, 0.07, z as number]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color={c as string} /></mesh>)}
    </group>
    <group position={[-1.0, 0.535, -0.6]}>
      <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.035, 0.045, 0.14, 12]} /><meshStandardMaterial color="#cfe6ee" transparent opacity={0.7} /></mesh>
      {[-0.03, 0.02, 0.04].map((x, i) => <mesh key={i} position={[x, 0.2 + i * 0.02, 0]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color={['#ff9fb4', '#ffffff', '#ffd86b'][i]} /></mesh>)}
    </group>
    {/* Cooktop with four burners and knobs */}
    <mesh position={[0.65, 0.535, 0.01]}><boxGeometry args={[0.8, 0.01, 0.66]} /><meshStandardMaterial color="#2b2f31" /></mesh>
    {burners.map(([x, z], i) => <group key={i} position={[x, 0.545, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.008, 4, 18]} /><meshStandardMaterial color="#4a5054" /></mesh>
      {[0, Math.PI / 2].map(r => <mesh key={r} position={[0, 0.008, 0]} rotation={[0, r, 0]}><boxGeometry args={[0.22, 0.012, 0.012]} /><meshStandardMaterial color="#4a5054" /></mesh>)}
      {ware && !onBoard && i === 2 && <><BurnerFlame /><group position={[0, 0.015, 0]}><Cookware kind={ware} recipe={recipe!} /></group></>}
    </group>)}
    {[0.4, 0.55, 0.75, 0.9].map((x, i) => <mesh key={x} position={[x, 0.5, 0.415]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.025, 12]} /><meshStandardMaterial color={ware && !onBoard && i === 1 ? '#e85d3b' : '#d9dde1'} /></mesh>)}
    {/* Idle pans resting on the back burners */}
    {!ware && <group position={[0.85, 0.56, -0.15]}><Cookware kind="kettle" recipe="drip" /></group>}
    {/* Cutting board with knife and veg; salads and rice balls are made here */}
    <group position={[-0.55, 0.535, 0.05]}>
      <mesh><boxGeometry args={[0.5, 0.025, 0.34]} /><meshStandardMaterial color="#c89c66" /></mesh>
      <mesh position={[0.12, 0.016, 0.1]} rotation={[0, 0.3, 0]}><boxGeometry args={[0.18, 0.004, 0.035]} /><meshStandardMaterial color="#d9dde1" metalness={0.8} /></mesh>
      {!onBoard && [[-0.15, -0.08, '#e0443a'], [-0.1, 0.05, '#f28c28'], [-0.04, -0.1, '#6aa84f']].map(([x, z, c], i) => <mesh key={i} position={[x as number, 0.03, z as number]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color={c as string} /></mesh>)}
      {onBoard && recipe && recipe !== 'riceball' && <group position={[0, 0.0, 0]}><FoodModel meal={recipe} /></group>}
      {onBoard && recipe === 'riceball' && <group position={[0, 0.0, 0]}><mesh position={[-0.1, 0.05, 0]}><sphereGeometry args={[0.07, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#fffaf0" /></mesh><mesh position={[-0.1, 0.012, 0]}><cylinderGeometry args={[0.09, 0.07, 0.03, 16]} /><meshStandardMaterial color="#5a8fb0" /></mesh></group>}
    </group>
    {/* Finished dish waiting on the counter */}
    {meal && <group position={[-0.05, 0.535, 0.12]} onPointerDown={e => e.stopPropagation()} onPointerUp={e => { e.stopPropagation(); window.dispatchEvent(new CustomEvent('zc-meal-tap', { detail: { stationId, meal } })); }}>
      <group scale={1.45}><FoodModel meal={meal} /></group>
      {/* Generous invisible tap target around the plate */}
      <mesh position={[0, 0.08, 0]} visible={false}><boxGeometry args={[0.42, 0.22, 0.36]} /><meshBasicMaterial /></mesh>
    </group>}
    {/* Spice tray on the counter */}
    <mesh position={[-0.6, 0.54, -0.33]}><boxGeometry args={[0.78, 0.02, 0.12]} /><meshStandardMaterial color="#8a6544" /></mesh>
    {['#e0443a', '#f2c14e', '#6aa84f', '#b98a57', '#ffffff', '#7a4a2b'].map((c, i) => <group key={i} position={[-0.9 + i * 0.12, 0.6, -0.33]}>
      <mesh><cylinderGeometry args={[0.035, 0.035, 0.09, 12]} /><meshStandardMaterial color="#eef3f5" transparent opacity={0.7} /></mesh>
      <mesh position={[0, -0.01, 0]}><cylinderGeometry args={[0.03, 0.03, 0.06, 12]} /><meshStandardMaterial color={c} /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.037, 0.037, 0.015, 12]} /><meshStandardMaterial color="#8a6544" /></mesh>
    </group>)}
    {/* Overhead frame: pendant lights and a hanging utensil rail above the island */}
    {[-1.22, 1.22].map(x => <mesh key={`fp${x}`} position={[x, 0.95, -0.19]} castShadow><boxGeometry args={[0.06, 1.9, 0.06]} /><meshStandardMaterial color={P.frame} /></mesh>)}
    <mesh position={[0, 1.88, -0.19]}><boxGeometry args={[2.5, 0.07, 0.08]} /><meshStandardMaterial color={P.frame} /></mesh>
    {[-0.55, 0.55].map(x => <group key={`pl${x}`} position={[x, 1.88, -0.19]}>
      <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.005, 0.005, 0.4, 4]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
      <mesh position={[0, -0.46, 0]}><sphereGeometry args={[0.1, 16, 12]} /><meshStandardMaterial color="#fff6dc" emissive="#ffd58a" emissiveIntensity={1.1} transparent opacity={0.92} /></mesh>
    </group>)}
    <mesh position={[0, 1.68, -0.19]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 1.9, 6]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} /></mesh>
    {[0.0, 0.18, 0.95].map((x, i) => <group key={x} position={[x, 1.68, -0.17]}>
      <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.006, 0.006, 0.22, 6]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} /></mesh>
      {i === 0 && <mesh position={[0, -0.25, 0.02]}><sphereGeometry args={[0.04, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} side={THREE.DoubleSide} /></mesh>}
      {i === 1 && <mesh position={[0, -0.27, 0]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} wireframe /></mesh>}
      {i === 2 && (!ware || ware === 'board') && <mesh position={[0, -0.3, 0.02]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.1, 0.03, 18]} /><meshStandardMaterial color="#3f4a50" metalness={0.6} /></mesh>}
    </group>)}
    {ware && !onBoard && <group position={[0.45, 0.6, -0.15]}><Steam y={0.15} /></group>}
    <KitchenStyleDecor style={style} />
  </group>;
}

/** Each dish gets its own kind of plate. */
function Plate({ meal }: { meal: string }) {
  switch (meal) {
    case 'pasta': return <group>
      {/* Wide pasta plate with a dotted blue rim */}
      <mesh position={[0, 0.008, 0]}><cylinderGeometry args={[0.16, 0.11, 0.018, 28]} /><meshStandardMaterial color="#fdfaf3" /></mesh>
      <mesh position={[0, 0.017, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.145, 0.009, 6, 32]} /><meshStandardMaterial color="#fdfaf3" /></mesh>
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.145, 0.026, Math.sin(a) * 0.145]}><sphereGeometry args={[0.006, 6, 4]} /><meshBasicMaterial color="#4f7fc0" /></mesh>; })}
    </group>;
    case 'grilled_fish': return <group scale={[1.55, 1, 0.85]}>
      {/* Long oval celadon plate */}
      <mesh position={[0, 0.007, 0]}><cylinderGeometry args={[0.13, 0.1, 0.016, 28]} /><meshStandardMaterial color="#bcd9c6" roughness={0.3} /></mesh>
      <mesh position={[0, 0.016, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.125, 0.007, 6, 32]} /><meshStandardMaterial color="#a9cbb4" /></mesh>
    </group>;
    case 'omelet': return <group>
      {/* Wooden serving board with a handle */}
      <mesh position={[0, 0.009, 0]}><boxGeometry args={[0.3, 0.018, 0.14]} /><meshStandardMaterial color="#c89c66" /></mesh>
      <mesh position={[0.19, 0.009, 0]}><boxGeometry args={[0.08, 0.018, 0.05]} /><meshStandardMaterial color="#c89c66" /></mesh>
      <mesh position={[0.21, 0.019, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.012, 0.004, 4, 10]} /><meshStandardMaterial color="#8a6544" /></mesh>
    </group>;
    case 'riceball': return <group>
      {/* Square navy plate with a bamboo leaf */}
      <mesh position={[0, 0.008, 0]}><boxGeometry args={[0.24, 0.016, 0.24]} /><meshStandardMaterial color="#2f3f63" roughness={0.4} /></mesh>
      <mesh position={[0, 0.0175, 0]} rotation={[-Math.PI / 2, 0, 0.5]} scale={[1, 0.35, 1]}><circleGeometry args={[0.13, 16]} /><meshStandardMaterial color="#5f9a45" side={THREE.DoubleSide} /></mesh>
    </group>;
    case 'tteokbokki': return <group>
      {/* Classic green street-food plate */}
      <mesh position={[0, 0.008, 0]}><cylinderGeometry args={[0.15, 0.12, 0.016, 24]} /><meshStandardMaterial color="#6fbf73" roughness={0.35} /></mesh>
      <mesh position={[0, 0.017, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.14, 0.008, 6, 28]} /><meshStandardMaterial color="#5aa85e" /></mesh>
    </group>;
    case 'takoyaki': return <mesh position={[0, 0.006, 0]}><boxGeometry args={[0.26, 0.012, 0.16]} /><meshStandardMaterial color="#8a6544" /></mesh>;
    default: return <group>
      <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.15, 0.12, 0.014, 24]} /><meshStandardMaterial color="#fdfaf3" /></mesh>
      <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.135, 0.008, 6, 28]} /><meshStandardMaterial color="#9fc7d8" /></mesh>
    </group>;
  }
}

/** Detailed dishes (origin = top of the plate / table surface). */
export function FoodModel({ meal }: { meal: string }) {
  if (ICED_DRINKS.includes(meal)) return <group>
    {/* Tall clear glass with ice cubes and a straw */}
    <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.045, 0.04, 0.14, 18, 1, true]} /><meshStandardMaterial color="#e8f6fb" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.003, 0]}><cylinderGeometry args={[0.04, 0.04, 0.006, 18]} /><meshStandardMaterial color="#e8f6fb" transparent opacity={0.5} /></mesh>
    <mesh position={[0, 0.055, 0]}><cylinderGeometry args={[0.04, 0.037, 0.1, 18]} /><meshStandardMaterial color={TEA_COLORS[meal] ?? '#7a4a2b'} transparent opacity={0.9} roughness={0.15} /></mesh>
    {[[0.015, 0.11, 0.01], [-0.015, 0.1, -0.012], [0.0, 0.125, -0.005]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} rotation={[i, i * 2, 0]}><boxGeometry args={[0.025, 0.025, 0.025]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.7} roughness={0.05} /></mesh>)}
    {meal === 'iced_choco' && <mesh position={[0, 0.14, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#fffaf2" /></mesh>}
    <mesh position={[0.015, 0.14, 0]} rotation={[0, 0, -0.2]}><cylinderGeometry args={[0.005, 0.005, 0.14, 6]} /><meshStandardMaterial color={meal === 'drip' ? '#2b2b2e' : '#ff6f91'} /></mesh>
  </group>;
  if (CUP_RECIPES.includes(meal)) return <group>
    <mesh position={[0.012, 0.13, 0]} rotation={[0, 0, -0.15]}><cylinderGeometry args={[0.005, 0.005, 0.1, 6]} /><meshStandardMaterial color="#ffffff" /></mesh>
    <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.05, 0.043, 0.1, 18]} /><meshStandardMaterial color="#fffdf7" /></mesh>
    <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.044, 18]} /><meshStandardMaterial color={TEA_COLORS[meal] ?? '#7a4a2b'} /></mesh>
    {/* Latte-art heart (coffee), a floating leaf or flower for teas */}
    {meal === 'tea_green' && <mesh position={[0.01, 0.0995, 0]} rotation={[-Math.PI / 2, 0, 0.6]} scale={[1, 0.45, 1]}><circleGeometry args={[0.016, 10]} /><meshBasicMaterial color="#5f8a3e" /></mesh>}
    {(meal === 'latte' || meal === 'hot_choco') && <mesh position={[0, 0.0995, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.03, 14]} /><meshBasicMaterial color={meal === 'latte' ? '#f6ead8' : '#fffaf2'} /></mesh>}
    {meal === 'tea_hibiscus' && <mesh position={[0.01, 0.0995, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.012, 5]} /><meshBasicMaterial color="#ff7a9a" /></mesh>}
    {meal === 'tea_chamomile' && <mesh position={[0, 0.0995, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.012, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>}
    {meal === 'drip' && [-1, 1].map(s => <mesh key={s} position={[s * 0.009, 0.0995, 0.004]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.012, 12]} /><meshBasicMaterial color="#f3e2c7" /></mesh>)}
    {meal === 'drip' && <mesh position={[0, 0.0995, -0.008]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}><planeGeometry args={[0.02, 0.02]} /><meshBasicMaterial color="#f3e2c7" /></mesh>}
    <mesh position={[0.058, 0.055, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.022, 0.007, 8, 14, Math.PI]} /><meshStandardMaterial color="#fffdf7" /></mesh>
    <mesh position={[0, 0.002, 0]}><cylinderGeometry args={[0.075, 0.07, 0.008, 20]} /><meshStandardMaterial color="#e9e2d6" /></mesh>
  </group>;
  // Cafe & picnic dishes: drawn in the chunky toy style, scaled down to table size.
  if (FOOD_DISH_IDS.includes(meal)) return <group scale={0.45}><FoodDish meal={meal} /></group>;
  if (CLASSIC_DISH_IDS.includes(meal)) return <group scale={0.45}><ClassicDish meal={meal} /></group>;
  if (BOWL_MEALS.includes(meal)) return <BowlDish meal={meal} />;
  return <group>
    <Plate meal={meal} />
    {meal === 'pasta' && <group position={[0, 0.015, 0]}>
      {/* Swirled noodle nest */}
      {[0.075, 0.058, 0.04, 0.022].map((r, i) => <mesh key={r} position={[0, 0.012 + i * 0.012, 0]} rotation={[Math.PI / 2, 0, i * 0.6]}><torusGeometry args={[r, 0.011, 6, 26]} /><meshStandardMaterial color="#f0c46a" /></mesh>)}
      {[[0.05, 0.03], [-0.04, 0.05], [0.0, -0.06]].map(([x, z], i) => <mesh key={i} position={[x, 0.04, z]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#e1442f" roughness={0.4} /></mesh>)}
      {[[-0.05, -0.02, 0.4], [0.03, -0.035, -0.6]].map(([x, z, r], i) => <mesh key={`a${i}`} position={[x, 0.045, z]} rotation={[Math.PI / 2, 0, r]}><cylinderGeometry args={[0.007, 0.008, 0.08, 6]} /><meshStandardMaterial color="#6aa84f" /></mesh>)}
      <mesh position={[0.01, 0.06, 0.01]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color="#fffbe8" /></mesh>
    </group>}
    {meal === 'omelet' && <group position={[0, 0.015, 0]}>
      {/* Rolled omelet cut into slices, spiral visible on the cut faces */}
      {[-0.06, -0.02, 0.02, 0.06].map((x, i) => <group key={x} position={[x, 0.032, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh><cylinderGeometry args={[0.03, 0.03, 0.036, 16]} /><meshStandardMaterial color="#f7d35a" /></mesh>
        <mesh position={[0, 0.0185, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.012, 0.016, 16]} /><meshBasicMaterial color="#e9b43a" /></mesh>
        {i === 0 && <mesh position={[0, -0.0185, 0]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[0.012, 0.016, 16]} /><meshBasicMaterial color="#e9b43a" /></mesh>}
      </group>)}
      <mesh position={[0, 0.066, 0]} scale={[1.6, 0.25, 0.4]}><sphereGeometry args={[0.03, 10, 6]} /><meshStandardMaterial color="#d8322b" /></mesh>
      <mesh position={[0.09, 0.03, 0.06]}><sphereGeometry args={[0.016, 8, 6]} /><meshStandardMaterial color="#4f9a45" /></mesh>
    </group>}
    {meal === 'riceball' && <group position={[0, 0.015, 0]}>
      {/* Two triangular onigiri with a nori wrap */}
      {[[-0.05, -0.2], [0.05, 0.25]].map(([x, r], i) => <group key={i} position={[x, 0.045, 0]} rotation={[0, r, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.55]}><cylinderGeometry args={[0.05, 0.05, 0.05, 3]} /><meshStandardMaterial color="#fffaf0" /></mesh>
        <mesh position={[0, -0.02, 0]} scale={[1, 1, 1]}><boxGeometry args={[0.04, 0.03, 0.03]} /><meshStandardMaterial color="#1f3b2a" /></mesh>
        <mesh position={[0, 0.01, 0.014]}><sphereGeometry args={[0.006, 6, 4]} /><meshStandardMaterial color="#d84a5f" /></mesh>
      </group>)}
    </group>}
    {meal === 'grilled_fish' && <group position={[0, 0.03, 0]}>
      {/* Whole grilled fish with char marks, lemon wedges and parsley */}
      <mesh scale={[0.11, 0.028, 0.045]}><sphereGeometry args={[1, 18, 10]} /><meshStandardMaterial color="#c98a45" roughness={0.6} /></mesh>
      <mesh position={[-0.12, 0, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} scale={[1, 0.3, 1]}><coneGeometry args={[0.04, 0.05, 4]} /><meshStandardMaterial color="#b97a3a" /></mesh>
      {[-0.04, 0, 0.04].map(x => <mesh key={x} position={[x, 0.027, 0]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.006, 0.003, 0.07]} /><meshBasicMaterial color="#5a3414" /></mesh>)}
      <mesh position={[0.085, 0.012, 0.012]}><sphereGeometry args={[0.006, 6, 4]} /><meshBasicMaterial color="#1b1b1b" /></mesh>
      {[[0.06, 0.07], [-0.03, 0.08]].map(([x, z], i) => <mesh key={i} position={[x, 0.005, z]} rotation={[0, i, 0]}><sphereGeometry args={[0.025, 10, 8, 0, Math.PI]} /><meshStandardMaterial color="#ffe14d" side={THREE.DoubleSide} /></mesh>)}
      <mesh position={[-0.08, 0.005, -0.07]}><sphereGeometry args={[0.018, 8, 6]} /><meshStandardMaterial color="#4f9a45" /></mesh>
    </group>}
    {meal === 'tteokbokki' && <group position={[0, 0.02, 0]}>
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.11, 20]} /><meshStandardMaterial color="#d63b2b" /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.065, 0.016, Math.sin(i * 2.4) * 0.065]} rotation={[Math.PI / 2, 0, i * 0.8]}><capsuleGeometry args={[0.012, 0.05, 4, 8]} /><meshStandardMaterial color="#ffd9c8" /></mesh>)}
      {[0, 1].map(i => <mesh key={`o${i}`} position={[-0.04 + i * 0.07, 0.022, -0.03 + i * 0.04]} rotation={[0, i, 0]}><boxGeometry args={[0.05, 0.006, 0.03]} /><meshStandardMaterial color="#e8b36a" /></mesh>)}
      <mesh position={[0.03, 0.03, 0.03]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.025, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0.03, 0.031, 0.03]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.012, 10]} /><meshStandardMaterial color="#ffc93c" /></mesh>
      {[-0.05, 0.05].map(x => <mesh key={x} position={[x, 0.03, 0.05]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.008, 0.003, 4, 8]} /><meshStandardMaterial color="#5f9a45" /></mesh>)}
    </group>}
    {meal === 'takoyaki' && <group position={[0, 0.015, 0]}>
      {/* Paper boat tray */}
      <mesh position={[0, 0.012, 0]}><boxGeometry args={[0.2, 0.02, 0.11]} /><meshStandardMaterial color="#f2e6c9" /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[0, 0.03, s * 0.055]} rotation={[s * 0.4, 0, 0]}><boxGeometry args={[0.2, 0.035, 0.004]} /><meshStandardMaterial color="#f2e6c9" /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <group key={i} position={[-0.06 + (i % 3) * 0.06, 0.045, i < 3 ? -0.025 : 0.025]}>
        <mesh><sphereGeometry args={[0.027, 12, 10]} /><meshStandardMaterial color="#c98a45" roughness={0.6} /></mesh>
        <mesh position={[0, 0.02, 0]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.024, 10, 6]} /><meshStandardMaterial color="#4a2a15" /></mesh>
      </group>)}
      {[-0.06, -0.02, 0.02, 0.06].map((x, i) => <mesh key={`m${x}`} position={[x, 0.074, 0]} rotation={[0, i % 2 ? 0.5 : -0.5, 0]}><boxGeometry args={[0.004, 0.003, 0.07]} /><meshBasicMaterial color="#fff6d6" /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={`b${i}`} position={[-0.05 + i * 0.02, 0.078, (i % 2 ? 0.015 : -0.015)]} rotation={[0.4, i, 0.3]}><planeGeometry args={[0.014, 0.01]} /><meshStandardMaterial color="#e8a6a0" side={THREE.DoubleSide} /></mesh>)}
      <mesh position={[0.09, 0.07, 0.02]} rotation={[0, 0, -0.6]}><cylinderGeometry args={[0.002, 0.002, 0.1, 4]} /><meshStandardMaterial color="#d9c08a" /></mesh>
    </group>}
  </group>;
}

/** Volunteer centre: a little kiosk with a heart sign, sorting bins and a hatchling crate. */
function VolunteerHut() {
  return <group>
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[2, 0.06, 1.3]} /><meshStandardMaterial color="#cbb894" /></mesh>
    <mesh position={[0, 0.45, -0.3]}><boxGeometry args={[1.4, 0.8, 0.5]} /><meshStandardMaterial color="#e8d6b0" /></mesh>
    <mesh position={[0, 0.87, -0.15]}><boxGeometry args={[1.5, 0.05, 0.8]} /><meshStandardMaterial color="#b98a57" /></mesh>
    {[-0.68, 0.68].map(x => <mesh key={x} position={[x, 0.95, -0.5]}><cylinderGeometry args={[0.035, 0.035, 1.9, 8]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <mesh position={[0, 1.95, -0.25]} rotation={[0.3, 0, 0]}><boxGeometry args={[1.7, 0.07, 1.0]} /><meshStandardMaterial color="#5aa06a" /></mesh>
    {/* Sign with a heart */}
    <group position={[0, 1.55, -0.49]}>
      <mesh><boxGeometry args={[1.1, 0.42, 0.04]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      <Text position={[0.12, 0, 0.03]} fontSize={0.15} color="#2f7d4c" anchorX="center" anchorY="middle" fontWeight={800}>봉사활동</Text>
      {[-1, 1].map(s => <mesh key={s} position={[-0.38 + s * 0.035, 0.03, 0.03]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#e85d75" /></mesh>)}
      <mesh position={[-0.38, -0.025, 0.03]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.065, 0.065, 0.02]} /><meshStandardMaterial color="#e85d75" /></mesh>
    </group>
    {/* Recycling bins */}
    {[['#4f8fd6', 0.95], ['#5aa06a', 1.28]].map(([c, x]) => <group key={x as number} position={[x as number, 0, 0.1]}>
      <mesh position={[0, 0.25, 0]}><boxGeometry args={[0.28, 0.45, 0.28]} /><meshStandardMaterial color={c as string} /></mesh>
      <mesh position={[0, 0.49, 0]}><boxGeometry args={[0.3, 0.04, 0.3]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
    </group>)}
    {/* Hatchling crate with little turtles peeking out */}
    <group position={[-0.95, 0, 0.25]}>
      <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.45, 0.2, 0.32]} /><meshStandardMaterial color="#c89c66" /></mesh>
      {[-0.12, 0, 0.12].map(x => <mesh key={x} position={[x, 0.22, 0]} scale={[1, 0.55, 1.2]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#5f7a3e" /></mesh>)}
    </group>
    {/* Litter picker and bag on the counter */}
    <mesh position={[0.4, 1.0, -0.05]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.012, 0.012, 0.6, 6]} /><meshStandardMaterial color="#c9ced2" metalness={0.6} /></mesh>
    <mesh position={[-0.35, 0.98, -0.1]}><boxGeometry args={[0.22, 0.2, 0.12]} /><meshStandardMaterial color="#9fcfa9" /></mesh>
  </group>;
}

/** Ukulele: figure-eight body (neck along +y), sound hole, frets and four strings. */
export function UkuleleModel({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh position={[0, -0.06, 0]} scale={[1, 1, 0.35]}><sphereGeometry args={[0.1, 16, 12]} /><meshStandardMaterial color="#d79a5a" roughness={0.5} /></mesh>
    <mesh position={[0, 0.07, 0]} scale={[1, 1, 0.35]}><sphereGeometry args={[0.078, 16, 12]} /><meshStandardMaterial color="#d79a5a" roughness={0.5} /></mesh>
    <mesh position={[0, 0.0, 0.036]}><circleGeometry args={[0.028, 16]} /><meshBasicMaterial color="#3a2414" /></mesh>
    <mesh position={[0, -0.1, 0.036]}><boxGeometry args={[0.06, 0.012, 0.008]} /><meshStandardMaterial color="#5a3a22" /></mesh>
    <mesh position={[0, 0.26, 0.012]}><boxGeometry args={[0.032, 0.26, 0.018]} /><meshStandardMaterial color="#6b4423" /></mesh>
    {[0.17, 0.22, 0.27, 0.32].map(y => <mesh key={y} position={[0, y, 0.022]}><boxGeometry args={[0.034, 0.003, 0.002]} /><meshStandardMaterial color="#d9dde1" metalness={0.8} /></mesh>)}
    <mesh position={[0, 0.42, 0.01]}><boxGeometry args={[0.05, 0.07, 0.016]} /><meshStandardMaterial color="#6b4423" /></mesh>
    {[-1, 1].map(s => [0.4, 0.44].map(y => <mesh key={`${s}${y}`} position={[s * 0.032, y, 0.01]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.005, 0.016, 6]} /><meshStandardMaterial color="#e8e8e8" metalness={0.7} /></mesh>))}
    {[-0.009, -0.003, 0.003, 0.009].map(x => <mesh key={x} position={[x, 0.15, 0.03]}><cylinderGeometry args={[0.0012, 0.0012, 0.5, 3]} /><meshBasicMaterial color="#f5f5f5" /></mesh>)}
  </group>;
}

/** Wooden stool with the ukulele resting on a stand beside it (gone while being played). */
function UkuleleStool({ playing }: { playing: boolean }) {
  return <group>
    <mesh position={[0, 0.44, 0]}><cylinderGeometry args={[0.22, 0.2, 0.05, 18]} /><meshStandardMaterial color="#b98a57" /></mesh>
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * Math.PI / 2 + 0.78) * 0.14, 0.21, Math.sin(i * Math.PI / 2 + 0.78) * 0.14]} rotation={[Math.sin(i * Math.PI / 2 + 0.78) * 0.12, 0, -Math.cos(i * Math.PI / 2 + 0.78) * 0.12]}><cylinderGeometry args={[0.02, 0.025, 0.44, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.15, 0.012, 6, 18]} /><meshStandardMaterial color="#8a6544" /></mesh>
    {/* Stand */}
    <group position={[0.45, 0, 0.05]}>
      <mesh position={[0, 0.2, -0.04]} rotation={[-0.2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.42, 6]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * 0.07, 0.03, 0.04]} rotation={[0, 0, s * 1.1]}><cylinderGeometry args={[0.01, 0.01, 0.16, 6]} /><meshStandardMaterial color="#2b2b2e" /></mesh>)}
      {!playing && <group position={[0, 0.2, 0.02]} rotation={[-0.25, 0, 0]}><UkuleleModel /></group>}
    </group>
    {/* Little songbook */}
    <mesh position={[-0.35, 0.02, 0.15]} rotation={[-Math.PI / 2, 0, 0.4]}><planeGeometry args={[0.22, 0.16]} /><meshStandardMaterial color="#f4ead2" side={THREE.DoubleSide} /></mesh>
  </group>;
}

/** Golden fish-shaped bread (붕어빵); faces +x. */
export function FishBread({ scale = 1 }: { scale?: number }) {
  return <group scale={scale}>
    <mesh scale={[0.11, 0.06, 0.025]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#d9913d" roughness={0.6} /></mesh>
    <mesh position={[-0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.3]}><coneGeometry args={[0.055, 0.06, 4]} /><meshStandardMaterial color="#cf8433" /></mesh>
    <mesh position={[0.0, 0.06, 0]} rotation={[0, 0, 0.3]} scale={[1, 1, 0.25]}><coneGeometry args={[0.025, 0.035, 3]} /><meshStandardMaterial color="#cf8433" /></mesh>
    {[-1, 1].map(s => <group key={s}>
      <mesh position={[0.07, 0.015, s * 0.024]}><sphereGeometry args={[0.008, 6, 4]} /><meshBasicMaterial color="#5a3414" /></mesh>
      {[-0.03, 0.0, 0.03].map(x => <mesh key={x} position={[x, 0, s * 0.024]} rotation={[0, s > 0 ? 0 : Math.PI, Math.PI / 2]} scale={[1, 1, 0.3]}><torusGeometry args={[0.018, 0.003, 4, 10, Math.PI]} /><meshBasicMaterial color="#a8621e" /></mesh>)}
    </group>)}
  </group>;
}

/** Street stall: wooden cart, striped awning, cast-iron fish molds that flip while baking. */
function BungeoCart({ active }: { active: boolean }) {
  const molds = useRef<THREE.Group[]>([]);
  useFrame(({ clock }) => {
    molds.current.forEach((m, i) => {
      if (!m) return;
      const phase = ((clock.elapsedTime + i * 0.7) % 2.4) / 2.4;
      m.rotation.x = active && phase < 0.25 ? Math.sin((phase / 0.25) * Math.PI) * Math.PI : 0;
    });
  });
  return <group>
    {/* Cart body and wheels */}
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[1.5, 0.5, 0.75]} /><meshStandardMaterial color="#b5442e" /></mesh>
    <mesh position={[0, 0.45, 0.38]}><boxGeometry args={[1.3, 0.3, 0.01]} /><meshStandardMaterial color="#f4ead2" /></mesh>
    <Text position={[0, 0.45, 0.39]} fontSize={0.16} color="#b5442e" anchorX="center" anchorY="middle" fontWeight={800}>붕어빵</Text>
    {[-0.55, 0.55].map(x => <mesh key={x} position={[x, 0.18, 0.38]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.16, 0.035, 8, 20]} /><meshStandardMaterial color="#3b2a1d" /></mesh>)}
    <mesh position={[0, 0.72, 0]}><boxGeometry args={[1.56, 0.04, 0.8]} /><meshStandardMaterial color="#8a6544" /></mesh>
    {/* Fish molds: three hinged cast-iron plates */}
    {[-0.45, 0, 0.45].map((x, i) => <group key={x} position={[x, 0.76, 0]}>
      <mesh><boxGeometry args={[0.36, 0.04, 0.3]} /><meshStandardMaterial color="#2b2b2e" metalness={0.6} roughness={0.5} /></mesh>
      <group position={[0, 0.03, 0]}><FishBread scale={0.85} /></group>
      <group ref={el => { if (el) molds.current[i] = el; }} position={[0, 0.03, -0.15]}>
        <mesh position={[0, 0.0, 0.15]}><boxGeometry args={[0.36, 0.03, 0.3]} /><meshStandardMaterial color="#353539" metalness={0.6} roughness={0.5} /></mesh>
      </group>
      <mesh position={[0.2, 0.03, 0.17]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.12, 6]} /><meshStandardMaterial color="#6b4c33" /></mesh>
    </group>)}
    {/* Batter kettle and paper bags */}
    <group position={[0.62, 0.74, -0.25]}>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.07, 0.08, 0.16, 14]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} roughness={0.25} /></mesh>
      <mesh position={[0.09, 0.12, 0]} rotation={[0, 0, -0.9]}><cylinderGeometry args={[0.012, 0.018, 0.1, 6]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} /></mesh>
    </group>
    {[-0.62, -0.5].map(x => <mesh key={x} position={[x, 0.82, -0.25]}><boxGeometry args={[0.1, 0.16, 0.06]} /><meshStandardMaterial color="#e8d3a6" /></mesh>)}
    {/* Striped awning on poles */}
    {[-0.72, 0.72].map(x => <mesh key={x} position={[x, 1.2, -0.32]}><cylinderGeometry args={[0.025, 0.025, 1.0, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.7 + i * 0.2, 1.72, -0.05]} rotation={[0.35, 0, 0]}><boxGeometry args={[0.2, 0.03, 0.75]} /><meshStandardMaterial color={i % 2 ? '#ffffff' : '#d63b3b'} /></mesh>)}
    {active && <group position={[0, 0.8, 0]}><Steam y={0.1} /></group>}
    <DecorLight position={[0, 1.4, 0.3]} color="#ffcf70" intensity={0.8} distance={3} />
  </group>;
}

/** A rod between two points (tripod legs, braces). */
function Strut({ from, to, radius, color }: { from: [number, number, number]; to: [number, number, number]; radius: number; color: string }) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[radius, radius, d.length(), 8]} /><meshStandardMaterial color={color} /></mesh>;
}

/** Picnic blanket with cushions and a little brass telescope on a tripod. */
function StarBlanket() {
  return <group>
    <mesh position={[0, 0.02, 0]} receiveShadow><boxGeometry args={[1.3, 0.03, 2.1]} /><meshStandardMaterial color="#2f3d6b" /></mesh>
    {[-0.45, 0, 0.45].map(x => <mesh key={x} position={[x, 0.036, 0]}><boxGeometry args={[0.04, 0.005, 2.08]} /><meshStandardMaterial color="#f3d36b" /></mesh>)}
    {/* Pillow right where the head rests (avatar head ≈ local z -0.53) */}
    <mesh position={[0, 0.07, -0.58]} scale={[0.3, 0.07, 0.2]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#e9e4f7" /></mesh>
    <mesh position={[0, 0.072, -0.58]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.2, 1]}><torusGeometry args={[1, 0.035, 6, 24]} /><meshStandardMaterial color="#cfc6ef" /></mesh>
    {/* Star chart and a mug */}
    <mesh position={[-0.42, 0.04, 0.6]} rotation={[-Math.PI / 2, 0, 0.3]}><planeGeometry args={[0.3, 0.22]} /><meshStandardMaterial color="#1c2550" /></mesh>
    {[[-0.47, 0.62], [-0.38, 0.57], [-0.43, 0.68]].map(([x, z], i) => <mesh key={i} position={[x, 0.042, z]}><sphereGeometry args={[0.008, 6, 4]} /><meshBasicMaterial color="#ffe9a8" /></mesh>)}
    <mesh position={[0.45, 0.08, 0.7]}><cylinderGeometry args={[0.045, 0.04, 0.09, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {/* Telescope on a tripod */}
    <group position={[0.85, 0, -0.6]}>
      {/* Tripod: three legs from the feet up to one apex under the mount */}
      {[0, 2.1, 4.2].map(a => <group key={a}>
        <Strut from={[Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3]} to={[0, 0.66, 0]} radius={0.013} color="#4a3a2a" />
        <mesh position={[Math.sin(a) * 0.3, 0.012, Math.cos(a) * 0.3]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
        <Strut from={[Math.sin(a) * 0.14, 0.35, Math.cos(a) * 0.14]} to={[Math.sin(a + 2.1) * 0.14, 0.35, Math.cos(a + 2.1) * 0.14]} radius={0.006} color="#4a3a2a" />
      </group>)}
      <mesh position={[0, 0.67, 0]}><cylinderGeometry args={[0.035, 0.04, 0.05, 12]} /><meshStandardMaterial color="#2f2f35" metalness={0.6} /></mesh>
      <mesh position={[0, 0.71, 0]}><boxGeometry args={[0.05, 0.05, 0.08]} /><meshStandardMaterial color="#2f2f35" metalness={0.6} /></mesh>
      <group position={[0, 0.76, 0]} rotation={[0.9, 0.4, 0]}>
        <mesh><cylinderGeometry args={[0.05, 0.042, 0.56, 18]} /><meshStandardMaterial color="#f2ead8" metalness={0.2} roughness={0.4} /></mesh>
        {[-0.2, 0.05, 0.22].map(y => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.053, 0.053, 0.025, 18]} /><meshStandardMaterial color="#c99a3a" metalness={0.8} roughness={0.25} /></mesh>)}
        {/* Dew shield and lens */}
        <mesh position={[0, 0.31, 0]}><cylinderGeometry args={[0.058, 0.054, 0.08, 18, 1, true]} /><meshStandardMaterial color="#2f2f35" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.29, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 18]} /><meshStandardMaterial color="#5a7fd6" metalness={0.9} roughness={0.05} /></mesh>
        {/* Eyepiece and focuser */}
        <mesh position={[0, -0.3, 0]}><cylinderGeometry args={[0.025, 0.03, 0.06, 12]} /><meshStandardMaterial color="#2f2f35" /></mesh>
        <mesh position={[0, -0.34, 0.03]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.014, 0.016, 0.07, 10]} /><meshStandardMaterial color="#2f2f35" /></mesh>
        <mesh position={[0.03, -0.25, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.03, 8]} /><meshStandardMaterial color="#c99a3a" metalness={0.8} /></mesh>
        {/* Finder scope */}
        <mesh position={[0.07, 0.05, 0.02]}><cylinderGeometry args={[0.014, 0.012, 0.2, 10]} /><meshStandardMaterial color="#2f2f35" /></mesh>
      </group>
    </group>
  </group>;
}

/** Short wooden deck reaching toward the sea (+z), with a bucket and a rod rack. */
function FishingDeck({ active }: { active: boolean }) {
  return <group>
    <mesh position={[0, 0.12, 0.3]} castShadow><boxGeometry args={[1, 0.08, 1.9]} /><meshStandardMaterial color="#b98a57" /></mesh>
    {[-0.45, -0.15, 0.15, 0.45].map(x => <mesh key={x} position={[x, 0.165, 0.3]}><boxGeometry args={[0.01, 0.005, 1.88]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    {[[-0.45, -0.55], [0.45, -0.55], [-0.45, 1.15], [0.45, 1.15]].map(([x, z], i) => <mesh key={i} position={[x, -0.05, z]}><cylinderGeometry args={[0.05, 0.05, 0.4, 8]} /><meshStandardMaterial color="#7a5a3a" /></mesh>)}
    <group position={[-0.32, 0.17, -0.35]}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.12, 0.1, 0.2, 12]} /><meshStandardMaterial color="#4f8fb0" /></mesh>
      <mesh position={[0, 0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.105, 12]} /><meshStandardMaterial color="#7fc6d8" /></mesh>
    </group>
    {!active && <mesh position={[0.35, 0.5, -0.4]} rotation={[0.3, 0, 0.2]}><cylinderGeometry args={[0.012, 0.018, 1.1, 6]} /><meshStandardMaterial color="#3b2a1d" /></mesh>}
  </group>;
}

/** Brass singing bowl on a cushion; soft rings ripple out while it is ringing. */
function SingingBowl({ ringing }: { ringing: boolean }) {
  const rings = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }) => {
    rings.current.forEach((m, i) => {
      if (!m) return;
      const phase = (clock.elapsedTime * 0.35 + i / 3) % 1;
      m.scale.setScalar(0.4 + phase * 2.2);
      (m.material as THREE.MeshBasicMaterial).opacity = ringing ? (1 - phase) * 0.45 : 0;
    });
  });
  return <group>
    <mesh position={[0, 0.06, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.28, 20, 12]} /><meshStandardMaterial color="#c7b6ec" roughness={1} /></mesh>
    {[0, 1, 2, 3].map(i => <mesh key={`t${i}`} position={[Math.cos(i * Math.PI / 2 + 0.78) * 0.26, 0.04, Math.sin(i * Math.PI / 2 + 0.78) * 0.26]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#fffaf2" /></mesh>)}
    <mesh position={[0, 0.2, 0]}><sphereGeometry args={[0.18, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#e8b4a0" metalness={0.75} roughness={0.22} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.18, 0.008, 8, 32]} /><meshStandardMaterial color="#f6d3c4" metalness={0.8} roughness={0.2} /></mesh>
    <mesh position={[0.2, 0.15, 0.1]} rotation={[0, 0, 1.2]}><cylinderGeometry args={[0.015, 0.02, 0.22, 8]} /><meshStandardMaterial color="#e3c9a0" /></mesh>
    <mesh position={[0.29, 0.19, 0.1]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#c7b6ec" roughness={1} /></mesh>
    {[0, 1, 2].map(i => <mesh key={i} ref={el => { if (el) rings.current[i] = el; }} position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2, 0.23, 32]} /><meshBasicMaterial color="#e6dcff" transparent opacity={0} depthWrite={false} /></mesh>)}
  </group>;
}

/** Iceland's Blue Lagoon: milky sky-blue geothermal water ringed by black lava rock and white silica. */
function BlueLagoon() {
  const rocks = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const r = 2.05 + (i % 3) * 0.08;
    return { p: [Math.cos(a) * r * 1.15, 0.12, Math.sin(a) * r] as [number, number, number], s: 0.28 + (i % 4) * 0.07, rot: i * 1.3 };
  });
  return <group>
    <mesh position={[0, 0.03, 0]} scale={[1.15, 1, 1]}><cylinderGeometry args={[2.1, 2.2, 0.06, 32]} /><meshStandardMaterial color="#f2f5f4" roughness={1} /></mesh>
    <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 1, 1]}><circleGeometry args={[1.95, 40]} /><meshStandardMaterial color="#9fe3ea" roughness={0.25} /></mesh>
    <mesh position={[0, 0.071, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.15, 1, 1]}><ringGeometry args={[1.7, 1.95, 40]} /><meshStandardMaterial color="#d9f5f3" transparent opacity={0.7} /></mesh>
    {rocks.map((r, i) => <mesh key={i} position={r.p} rotation={[0.3, r.rot, 0.2]} scale={[r.s * 1.3, r.s * 0.7, r.s]}><dodecahedronGeometry args={[0.6, 0]} /><meshStandardMaterial color={i % 2 ? '#25272a' : '#34373b'} flatShading roughness={1} /></mesh>)}
    {/* Silica mud bucket on a little wooden deck */}
    <mesh position={[1.4, 0.1, 1.9]}><boxGeometry args={[1, 0.06, 0.6]} /><meshStandardMaterial color="#8a6544" /></mesh>
    <mesh position={[1.6, 0.22, 1.9]}><cylinderGeometry args={[0.12, 0.1, 0.18, 12]} /><meshStandardMaterial color="#8a6544" /></mesh>
    <mesh position={[1.6, 0.315, 1.9]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.11, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {[[-0.6, -0.3], [0.7, 0.4], [0, 0.9], [-0.9, 0.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Steam y={0.15} /></group>)}
  </group>;
}

/** Armchair (seat at the origin, facing +z), a small bookshelf behind it and a reading lamp. */
function ReadingNook() {
  const spines = ['#c0614a', '#4f7fa8', '#e2b04a', '#6a9a6a', '#9b6fb0', '#d98b6a'];
  return <group>
    <mesh position={[0, 0.02, 0.15]} receiveShadow><boxGeometry args={[1.5, 0.02, 1.3]} /><meshStandardMaterial color="#e8d6b0" /></mesh>
    {/* Armchair */}
    <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.7, 0.28, 0.62]} /><meshStandardMaterial color="#d9a46a" /></mesh>
    <mesh position={[0, 0.46, 0.02]}><boxGeometry args={[0.6, 0.06, 0.56]} /><meshStandardMaterial color="#f2e3c6" /></mesh>
    <mesh position={[0, 0.72, -0.27]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.7, 0.62, 0.12]} /><meshStandardMaterial color="#d9a46a" /></mesh>
    {[-0.38, 0.38].map(x => <mesh key={x} position={[x, 0.52, 0]}><boxGeometry args={[0.1, 0.16, 0.6]} /><meshStandardMaterial color="#c98f55" /></mesh>)}
    {/* Bookshelf */}
    <group position={[0.95, 0, -0.25]} rotation={[0, -0.4, 0]}>
      <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[0.55, 1.2, 0.3]} /><meshStandardMaterial color="#8a6544" /></mesh>
      {[0.3, 0.68, 1.04].map((y, row) => <group key={y}>
        <mesh position={[0, y - 0.12, 0.05]}><boxGeometry args={[0.47, 0.03, 0.24]} /><meshStandardMaterial color="#6b4c33" /></mesh>
        {spines.slice(row, row + 4).map((c, i) => <mesh key={i} position={[-0.17 + i * 0.11, y, 0.08]}><boxGeometry args={[0.08, 0.22 - (i % 2) * 0.04, 0.18]} /><meshStandardMaterial color={c} /></mesh>)}
      </group>)}
    </group>
    {/* Lamp */}
    <group position={[-0.65, 0, 0.1]}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.02, 0.02, 1, 8]} /><meshStandardMaterial color="#5b5148" /></mesh>
      <mesh position={[0, 1.05, 0]}><coneGeometry args={[0.16, 0.18, 16, 1, true]} /><meshStandardMaterial color="#fff1cf" emissive="#ffd98a" emissiveIntensity={0.4} side={THREE.DoubleSide} /></mesh>
      <DecorLight position={[0, 0.95, 0]} color="#ffd98a" intensity={0.8} distance={2.5} />
    </group>
  </group>;
}

/** Desk with a laptop and coffee (facing -z toward the chair) under a small parasol. */
/** Draws what's on the laptop screen for each role (or a calm wallpaper when idle). */
function drawScreen(job: string | null): THREE.CanvasTexture {
  const W = 512, H = 320;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const rect = (x: number, y: number, w: number, h: number, col: string, r = 0) => { g.fillStyle = col; g.beginPath(); (g as any).roundRect ? (g as any).roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
  const lines = (x: number, y: number, n: number, colors: string[], step = 16, maxW = 220) => { for (let i = 0; i < n; i++) rect(x + (i % 3) * 12, y + i * step, 40 + ((i * 53) % maxW), 7, colors[i % colors.length], 3); };
  // macOS-like window chrome
  const chrome = (bg: string, bar = '#2b2d31') => { rect(0, 0, W, H, bg); rect(0, 0, W, 22, bar); ['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(14 + i * 16, 11, 5, 0, Math.PI * 2); g.fill(); }); };
  switch (job) {
    case 'frontend': // code editor + live preview
      chrome('#1e1f26');
      rect(0, 22, 56, H - 22, '#25262e');
      lines(70, 40, 15, ['#c792ea', '#82aaff', '#c3e88d', '#f78c6c', '#89ddff'], 17, 170);
      rect(300, 34, 200, 274, '#ffffff', 6); rect(310, 46, 180, 30, '#7fd0c0', 4); rect(310, 86, 85, 90, '#ffe2a8', 4); rect(405, 86, 85, 90, '#ffc4d6', 4); rect(310, 186, 180, 14, '#e6e6e6', 4); rect(310, 208, 120, 14, '#e6e6e6', 4); rect(310, 240, 70, 26, '#2f6f57', 13);
      break;
    case 'backend': // terminal logs + latency graph
      chrome('#0f1411');
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 5 === 3 ? '#ffd166' : '#5ee38f'; g.font = '13px monospace'; g.fillText(i % 5 === 3 ? `WARN slow query ${120 + i * 7}ms` : `200 GET /api/v1/island ${8 + (i * 13) % 40}ms`, 12, 44 + i * 18); }
      rect(330, 40, 170, 120, '#18211c', 6); g.strokeStyle = '#5ee38f'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(338 + i * 10, 140 - (Math.sin(i * 0.9) * 0.5 + 0.5) * 70 - (i > 12 ? 20 : 0)); g.stroke();
      break;
    case 'designer': // design tool: layers, canvas frames, colour palette
      chrome('#e9e9ee', '#d6d6dc');
      rect(0, 22, 90, H - 22, '#f6f6f8'); lines(10, 36, 10, ['#b9b9c4'], 18, 50);
      rect(110, 40, 150, 250, '#ffffff', 8); rect(120, 52, 130, 70, '#ffb4a2', 6); rect(120, 130, 130, 10, '#d9d9e0', 4); rect(120, 148, 90, 10, '#d9d9e0', 4); rect(120, 250, 60, 24, '#6c63ff', 12);
      rect(280, 40, 150, 250, '#ffffff', 8); g.fillStyle = '#7fd0c0'; g.beginPath(); g.arc(355, 120, 46, 0, Math.PI * 2); g.fill(); rect(300, 190, 110, 10, '#d9d9e0', 4);
      ['#ff8fb1', '#ffd166', '#7fd0c0', '#6c63ff', '#2b2d31'].forEach((col, i) => rect(446, 50 + i * 34, 52, 26, col, 6));
      break;
    case 'pm': // kanban board
      chrome('#f4f1ea');
      ['할 일', '진행 중', '완료'].forEach((t, k) => {
        rect(14 + k * 166, 34, 156, 276, '#e8e3d6', 8); g.fillStyle = '#5a5246'; g.font = 'bold 14px sans-serif'; g.fillText(t, 24 + k * 166, 54);
        for (let i = 0; i < 4 - k; i++) rect(22 + k * 166, 66 + i * 56, 140, 46, ['#fff6c8', '#d8f0ff', '#ffe0e9', '#dff5e1'][(i + k) % 4], 6);
      });
      break;
    case 'data': // dashboard: KPIs, bars, line chart
      chrome('#f7f9fc');
      [['+12%', '#2f6f57'], ['8.4k', '#6c63ff'], ['91%', '#e07a5f']].forEach(([v, col], i) => { rect(14 + i * 164, 34, 154, 56, '#ffffff', 8); g.fillStyle = col; g.font = 'bold 24px sans-serif'; g.fillText(v, 28 + i * 164, 72); });
      rect(14, 102, 236, 206, '#ffffff', 8); for (let i = 0; i < 8; i++) { const h = 40 + ((i * 37) % 120); rect(30 + i * 27, 290 - h, 18, h, i === 5 ? '#e07a5f' : '#7fb3e0', 3); }
      rect(262, 102, 236, 206, '#ffffff', 8); g.strokeStyle = '#6c63ff'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(276 + i * 21, 280 - (i * i) * 1.6 - Math.sin(i) * 12); g.stroke();
      break;
    case 'ai': // chat with an assistant + eval chart
      chrome('#fbfaf7');
      rect(0, 22, 120, H - 22, '#f0ede6'); lines(12, 40, 8, ['#cfc8ba'], 22, 60);
      rect(300, 40, 190, 40, '#2f6f57', 12); rect(140, 92, 260, 70, '#efeae0', 12); rect(300, 174, 170, 34, '#2f6f57', 12); rect(140, 220, 290, 60, '#efeae0', 12);
      rect(140, 290, 340, 22, '#ffffff', 11);
      break;
    default: { // idle wallpaper: sunset over the sea
      const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#ffb38a'); grd.addColorStop(0.55, '#ff8fb1'); grd.addColorStop(0.56, '#5ec8c8'); grd.addColorStop(1, '#2f8fa0');
      g.fillStyle = grd; g.fillRect(0, 0, W, H); g.fillStyle = '#ffe7a8'; g.beginPath(); g.arc(W / 2, H * 0.55, 48, Math.PI, 0); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Black insulated tumbler with a handle and straw (40oz style). */
function Tumbler() {
  return <group>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.035, 0.028, 0.12, 16]} /><meshStandardMaterial color="#1f1f22" roughness={0.6} /></mesh>
    <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.048, 0.035, 0.1, 16]} /><meshStandardMaterial color="#1f1f22" roughness={0.6} /></mesh>
    <mesh position={[0, 0.215, 0]}><cylinderGeometry args={[0.05, 0.05, 0.022, 16]} /><meshStandardMaterial color="#2c2c30" roughness={0.4} /></mesh>
    <mesh position={[0.012, 0.27, 0]} rotation={[0, 0, -0.12]}><cylinderGeometry args={[0.006, 0.006, 0.12, 8]} /><meshStandardMaterial color="#2c2c30" /></mesh>
    <mesh position={[0.06, 0.13, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.045, 0.01, 6, 14, Math.PI]} /><meshStandardMaterial color="#1f1f22" /></mesh>
  </group>;
}

function NomadDesk({ active, job }: { active: boolean; job?: string }) {
  const screen = useMemo(() => drawScreen(active ? job ?? null : null), [active, job]);
  return <group>
    {/* Light oak desk with a rounded top, a drawer and splayed legs, on a jute rug */}
    <mesh position={[0, 0.012, -0.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 0.9, 1]}><circleGeometry args={[0.85, 32]} /><meshStandardMaterial color="#e3c99a" roughness={1} /></mesh>
    <RoundedBox args={[1.16, 0.06, 0.62]} radius={0.025} smoothness={3} position={[0, 0.66, 0]} castShadow><meshStandardMaterial color="#e2c08e" roughness={0.7} /></RoundedBox>
    <RoundedBox args={[0.46, 0.09, 0.46]} radius={0.02} smoothness={2} position={[-0.25, 0.58, 0.02]}><meshStandardMaterial color="#f4ece0" /></RoundedBox>
    <mesh position={[-0.25, 0.58, -0.215]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 0.12, 6]} /><meshStandardMaterial color="#c9a46a" metalness={0.6} /></mesh>
    {[[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.32, z]} rotation={[z > 0 ? 0.06 : -0.06, 0, x > 0 ? -0.06 : 0.06]}><cylinderGeometry args={[0.03, 0.02, 0.64, 10]} /><meshStandardMaterial color="#b88a58" /></mesh>)}
    {/* Notebook + pen, and a little potted monstera */}
    <group position={[-0.32, 0.695, -0.1]} rotation={[0, 0.25, 0]}>
      <mesh><boxGeometry args={[0.18, 0.012, 0.24]} /><meshStandardMaterial color="#a9dccb" /></mesh>
      <mesh position={[0, 0.007, 0]}><boxGeometry args={[0.16, 0.003, 0.22]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      <mesh position={[0.06, 0.012, 0]} rotation={[0, 0.3, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 0.14, 6]} /><meshStandardMaterial color="#ff8a9a" /></mesh>
    </group>
    <group position={[0.45, 0.69, 0.18]}>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.065, 0.05, 0.12, 14]} /><meshStandardMaterial color="#fbf1df" /></mesh>
      {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.26) * 0.06, 0.19 + (i % 2) * 0.04, Math.sin(i * 1.26) * 0.06]} rotation={[Math.sin(i * 1.26) * 0.6, i * 1.26, -Math.cos(i * 1.26) * 0.6]} scale={[1, 0.25, 0.75]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#5fae7a" /></mesh>)}
    </group>
    {/* Silver laptop: base with keyboard and trackpad, screen facing the chair (-z), white round logo on the lid */}
    <mesh position={[0, 0.695, -0.05]}><boxGeometry args={[0.42, 0.014, 0.28]} /><meshStandardMaterial color="#d7dade" metalness={0.75} roughness={0.25} /></mesh>
    <mesh position={[0, 0.703, -0.07]}><boxGeometry args={[0.36, 0.003, 0.13]} /><meshStandardMaterial color="#2b2d31" /></mesh>
    <mesh position={[0, 0.703, -0.15]}><boxGeometry args={[0.13, 0.002, 0.07]} /><meshStandardMaterial color="#c9ccd1" metalness={0.6} roughness={0.3} /></mesh>
    <group position={[0, 0.702, 0.09]} rotation={[-0.25, 0, 0]}>
      <mesh position={[0, 0.14, 0]}><boxGeometry args={[0.42, 0.28, 0.01]} /><meshStandardMaterial color="#d7dade" metalness={0.75} roughness={0.25} /></mesh>
      <mesh position={[0, 0.14, -0.0055]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.4, 0.26]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh position={[0, 0.142, -0.006]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.38, 0.238]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
      <mesh position={[0, 0.15, 0.0056]}><circleGeometry args={[0.026, 24]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={active ? 0.6 : 0.15} /></mesh>
    </group>
    {/* Black insulated tumbler */}
    <group position={[0.36, 0.685, -0.12]}><Tumbler /></group>
    {/* Rattan lounge chair with a sage cushion */}
    <group position={[0, 0, -0.55]}>
      <RoundedBox args={[0.5, 0.06, 0.46]} radius={0.025} smoothness={2} position={[0, 0.41, 0]}><meshStandardMaterial color="#d6b27c" roughness={0.9} /></RoundedBox>
      <RoundedBox args={[0.44, 0.07, 0.4]} radius={0.03} smoothness={3} position={[0, 0.465, 0.01]}><meshStandardMaterial color="#b8d4b0" roughness={1} /></RoundedBox>
      <mesh position={[0, 0.66, -0.2]} rotation={[-0.12, 0, 0]}><cylinderGeometry args={[0.27, 0.27, 0.42, 24, 1, true, Math.PI / 2 + 0.6, Math.PI * 2 - 1.2]} /><meshStandardMaterial color="#d6b27c" roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.2, z]}><cylinderGeometry args={[0.022, 0.018, 0.4, 8]} /><meshStandardMaterial color="#b88a58" /></mesh>)}
    </group>
    {/* Desk lamp: weighted base, bent arm, warm shade */}
    <group position={[-0.4, 0.69, 0.1]}>
      <mesh><cylinderGeometry args={[0.06, 0.07, 0.02, 14]} /><meshStandardMaterial color="#2f3a3a" /></mesh>
      <mesh position={[0.03, 0.12, 0]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.01, 0.01, 0.25, 6]} /><meshStandardMaterial color="#2f3a3a" /></mesh>
      <mesh position={[0.0, 0.26, -0.06]} rotation={[0.9, 0, 0]}><cylinderGeometry args={[0.008, 0.008, 0.16, 6]} /><meshStandardMaterial color="#2f3a3a" /></mesh>
      <mesh position={[0.0, 0.29, -0.14]} rotation={[-0.5, 0, 0]}><coneGeometry args={[0.06, 0.08, 14, 1, true]} /><meshStandardMaterial color="#f2c14e" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.0, 0.27, -0.15]}><sphereGeometry args={[0.022, 10, 8]} /><meshStandardMaterial color="#fff3c4" emissive="#ffd27a" emissiveIntensity={1.6} /></mesh>
      <DecorLight position={[0, 0.2, -0.15]} color="#ffd27a" intensity={1.2} distance={2.2} />
    </group>
    {/* String of bulbs hanging from the parasol rim */}
    {Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return <mesh key={i} position={[0.3 + Math.cos(a) * 0.95, 1.92 + Math.sin(i * 1.7) * 0.03, -0.2 + Math.sin(a) * 0.95]}><sphereGeometry args={[0.035, 8, 6]} /><meshStandardMaterial color="#fff6d8" emissive="#ffcf70" emissiveIntensity={1.3} /></mesh>; })}
    <DecorLight position={[0.3, 1.7, -0.2]} color="#ffcf70" intensity={0.9} distance={3.5} />
    {/* Parasol */}
    <mesh position={[0.65, 1.1, 0]}><cylinderGeometry args={[0.025, 0.025, 2.2, 8]} /><meshStandardMaterial color="#f4ead2" /></mesh>
    <mesh position={[0.3, 2.15, -0.2]} rotation={[0, 0, 0.15]}><coneGeometry args={[1.05, 0.35, 16, 1, true]} /><meshStandardMaterial color="#fff6e6" side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: 16 }, (_, i) => <mesh key={`fr${i}`} position={[0.3 + Math.cos(i / 16 * Math.PI * 2) * 1.0, 1.93, -0.2 + Math.sin(i / 16 * Math.PI * 2) * 1.0]} rotation={[0, -i / 16 * Math.PI * 2, 0]}><boxGeometry args={[0.02, 0.1, 0.36]} /><meshStandardMaterial color={i % 2 ? '#7fd0c0' : '#fff6e6'} /></mesh>)}
  </group>;
}

/** Small wooden rack with striped swim rings; one ring disappears while the avatar uses it. */
function SwimRingStand({ active }: { active: boolean }) {
  const rings = [{ c: '#ff8fb1', x: -0.3 }, { c: '#ffd23f', x: 0.3 }];
  return <group>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.8, 0.85, 0.06, 20]} /><meshStandardMaterial color="#c9a879" /></mesh>
    {[-0.62, 0.62].map(x => <mesh key={x} position={[x, 0.5, 0]}><boxGeometry args={[0.07, 1, 0.07]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <mesh position={[0, 0.95, 0]}><boxGeometry args={[1.35, 0.06, 0.07]} /><meshStandardMaterial color="#8a6544" /></mesh>
    {rings.filter((_, i) => !(active && i === 0)).map(r => <group key={r.x} position={[r.x, 0.62, 0.06]}>
      <SwimTube radius={0.25} tube={0.1} color={r.c} />
    </group>)}
  </group>;
}

/** Fruit tree: a curved trunk under a rounded crown; ripe fruit hangs on the outside of the leaves. */
function FruitTree({ crop, plantedAt }: { crop: string | null; plantedAt?: number }) {
  const growth = plantedAt ? Math.min(1, (Date.now() - plantedAt) / FRUIT_GROW_TIME) : 0;
  const color = FRUIT_TREES.find(f => f.id === crop)?.color ?? '#ffe14d';
  const scale = crop ? 0.6 + growth * 0.4 : 0.55;
  const leafLight = crop === 'cherry' ? '#8fd468' : crop === 'lime' ? '#6cc35e' : '#7fcf5a';
  // Crown ellipsoid (centre and radii) — fruit sits slightly outside this surface.
  const cy = 1.55, rx = 0.82, ry = 0.62;
  const spots = Array.from({ length: 9 }, (_, i) => {
    const a = i * 2.39 + 0.3;
    const e = [-0.45, -0.1, 0.25, 0.55][i % 4];
    return [Math.cos(e) * Math.cos(a) * rx * 1.06, cy + Math.sin(e) * ry * 1.06, Math.cos(e) * Math.sin(a) * rx * 1.06] as [number, number, number];
  });
  return <group>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.45, 0.5, 0.12, 16]} /><meshStandardMaterial color="#805735" /></mesh>
    <group scale={scale}>
      {/* Straight tapered trunk under one smooth dome canopy (clay-toy style) */}
      <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.09, 0.13, 1.2, 14]} /><meshStandardMaterial color="#b97a45" roughness={0.85} /></mesh>
      <mesh position={[0, cy, 0]} scale={[rx, ry, rx]} castShadow><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={leafLight} roughness={0.7} /></mesh>
      {crop && growth >= 1 && spots.map((p, i) => <group key={i} position={p}><ToyFruit kind={crop} color={color} /></group>)}
      {crop && growth < 1 && spots.slice(0, 9).map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color={crop === 'cherry' ? '#ffd6e8' : '#fffaf0'} /></mesh>)}
    </group>
  </group>;
}

/** Hurricane glass outline (radius, height), and the liquid inside it. */
const GLASS_PROFILE: Array<[number, number]> = [[0.012, 0.045], [0.03, 0.05], [0.058, 0.07], [0.068, 0.105], [0.056, 0.155], [0.06, 0.2], [0.078, 0.25]];
const LIQ_BOTTOM = 0.054, LIQ_TOP = 0.218;
const glassR = (y: number) => { for (let i = 1; i < GLASS_PROFILE.length; i++) { const [r1, y1] = GLASS_PROFILE[i - 1], [r2, y2] = GLASS_PROFILE[i]; if (y <= y2) return r1 + (r2 - r1) * ((y - y1) / (y2 - y1)); } return GLASS_PROFILE[GLASS_PROFILE.length - 1][0]; };

/**
 * A pretty cocktail: hurricane glass with a smooth colour gradient (top = gradient[0]), ice, a fruit wheel on the rim,
 * a cherry, a paper umbrella and a striped bendy straw. liquidRef scales the liquid from the bottom (sipping).
 */
export function GradientGlass({ gradient, position, liquidRef, noStraw = false }: { gradient: string[]; position: [number, number, number]; liquidRef?: React.Ref<THREE.Group>; noStraw?: boolean }) {
  const key = gradient.join(',');
  const { glass, liquid } = useMemo(() => {
    const glass = new THREE.LatheGeometry(GLASS_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 36);
    // Liquid: closed lathe hugging the inside of the bowl, coloured by height. Built from y=0 so it scales from the bottom.
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
    for (let k = 0; k <= 14; k++) { const y = LIQ_BOTTOM + (LIQ_TOP - LIQ_BOTTOM) * k / 14; pts.push(new THREE.Vector2(glassR(y) * 0.9, y - LIQ_BOTTOM)); }
    pts.push(new THREE.Vector2(0, LIQ_TOP - LIQ_BOTTOM));
    const liquid = new THREE.LatheGeometry(pts, 36);
    const cols = gradient.map(c => new THREE.Color(c));
    const pos = liquid.attributes.position, arr = new Float32Array(pos.count * 3), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = 1 - pos.getY(i) / (LIQ_TOP - LIQ_BOTTOM); // 0 at the top → gradient[0]
      const f = Math.min(0.999, Math.max(0, t)) * (cols.length - 1), j = Math.floor(f);
      tmp.copy(cols[j]).lerp(cols[Math.min(cols.length - 1, j + 1)], f - j);
      arr[i * 3] = tmp.r; arr[i * 3 + 1] = tmp.g; arr[i * 3 + 2] = tmp.b;
    }
    liquid.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return { glass, liquid };
  }, [key]);
  // Garnish follows the drink: a lime wheel for green drinks, otherwise orange; the umbrella takes the top colour.
  const last = new THREE.Color(gradient[gradient.length - 1]), hsl = { h: 0, s: 0, l: 0 }; last.getHSL(hsl);
  const green = hsl.h > 0.17 && hsl.h < 0.45;
  const fruit = green ? ['#8fd14f', '#e6f7b0'] : ['#ffa23a', '#ffe0a0'];
  const umbrella = new THREE.Color(gradient[0]).lerp(new THREE.Color('#ff7eb6'), 0.5).getStyle();
  return <group position={position}>
    {/* Foot and stem */}
    <mesh position={[0, 0.005, 0]}><cylinderGeometry args={[0.052, 0.056, 0.01, 28]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.45} roughness={0.05} /></mesh>
    <mesh position={[0, 0.028, 0]}><cylinderGeometry args={[0.01, 0.014, 0.04, 12]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.45} roughness={0.05} /></mesh>
    {/* Liquid */}
    <group position={[0, LIQ_BOTTOM, 0]} ref={liquidRef}>
      <mesh geometry={liquid}><meshStandardMaterial vertexColors roughness={0.25} transparent opacity={0.93} /></mesh>
      {/* Ice cubes floating at the top */}
      {[[0.02, 0.4], [-0.022, 1.9], [0.004, 3.6]].map(([x, r], i) => <mesh key={i} position={[x, LIQ_TOP - LIQ_BOTTOM - 0.008, (i - 1) * 0.02]} rotation={[0.3, r, 0.2]}><boxGeometry args={[0.03, 0.026, 0.03]} /><meshStandardMaterial color="#f4fdff" transparent opacity={0.55} roughness={0.05} /></mesh>)}
    </group>
    {/* Glass */}
    <mesh geometry={glass}><meshStandardMaterial color="#ffffff" transparent opacity={0.2} roughness={0.04} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.078, 0.003, 6, 36]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.6} /></mesh>
    {/* Fruit wheel on the rim */}
    <group position={[0.074, 0.248, 0.01]} rotation={[0, 0.3, 0]}>
      <mesh rotation={[0, Math.PI / 2, 0]}><cylinderGeometry args={[0.034, 0.034, 0.008, 20]} /><meshStandardMaterial color={fruit[0]} /></mesh>
      <mesh position={[0.0045, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.029, 0.029, 0.002, 20]} /><meshStandardMaterial color={fruit[1]} /></mesh>
      {Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[0.0058, 0, 0]} rotation={[i * Math.PI / 4, 0, 0]}><boxGeometry args={[0.001, 0.052, 0.002]} /><meshStandardMaterial color={fruit[0]} /></mesh>)}
    </group>
    {/* Cherry */}
    <mesh position={[-0.02, 0.232, 0.025]}><sphereGeometry args={[0.014, 14, 10]} /><meshStandardMaterial color="#d81b3c" roughness={0.2} /></mesh>
    <mesh position={[-0.017, 0.255, 0.026]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.0015, 0.0015, 0.035, 5]} /><meshStandardMaterial color="#4f7a2a" /></mesh>
    {/* Paper umbrella */}
    <group position={[-0.035, 0.22, -0.02]} rotation={[0.25, 0, 0.35]}>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.0018, 0.0018, 0.13, 5]} /><meshStandardMaterial color="#f5e6c8" /></mesh>
      <mesh position={[0, 0.12, 0]}><coneGeometry args={[0.05, 0.022, 10, 1, true]} /><meshStandardMaterial color={umbrella} side={THREE.DoubleSide} /></mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, 0.119, 0]} rotation={[0, i * Math.PI / 5, 0]}><boxGeometry args={[0.1, 0.0008, 0.002]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    </group>
    {/* Striped bendy straw */}
    {!noStraw && <group position={[0.03, 0.16, -0.02]} rotation={[0, 0, -0.18]}>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, i * 0.024, 0]}><cylinderGeometry args={[0.005, 0.005, 0.024, 8]} /><meshStandardMaterial color={i % 2 ? '#ffffff' : '#ff6f91'} /></mesh>)}
      <group position={[0, 0.144, 0]} rotation={[0, 0, -0.9]}><mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.005, 0.005, 0.04, 8]} /><meshStandardMaterial color="#ff6f91" /></mesh></group>
    </group>}
  </group>;
}

/** Beach bar: counter facing +z (guests), bartender works on the -z side, shelf of colourful bottles. */
function CocktailBar({ drink, mixing }: { drink?: string; mixing: boolean }) {
  const recipe = COCKTAILS.find(c => c.id === drink);
  const bottles = ['#ffb347', '#7fd0c0', '#ff8fb1', '#c8102e', '#6fe0f0', '#ffe14d'];
  return <group>
    {/* Counter: rattan-cane front, a mint tile band and a rounded white top */}
    <RoundedBox args={[1.8, 0.6, 0.55]} radius={0.05} smoothness={3} position={[0, 0.3, 0]} castShadow><meshStandardMaterial color="#e6c595" roughness={0.9} /></RoundedBox>
    {Array.from({ length: 17 }, (_, i) => <mesh key={`c${i}`} position={[-0.8 + i * 0.1, 0.3, 0.28]}><cylinderGeometry args={[0.022, 0.022, 0.5, 6]} /><meshStandardMaterial color={i % 2 ? '#d8b27d' : '#c99f68'} roughness={0.9} /></mesh>)}
    {Array.from({ length: 12 }, (_, i) => <mesh key={`t${i}`} position={[-0.825 + i * 0.15, 0.565, 0.282]}><boxGeometry args={[0.14, 0.07, 0.012]} /><meshStandardMaterial color={i % 2 ? '#a9e0d2' : '#fff6e6'} roughness={0.4} /></mesh>)}
    <RoundedBox args={[1.98, 0.07, 0.72]} radius={0.03} smoothness={3} position={[0, 0.635, 0]}><meshStandardMaterial color="#fffaf2" roughness={0.4} /></RoundedBox>
    {/* Back bar: two pastel shelves of bottles and a pineapple sign */}
    <RoundedBox args={[1.9, 1.5, 0.08]} radius={0.04} smoothness={3} position={[0, 0.9, -1.18]}><meshStandardMaterial color="#ffe3d6" /></RoundedBox>
    {[0.78, 1.18].map((y, r) => <group key={y}>
      <mesh position={[0, y, -1.05]}><boxGeometry args={[1.8, 0.04, 0.22]} /><meshStandardMaterial color="#c99f68" /></mesh>
      {bottles.map((c, i) => <group key={i} position={[-0.68 + i * 0.27 + r * 0.1, y + 0.13, -1.05]}>
        <mesh><cylinderGeometry args={[0.05, 0.055, 0.22, 12]} /><meshStandardMaterial color={r ? bottles[(i + 3) % 6] : c} transparent opacity={0.85} roughness={0.15} /></mesh>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.018, 0.025, 0.08, 8]} /><meshStandardMaterial color={r ? bottles[(i + 3) % 6] : c} /></mesh>
        <mesh position={[0, 0.02, 0.051]}><planeGeometry args={[0.06, 0.07]} /><meshStandardMaterial color="#fffaf0" /></mesh>
      </group>)}
    </group>)}
    <group position={[0, 1.52, -1.13]}>
      <mesh scale={[1, 1.25, 0.4]}><sphereGeometry args={[0.1, 14, 10]} /><meshStandardMaterial color="#ffd45a" emissive="#ffb347" emissiveIntensity={0.35} /></mesh>
      {[-0.05, 0, 0.05].map((x, i) => <mesh key={x} position={[x, 0.15, 0]} rotation={[0, 0, -x * 6]}><coneGeometry args={[0.025, 0.12, 4]} /><meshStandardMaterial color="#6cc35e" /></mesh>)}
      <Text position={[0.42, 0, 0.03]} fontSize={0.12} color="#ff7f6b" anchorX="center" anchorY="middle">ALOHA</Text>
      <Text position={[-0.42, 0, 0.03]} fontSize={0.12} color="#3fa797" anchorX="center" anchorY="middle">BAR</Text>
    </group>
    {/* Posts wrapped in rope, and a layered palm-leaf thatch with a fringe */}
    {[-0.85, 0.85].map(x => <group key={`p${x}`}>
      <mesh position={[x, 1.0, 0.25]}><cylinderGeometry args={[0.045, 0.05, 2.0, 10]} /><meshStandardMaterial color="#a87c4f" /></mesh>
      {[0.3, 0.42, 0.54].map(y => <mesh key={y} position={[x, y, 0.25]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.052, 0.012, 6, 14]} /><meshStandardMaterial color="#e8d4a8" /></mesh>)}
    </group>)}
    <mesh position={[0, 2.05, -0.4]} rotation={[0.25, 0, 0]}><boxGeometry args={[2.2, 0.12, 1.9]} /><meshStandardMaterial color="#dcbf7a" roughness={1} /></mesh>
    <mesh position={[0, 2.16, -0.45]} rotation={[0.25, 0, 0]}><boxGeometry args={[1.9, 0.1, 1.6]} /><meshStandardMaterial color="#e8cf8c" roughness={1} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={`f${i}`} position={[-1.04 + i * 0.16, 1.86, 0.5]} rotation={[0.25, 0, (i % 2 ? 0.08 : -0.08)]}><boxGeometry args={[0.15, 0.24, 0.02]} /><meshStandardMaterial color={i % 2 ? '#cfa95c' : '#d9b56a'} roughness={1} /></mesh>)}
    {/* Hibiscus and a fruit bowl on the counter */}
    <group position={[-0.65, 0.68, 0.15]}>
      <mesh scale={[1, 0.45, 1]}><sphereGeometry args={[0.12, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#fffaf2" side={THREE.DoubleSide} /></mesh>
      {[['#ffb347', 0.04, 0.0], ['#ffe14d', -0.04, 0.03], ['#8fd14f', 0.0, -0.04]].map(([c, x, z], i) => <mesh key={i} position={[x as number, 0.03, z as number]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color={c as string} /></mesh>)}
    </group>
    {/* Sunset lighting: festoon bulbs along the canopy edge, a glow strip under the counter */}
    <mesh position={[0, 1.88, 0.62]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 2.1, 4]} /><meshStandardMaterial color="#3b2a1d" /></mesh>
    {Array.from({ length: 9 }, (_, i) => { const x = -1 + i * 0.25; const sag = Math.sin((i / 8) * Math.PI) * 0.12; return <group key={`b${i}`} position={[x, 1.84 - sag, 0.62]}>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.012, 0.012, 0.03, 6]} /><meshStandardMaterial color="#3b2a1d" /></mesh>
      <mesh><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color={['#ffd27a', '#ff9f6b', '#ffe9a8'][i % 3]} emissive={['#ffb347', '#ff7a45', '#ffd27a'][i % 3]} emissiveIntensity={1.5} /></mesh>
    </group>; })}
    <mesh position={[0, 0.58, 0.285]}><boxGeometry args={[1.75, 0.025, 0.01]} /><meshStandardMaterial color="#ffd9a0" emissive="#ff9f4a" emissiveIntensity={1.2} /></mesh>
    <DecorLight position={[0, 1.6, 0.4]} color="#ffb867" intensity={1.4} distance={4} />
    <DecorLight position={[0, 0.4, 0.6]} color="#ff9f4a" intensity={0.6} distance={1.8} />
    {/* Display: the last cocktail made, or limes and a shaker */}
    {recipe?.gradient && !mixing && <GradientGlass gradient={recipe.gradient} position={[0.35, 0.66, 0.12]} />}
    {!recipe && <group position={[0.4, 0.7, 0.1]}>{[0, 1, 2].map(i => <mesh key={i} position={[i * 0.09, 0, (i % 2) * 0.06]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color={['#8fd14f', '#ffe14d', '#ff9a2e'][i]} /></mesh>)}</group>}
    {/* Bar stools on the guest side */}
    {[-0.5, 0.5].map(x => <group key={`s${x}`} position={[x, 0, 0.75]}>
      <mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.03, 0.05, 0.46, 8]} /><meshStandardMaterial color="#a87c4f" /></mesh>
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.12, 0.012, 6, 18]} /><meshStandardMaterial color="#a87c4f" /></mesh>
      <mesh position={[0, 0.46, 0]}><cylinderGeometry args={[0.19, 0.17, 0.06, 18]} /><meshStandardMaterial color="#d8b27d" roughness={0.9} /></mesh>
      <mesh position={[0, 0.5, 0]} scale={[1, 0.35, 1]}><sphereGeometry args={[0.17, 16, 8]} /><meshStandardMaterial color="#a9e0d2" roughness={1} /></mesh>
    </group>)}
  </group>;
}

/** Wooden signpost with a ring buoy, mask and fins hanging on it. */
function SnorkelSpot({ active }: { active: boolean }) {
  return <group>
    <mesh position={[0, 0.03, 0]} receiveShadow><cylinderGeometry args={[0.75, 0.8, 0.06, 20]} /><meshStandardMaterial color="#c9a879" /></mesh>
    {[-0.32, 0.32].map(x => <mesh key={x} position={[x, 0.65, 0]} castShadow><boxGeometry args={[0.08, 1.25, 0.08]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <mesh position={[0, 1.18, 0]} castShadow><boxGeometry args={[0.95, 0.32, 0.06]} /><meshStandardMaterial color="#f4ead2" /></mesh>
    <mesh position={[0, 1.18, 0.035]}><boxGeometry args={[0.8, 0.06, 0.01]} /><meshStandardMaterial color="#4fa3b8" /></mesh>
    {/* Ring buoy */}
    <mesh position={[0, 0.72, 0.07]}><torusGeometry args={[0.2, 0.06, 10, 24]} /><meshStandardMaterial color="#f06b4f" /></mesh>
    {[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * Math.PI / 2 + Math.PI / 4) * 0.2, 0.72 + Math.sin(i * Math.PI / 2 + Math.PI / 4) * 0.2, 0.07]} rotation={[0, 0, i * Math.PI / 2 + Math.PI / 4]}><torusGeometry args={[0.062, 0.025, 6, 10, Math.PI]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
    {/* Mask + snorkel, hidden while the avatar is wearing them */}
    {!active && <group position={[0.42, 0.95, 0.07]}>
      <mesh><boxGeometry args={[0.2, 0.1, 0.06]} /><meshStandardMaterial color="#9fe3f0" transparent opacity={0.75} /></mesh>
      <mesh position={[0.12, 0.08, 0]}><cylinderGeometry args={[0.018, 0.018, 0.32, 8]} /><meshStandardMaterial color="#ffcf4a" /></mesh>
    </group>}
    {/* Fins leaning on the post */}
    {!active && [-0.12, 0.08].map((x, i) => <mesh key={x} position={[-0.5 + x, 0.2, 0.12]} rotation={[0.2, 0, 0.15 - i * 0.3]}><boxGeometry args={[0.13, 0.4, 0.03]} /><meshStandardMaterial color={i ? '#3fb7a5' : '#4fa3b8'} /></mesh>)}
  </group>;
}

/** Gili-style ocean swing: two driftwood posts in the shallows with a rope swing and a plank seat. */
function OceanSwing({ active }: { active: boolean }) {
  const swing = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (swing.current) swing.current.rotation.x = Math.sin(clock.elapsedTime * (active ? 1.6 : 0.8)) * (active ? 0.22 : 0.05); });
  return <group>
    <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.1, 24]} /><meshStandardMaterial color="#e9d6aa" transparent opacity={0.6} /></mesh>
    {[-0.75, 0.75].map(x => <mesh key={x} position={[x, 1.1, 0]} rotation={[0, 0, x * -0.06]} castShadow><cylinderGeometry args={[0.07, 0.09, 2.3, 7]} /><meshStandardMaterial color="#b89a76" roughness={1} flatShading /></mesh>)}
    <mesh position={[0, 2.22, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.065, 0.065, 1.75, 7]} /><meshStandardMaterial color="#a88a66" roughness={1} flatShading /></mesh>
    <group ref={swing} position={[0, 2.18, 0]}>
      {[-0.28, 0.28].map(x => <mesh key={x} position={[x, -0.84, 0]}><cylinderGeometry args={[0.012, 0.012, 1.68, 5]} /><meshStandardMaterial color="#e8d9b5" /></mesh>)}
      <mesh position={[0, -1.68, 0]} castShadow><boxGeometry args={[0.7, 0.05, 0.26]} /><meshStandardMaterial color="#c99a64" /></mesh>
    </group>
    {/* Little sign: "GILI" */}
    <group position={[0.95, 0.5, 0.3]} rotation={[0, -0.4, 0]}>
      <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.025, 0.025, 0.6, 5]} /><meshStandardMaterial color="#8a6544" /></mesh>
      <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.36, 0.14, 0.03]} /><meshStandardMaterial color="#f6efe2" /></mesh>
    </group>
  </group>;
}

/** Sand-bath spot: a raked warm-sand patch with a shovel, bucket and a small parasol. While buried, a sand
 * mound covers the body (lying along local z with feet at +0.6) and only the head peeks out. */
function SandBath({ buried, digging }: { buried: boolean; digging: boolean }) {
  return <group>
    <mesh position={[0, 0.015, 0.1]} scale={[1, 1, 1.5]} receiveShadow><cylinderGeometry args={[0.75, 0.8, 0.03, 24]} /><meshStandardMaterial color="#f3dca8" roughness={1} /></mesh>
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-0.4 + i * 0.2, 0.032, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.02, 1.8]} /><meshStandardMaterial color="#e6c98d" /></mesh>)}
    {/* Pit + dug-out pile */}
    {(digging || buried) && <mesh position={[0, 0.034, 0.1]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.45, 0.85, 1]}><circleGeometry args={[0.6, 20]} /><meshStandardMaterial color="#d9b878" /></mesh>}
    <mesh position={[0.75, 0.04, -0.3]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.22, 14, 10]} /><meshStandardMaterial color="#ecd096" roughness={1} /></mesh>
    {buried && <group>
      <mesh position={[0, 0.07, 0.22]} scale={[0.3, 0.2, 0.5]}><sphereGeometry args={[1, 18, 12]} /><meshStandardMaterial color="#efd59c" roughness={1} /></mesh>
      {[0.5, 0.15, -0.12].map((z, i) => <mesh key={z} position={[0.04 * (i - 1), 0.25 - Math.abs(z - 0.2) * 0.15, z]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={['#ff9fb4', '#ffffff', '#ffd86b'][i]} /></mesh>)}
    </group>}
    {/* Shovel stuck in the pile, bucket */}
    <group position={[0.72, 0, -0.32]} rotation={[0.25, 0, -0.2]}>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.015, 0.015, 0.45, 6]} /><meshStandardMaterial color="#ff8a5a" /></mesh>
      <mesh position={[0, 0.07, 0]}><boxGeometry args={[0.12, 0.14, 0.02]} /><meshStandardMaterial color="#5ec8d8" /></mesh>
    </group>
    <group position={[-0.7, 0, -0.4]}>
      <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.1, 0.08, 0.18, 14, 1, true]} /><meshStandardMaterial color="#ffd86b" side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.17, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.1, 0.006, 5, 14, Math.PI]} /><meshStandardMaterial color="#ff8a5a" /></mesh>
    </group>
    {/* Small parasol shading the head end */}
    <group position={[-0.55, 0, -0.75]} rotation={[0.15, 0, 0.15]}>
      <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.02, 0.02, 1.4, 6]} /><meshStandardMaterial color="#f5f0e6" /></mesh>
      <mesh position={[0, 1.4, 0]}><coneGeometry args={[0.75, 0.25, 10, 1, true]} /><meshStandardMaterial color="#7fd3c4" side={THREE.DoubleSide} /></mesh>
    </group>
  </group>;
}

export function RetreatModel({ item, cooking = false, recipe }: { item: GameItem; cooking?: boolean; recipe?: string }) {
  if (item.itemId === 'bicycle') return <Bicycle />;
  if (item.itemId === 'yoga_mat') return <YogaMat />;
  if (item.itemId === 'vegetable_patch') {
    const planted = item.itemState?.plantedAt;
    const mature = planted && Date.now() - planted >= GROW_TIME;
    const crop = item.itemState?.crop;
    return <group>
      <mesh position={[0, 0.09, 0]}><boxGeometry args={[1.5, 0.18, 1.3]} /><meshStandardMaterial color="#805735" /></mesh>
      <mesh position={[0, 0.19, 0]}><boxGeometry args={[1.35, 0.05, 1.15]} /><meshStandardMaterial color="#423326" /></mesh>
      {planted && [-0.4, 0, 0.4].flatMap(x => [-0.32, 0.32].map(z => <group key={`${x}-${z}`} position={[x, 0.22, z]} scale={mature ? 1 : 0.45}>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.018, 0.025, 0.3, 6]} /><meshStandardMaterial color="#47793b" /></mesh>
        {[-1, 1].map(side => <mesh key={side} position={[side * 0.06, 0.17, 0]} scale={[1.5, 0.5, 1]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#6b9c47" /></mesh>)}
        {crop === 'asparagus' || crop === 'carrot' || crop === 'mint'
          ? <mesh position={[0, crop === 'carrot' ? 0.2 : 0.34, 0]} rotation={[crop === 'carrot' ? Math.PI : 0, 0, 0]}><coneGeometry args={[0.045, 0.18, 8]} /><meshStandardMaterial color={mature ? PATCH_CROPS.find(c => c.id === crop)?.color ?? '#71a04f' : '#9bbd63'} /></mesh>
          : <mesh position={[0.06, 0.25, 0.03]} scale={crop === 'cucumber' ? [0.6, 1.6, 0.6] : 1}><sphereGeometry args={[0.065, 10, 8]} /><meshStandardMaterial color={mature ? PATCH_CROPS.find(c => c.id === crop)?.color ?? '#df5944' : '#9bbd63'} /></mesh>}
      </group>))}
    </group>;
  }
  if (item.itemId === 'outdoor_kitchen') return <OutdoorKitchen recipe={recipe} meal={item.itemState?.meal} stationId={item.id} style={item.itemState?.kitchenStyle} />;
  if (item.itemId === 'snorkel_spot') return <SnorkelSpot active={cooking} />;
  if (item.itemId === 'reading_nook') return <ReadingNook />;
  if (item.itemId === 'blue_lagoon') return <BlueLagoon />;
  if (item.itemId === 'bungeoppang_cart') return <BungeoCart active={cooking} />;
  if (item.itemId === 'ukulele_stool') return <UkuleleStool playing={cooking} />;
  if (item.itemId === 'volunteer_hut') return <VolunteerHut />;
  if (item.itemId === 'sea_slide') return <SeaSlide />;
  if (item.itemId === 'ocean_swing') return <OceanSwing active={cooking} />;
  if (item.itemId === 'kayak_stand') return <KayakStand />;
  if (item.itemId === 'boat_pier') return <BoatPier active={cooking} />;
  if (item.itemId === 'treasure_sign') return <TreasureSign />;
  if (item.itemId === 'swim_buoys') return <SwimBuoys />;
  if (item.itemId === 'tide_pool') return <TidePool />;
  if (item.itemId === 'plankton_cove') return <PlanktonCove />;
  if (item.itemId === 'volleyball_court') return <VolleyballCourt active={cooking} />;
  if (item.itemId === 'kite_stand') return <KiteStand />;
  if (item.itemId === 'sea_easel') return <SeaEasel scene={cooking ? recipe ?? null : null} />;
  if (item.itemId === 'sand_bath') return <SandBath buried={cooking && recipe === 'bury'} digging={cooking && recipe === 'dig'} />;
  if (item.itemId === 'selfcare_bath') return <SelfCareBath course={cooking ? recipe ?? null : null} />;
  if (item.itemId === 'outdoor_cinema') return <OutdoorCinema film={cooking ? recipe ?? null : null} />;
  if (item.itemId === 'craft_table') return <CraftTable active={cooking} kind={CRAFT_GOODS.find(g => g.id === recipe)?.tag} />;
  if (item.itemId === 'star_blanket') return <StarBlanket />;
  if (item.itemId === 'fishing_spot') return <FishingDeck active={cooking} />;
  if (item.itemId === 'singing_bowl') return <SingingBowl ringing={cooking} />;
  if (item.itemId === 'grape_vine') return <GrapeVine plantedAt={item.itemState?.plantedAt ?? undefined} />;
  if (item.itemId === 'rice_paddy') return <RicePaddy plantedAt={item.itemState?.plantedAt ?? undefined} />;
  if (item.itemId === 'wine_barrel') return <WineBarrel startedAt={item.itemState?.wineAt ?? undefined} />;
  if (item.itemId === 'fruit_tree') return <FruitTree crop={item.itemState?.plantedAt ? item.itemState.crop : null} plantedAt={item.itemState?.plantedAt} />;
  if (item.itemId === 'soda_cooler') return <SodaCooler active={cooking} />;
  if (item.itemId === 'cocktail_bar') return <CocktailBar drink={item.itemState?.drink} mixing={cooking} />;
  if (item.itemId === 'swim_ring_stand') return <SwimRingStand active={cooking} />;
  if (item.itemId === 'nomad_desk') return <NomadDesk active={cooking} job={recipe?.split('_')[0]} />;
  if (item.itemId === 'nordic_sauna') return <group>
    <mesh position={[0, 0.12, 0]}><boxGeometry args={[2.5, 0.24, 2.3]} /><meshStandardMaterial color="#ad835b" /></mesh>
    {[-1.2, 1.2].map(x => <mesh key={x} position={[x, 1.15, 0]}><boxGeometry args={[0.12, 2.1, 2.3]} /><meshStandardMaterial color="#b68e62" /></mesh>)}
    <mesh position={[0, 1.15, -1.08]}><boxGeometry args={[2.5, 2.1, 0.12]} /><meshStandardMaterial color="#bc976c" /></mesh>
    <mesh position={[0, 2.24, 0]}><boxGeometry args={[2.7, 0.18, 2.5]} /><meshStandardMaterial color="#595f50" /></mesh>
    <mesh position={[0, 0.38, -0.65]}><boxGeometry args={[2, 0.36, 0.6]} /><meshStandardMaterial color="#d1a775" /></mesh>
    <mesh position={[-0.8, 0.6, 0.45]}><cylinderGeometry args={[0.22, 0.18, 0.7, 12]} /><meshStandardMaterial color="#474e48" /></mesh>
    {[0,1,2].map(i => <mesh key={i} position={[-0.8 + i * 0.09, 0.98, 0.45]}><sphereGeometry args={[0.09, 8, 6]} /><meshStandardMaterial color="#64645b" /></mesh>)}
    <pointLight position={[0, 1.7, -0.6]} color="#ffce87" intensity={2} distance={4} />
    <Steam y={1} />
    {/* Löyly: thick bursts of steam rising off the stones while someone pours water */}
    {cooking && <group position={[-0.8, 0, 0.45]}><Steam y={1.0} /><group rotation={[0, 1.3, 0]}><Steam y={1.05} /></group><group rotation={[0, 2.6, 0]}><Steam y={0.95} /></group></group>}
    {/* Water bucket */}
    <group position={[-0.35, 0.56, -0.4]}><mesh><cylinderGeometry args={[0.13, 0.11, 0.2, 14]} /><meshStandardMaterial color="#b98a55" /></mesh><mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.115, 14]} /><meshStandardMaterial color="#9fd8e6" /></mesh></group>
    {/* Cabin details: plank seams, a glowing back window, a chimney and a framed doorway */}
    {[0.45, 0.85, 1.25, 1.65, 2.0].map(y => <mesh key={y} position={[0, y, -1.015]}><boxGeometry args={[2.5, 0.012, 0.005]} /><meshStandardMaterial color="#a47e56" /></mesh>)}
    <mesh position={[0.6, 1.45, -1.01]}><boxGeometry args={[0.5, 0.35, 0.02]} /><meshStandardMaterial color="#ffe2a8" emissive="#ffb35c" emissiveIntensity={0.7} /></mesh>
    <mesh position={[-0.75, 2.6, -0.5]}><cylinderGeometry args={[0.09, 0.1, 0.6, 10]} /><meshStandardMaterial color="#3f4a50" /></mesh>
    {[-1.15, -0.45].map(x => <mesh key={x} position={[x, 1.1, 1.13]}><boxGeometry args={[0.1, 2.0, 0.08]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <mesh position={[-0.8, 2.06, 1.13]}><boxGeometry args={[0.8, 0.1, 0.08]} /><meshStandardMaterial color="#8a6544" /></mesh>
    <mesh position={[0.45, 1.25, 1.13]}><boxGeometry args={[1.4, 1.7, 0.05]} /><meshStandardMaterial color="#cfe6ec" transparent opacity={0.35} /></mesh>
    {/* Porch deck with a bench, towels, a birch whisk and a cold plunge tub */}
    <mesh position={[0, 0.1, 1.65]}><boxGeometry args={[2.7, 0.08, 1.0]} /><meshStandardMaterial color="#c49a68" /></mesh>
    {[-1.1, -0.55, 0, 0.55, 1.1].map(x => <mesh key={x} position={[x, 0.145, 1.65]}><boxGeometry args={[0.005, 0.005, 0.98]} /><meshStandardMaterial color="#a47e56" /></mesh>)}
    <mesh position={[0.6, 0.4, 1.95]}><boxGeometry args={[1.1, 0.06, 0.32]} /><meshStandardMaterial color="#b98a57" /></mesh>
    {[0.15, 1.05].map(x => <mesh key={x} position={[x, 0.27, 1.95]}><boxGeometry args={[0.06, 0.26, 0.28]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    {[[0.35, '#f4ead2'], [0.8, '#cfe6ec']].map(([x, c]) => <mesh key={x as number} position={[x as number, 0.47, 1.95]}><boxGeometry args={[0.28, 0.08, 0.26]} /><meshStandardMaterial color={c as string} /></mesh>)}
    <group position={[-0.25, 1.5, 1.2]} rotation={[0, 0, 0.2]}>
      <mesh><cylinderGeometry args={[0.012, 0.012, 0.35, 6]} /><meshStandardMaterial color="#e8e1d4" /></mesh>
      <mesh position={[0, -0.22, 0]} scale={[1, 1.4, 0.4]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color="#6f9a4f" /></mesh>
    </group>
    <group position={[1.85, 0, 0.9]}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.5, 0.48, 0.7, 20, 1, true]} /><meshStandardMaterial color="#b98a57" side={THREE.DoubleSide} /></mesh>
      {[0.12, 0.58].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.5, 0.015, 6, 24]} /><meshStandardMaterial color="#3f3a33" /></mesh>)}
      <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.47, 20]} /><meshStandardMaterial color="#bfe6f0" roughness={0.1} /></mesh>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.48, 0.48, 0.06, 20]} /><meshStandardMaterial color="#a77b4f" /></mesh>
    </group>
    {/* Lantern by the door */}
    <group position={[-1.35, 1.6, 1.25]}>
      <mesh><boxGeometry args={[0.14, 0.2, 0.14]} /><meshStandardMaterial color="#fff1cf" emissive="#ffc46b" emissiveIntensity={1} /></mesh>
      <mesh position={[0, 0.13, 0]}><coneGeometry args={[0.12, 0.08, 4]} /><meshStandardMaterial color="#2b2b2e" /></mesh>
      <DecorLight color="#ffc46b" intensity={0.7} distance={2.5} />
    </group>
  </group>;
  if (item.itemId === 'japanese_onsen') return <group>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[1.35, 1.4, 0.4, 24]} /><meshStandardMaterial color="#687267" /></mesh>
    <mesh position={[0, 0.43, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.12, 32]} /><meshStandardMaterial color="#9ecfc6" roughness={0.12} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[Math.cos(i / 14 * Math.PI * 2) * 1.28, 0.46, Math.sin(i / 14 * Math.PI * 2) * 1.28]} scale={[1.4, 0.8, 1]}><sphereGeometry args={[0.22, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#88917e' : '#9ba28e'} /></mesh>)}
    <Steam y={0.5} />
  </group>;
  return null;
}
