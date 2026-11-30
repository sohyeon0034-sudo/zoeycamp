import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { GameItem } from '../types';
import { activityForStation, SLIDE_LOOP_MS } from '../services/timedActivities';
import { slidePoint, SLIDE_TOP } from './SeaSlide';
import { AMENITIES, entranceFee, isOpen, LODGES, maxTourists, RideKind, RIDES, STALLS, TABLE_SEATS, tourismLive, UsePose } from '../services/tourism';

// ================================================================= textures for emoji bubbles / coin popups

const textureCache = new Map<string, THREE.CanvasTexture>();
/** Emoji (and short text) drawn onto a canvas: drei <Text> cannot draw color emoji. */
function labelTexture(text: string, bubble = false): THREE.CanvasTexture {
  const key = `${bubble ? 'b' : 't'}:${text}`;
  const hit = textureCache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  const wide = text.length > 2;
  canvas.width = wide ? 256 : 128; canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  if (bubble) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath(); ctx.arc(64, 58, 52, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(50, 100); ctx.lineTo(64, 126); ctx.lineTo(74, 100); ctx.fill();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (wide) {
    ctx.font = 'bold 64px "Apple SD Gothic Neo", sans-serif';
    ctx.lineWidth = 10; ctx.strokeStyle = '#7a5a12'; ctx.strokeText(text, 128, 66);
    ctx.fillStyle = '#ffe680'; ctx.fillText(text, 128, 66);
  } else {
    ctx.font = `${bubble ? 64 : 92}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.fillText(text, 64, bubble ? 60 : 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

/** Tourists and their signs are decoration: clicks pass through them to the ground and items. */
const noRaycast = (root: THREE.Object3D | null) => root?.traverse(o => { if (!o.userData.clickable) o.raycast = () => {}; });

/** What a bubble means when the guest didn't say it in words. */
const ICON_MEANING: Record<string, string> = {
  '😋': '맛있게 먹었어요', '🤩': '짜릿하고 재밌었어요!', '😆': '너무 신나요!', '🌊': '물놀이 최고예요', '💦': '시원하게 놀았어요',
  '✨': '여기 정말 예뻐요', '📸': '사진 찍기 좋은 곳이에요', '♨️': '몸이 사르르 풀려요', '😌': '푹 쉬었어요', '🌙': '텐트에서 한숨 잤어요',
  '🛍️': '기념품을 샀어요', '🏝️': '섬에 막 도착했어요', '😍': '경치가 너무 좋아요', '🌴': '남국 분위기 좋아요', '🥰': '오늘 즐거웠어요',
  '💸': '돈이 부족해요', '😪': '피곤해요', '😞': '재미가 없어요', '🍽️': '배고파요', '🥤': '목말라요', '🪑': '앉을 곳이 필요해요', '🎢': '탈 게 없어요',
};

// ================================================================= models

const AWNING = ['#ff8a7a', '#fff6ea'];

/** Shared shop booth: deck, walls, counter, striped awning and a sign. */
export function KioskShell({ sign, wall, signColor, awning }: { sign: string; wall: string; signColor: string; awning: string[] }) {
  return <group>
    {/* Floor deck */}
    <mesh position={[0, 0.05, 0.15]} receiveShadow><boxGeometry args={[2.2, 0.1, 1.6]} /><meshStandardMaterial color="#c99a66" /></mesh>
    {/* Back wall and side walls */}
    <mesh position={[0, 0.95, -0.55]} castShadow><boxGeometry args={[2, 1.8, 0.1]} /><meshStandardMaterial color={wall} /></mesh>
    {[-0.95, 0.95].map(x => <mesh key={x} position={[x, 0.95, -0.15]} castShadow><boxGeometry args={[0.1, 1.8, 0.85]} /><meshStandardMaterial color={wall} /></mesh>)}
    {/* Counter */}
    <mesh position={[0, 0.5, 0.25]} castShadow><boxGeometry args={[2, 0.9, 0.35]} /><meshStandardMaterial color="#fff6ea" /></mesh>
    <mesh position={[0, 0.97, 0.3]}><boxGeometry args={[2.1, 0.06, 0.5]} /><meshStandardMaterial color="#d08c3f" /></mesh>
    {[-0.6, 0, 0.6].map(x => <mesh key={x} position={[x, 0.5, 0.43]}><boxGeometry args={[0.45, 0.6, 0.02]} /><meshStandardMaterial color={awning[0]} /></mesh>)}
    {/* Roof and striped awning sloping out front */}
    <mesh position={[0, 1.9, -0.15]} castShadow><boxGeometry args={[2.3, 0.1, 1.0]} /><meshStandardMaterial color="#f6efe2" /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.98 + i * 0.28, 1.72, 0.65]} rotation={[0.5, 0, 0]} castShadow><boxGeometry args={[0.28, 0.04, 0.7]} /><meshStandardMaterial color={awning[i % 2]} /></mesh>)}
    {Array.from({ length: 8 }, (_, i) => <mesh key={`s${i}`} position={[-0.98 + i * 0.28, 1.5, 0.96]}><sphereGeometry args={[0.07, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={awning[(i + 1) % 2]} side={THREE.DoubleSide} /></mesh>)}
    {/* Sign */}
    <mesh position={[0, 2.15, 0.1]}><boxGeometry args={[1.5, 0.36, 0.06]} /><meshStandardMaterial color={signColor} /></mesh>
    <Text position={[0, 2.15, 0.14]} fontSize={0.2} color="#fff6dd">{sign}</Text>
  </group>;
}

/** A beach snack bar: counter, striped awning, menu board and a few snacks on display. */
export function SnackBar() {
  return <group>
    <KioskShell sign="SNACK BAR" wall="#8fd3c7" signColor="#2f7f73" awning={AWNING} />
    {/* Menu board on the back wall */}
    <mesh position={[0.45, 1.35, -0.49]}><boxGeometry args={[0.8, 0.5, 0.02]} /><meshStandardMaterial color="#333a36" /></mesh>
    {[0, 1, 2].map(i => <mesh key={i} position={[0.45, 1.5 - i * 0.14, -0.475]}><boxGeometry args={[0.6, 0.03, 0.01]} /><meshStandardMaterial color="#f6efe2" /></mesh>)}
    {/* Snacks on the counter: a lemonade jar, an ice-cream cone, a hot dog */}
    <mesh position={[-0.65, 1.15, 0.3]}><cylinderGeometry args={[0.12, 0.12, 0.3, 14]} /><meshStandardMaterial color="#fff08a" transparent opacity={0.8} /></mesh>
    <group position={[-0.15, 1.0, 0.32]}>
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.06, 0.2, 10]} /><meshStandardMaterial color="#e2b04a" /></mesh>
      <mesh position={[0, 0.23, 0]}><sphereGeometry args={[0.075, 10, 8]} /><meshStandardMaterial color="#ffb3c7" /></mesh>
    </group>
    <group position={[0.4, 1.04, 0.32]} rotation={[0, 0.3, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.045, 0.2, 4, 8]} /><meshStandardMaterial color="#f0c27a" /></mesh>
      <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.03, 0.22, 4, 8]} /><meshStandardMaterial color="#c0462b" /></mesh>
    </group>
  </group>;
}

/** A round café table with four stools under a striped parasol. Tourists eat here. */
export function DiningTable() {
  return <group>
    <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.5, 0.5, 0.05, 24]} /><meshStandardMaterial color="#fff6ea" /></mesh>
    <mesh position={[0, 0.31, 0]}><cylinderGeometry args={[0.05, 0.05, 0.62, 8]} /><meshStandardMaterial color="#8a6544" /></mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.25, 0.25, 0.04, 16]} /><meshStandardMaterial color="#8a6544" /></mesh>
    {(TABLE_SEATS.dining_table).map(([x, y, z], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, y - 0.03, 0]} castShadow><cylinderGeometry args={[0.17, 0.17, 0.06, 14]} /><meshStandardMaterial color="#6bbfae" /></mesh>
      <mesh position={[0, (y - 0.06) / 2, 0]}><cylinderGeometry args={[0.03, 0.03, y - 0.06, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>
    </group>)}
    {/* Parasol */}
    <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.025, 0.025, 1.1, 6]} /><meshStandardMaterial color="#f6efe2" /></mesh>
    {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 1.78, 0]} rotation={[0, (i * Math.PI) / 4, 0]} castShadow>
      <coneGeometry args={[0.95, 0.35, 8, 1, true, 0, Math.PI / 4]} /><meshStandardMaterial color={AWNING[i % 2]} side={THREE.DoubleSide} />
    </mesh>)}
    {/* A small flower vase */}
    <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.04, 0.05, 0.1, 10]} /><meshStandardMaterial color="#8fd3c7" /></mesh>
    <mesh position={[0, 0.79, 0]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#ff8a7a" /></mesh>
  </group>;
}

/** Souvenir shop: shelves of island goods behind the counter. */
export function SouvenirShop() {
  const goods = ['#ff8a7a', '#ffd166', '#7fd3ff', '#b89cff', '#8fd3a0', '#f4a6c8'];
  return <group>
    <KioskShell sign="SOUVENIR" wall="#f4c9a8" signColor="#b0563c" awning={['#b89cff', '#fff6ea']} />
    {/* Shelves with little goods */}
    {[0.75, 1.15, 1.5].map((y, row) => <group key={y}>
      <mesh position={[0, y, -0.42]}><boxGeometry args={[1.8, 0.04, 0.2]} /><meshStandardMaterial color="#b98a57" /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.75 + i * 0.3, y + 0.09, -0.42]}>
        {(i + row) % 3 === 0 ? <sphereGeometry args={[0.08, 10, 8]} /> : (i + row) % 3 === 1 ? <boxGeometry args={[0.14, 0.14, 0.1]} /> : <cylinderGeometry args={[0.06, 0.06, 0.16, 10]} />}
        <meshStandardMaterial color={goods[(i + row * 2) % goods.length]} />
      </mesh>)}
    </group>)}
    {/* Postcard stand and a straw hat on the counter */}
    <mesh position={[-0.6, 1.15, 0.3]}><boxGeometry args={[0.3, 0.3, 0.04]} /><meshStandardMaterial color="#7fd3ff" /></mesh>
    <group position={[0.45, 1.02, 0.3]}>
      <mesh><cylinderGeometry args={[0.22, 0.22, 0.02, 16]} /><meshStandardMaterial color="#f6e6b8" /></mesh>
      <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.1, 0.12, 0.1, 14]} /><meshStandardMaterial color="#f6e6b8" /></mesh>
    </group>
  </group>;
}

/** A small rental bike (used on the rack and under riding tourists). */
export function RentalBike({ color = '#7fd3c7' }: { color?: string }) {
  return <group>
    {[-0.32, 0.32].map(z => <mesh key={z} position={[0, 0.22, z]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.2, 0.03, 8, 20]} /><meshStandardMaterial color="#2b2f33" /></mesh>)}
    <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.64, 6]} /><meshStandardMaterial color={color} /></mesh>
    <mesh position={[0, 0.42, -0.08]}><boxGeometry args={[0.1, 0.04, 0.18]} /><meshStandardMaterial color="#5c4934" /></mesh>
    <mesh position={[0, 0.5, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.36, 6]} /><meshStandardMaterial color="#2b2f33" /></mesh>
    <mesh position={[0, 0.44, 0.38]}><boxGeometry args={[0.2, 0.12, 0.12]} /><meshStandardMaterial color="#c99a66" /></mesh>
  </group>;
}

/** Bike rental: a rack of colorful bikes with a sign. */
export function BikeRental() {
  return <group>
    <mesh position={[0, 0.03, 0]} receiveShadow><boxGeometry args={[2.4, 0.06, 1.4]} /><meshStandardMaterial color="#d9c7a3" /></mesh>
    <mesh position={[0, 0.3, -0.35]}><boxGeometry args={[2.2, 0.05, 0.05]} /><meshStandardMaterial color="#8a6544" /></mesh>
    {['#7fd3c7', '#ff8a7a', '#ffd166', '#b89cff'].map((c, i) => <group key={c} position={[-0.8 + i * 0.53, 0, 0]}><RentalBike color={c} /></group>)}
    {[-1.1, 1.1].map(x => <mesh key={x} position={[x, 0.9, -0.55]}><boxGeometry args={[0.08, 1.8, 0.08]} /><meshStandardMaterial color="#8a6544" /></mesh>)}
    <mesh position={[0, 1.65, -0.55]}><boxGeometry args={[2.3, 0.42, 0.06]} /><meshStandardMaterial color="#2f7f73" /></mesh>
    <Text position={[0, 1.65, -0.51]} fontSize={0.2} color="#fff6dd">BIKE RENTAL</Text>
  </group>;
}

// ================================================================= guest simulation

type GuestState = 'arrive' | 'decide' | 'walk' | 'ride' | 'buy' | 'eat' | 'look' | 'leave' | 'queue';
type Arrival = 'ride' | 'stall' | 'seat' | 'look' | 'decide';

interface Guest {
  id: number;
  x: number; z: number; yaw: number; y: number;
  tx: number; tz: number;
  state: GuestState;
  onArrive: Arrival;
  timer: number;
  hunger: number; thirst: number; energy: number; happy: number; cash: number;
  pref: RideKind;
  look: { shirt: string; shorts: string; skin: string; hat: 'sun' | 'cap' | 'none'; hatColor: string; hair: HairStyle; hairColor: string };
  targetId?: string;
  seatKey?: string;
  seat?: { x: number; y: number; z: number; yaw: number; ground?: boolean };
  holding?: string;
  wantsFood?: { stallId: string; icon: string; name: string; cost: number; drink?: boolean; souvenir?: boolean };
  /** Body pose while using something, and the seat height for sitting/lying. */
  pose?: UsePose; poseY?: number;
  /** Riding a loop around the island (rental bike on land, tour boat at sea). */
  bike?: { angle: number; r: number; speed: number };
  /** Sea slide: the slide's frame and when the ride started. */
  slide?: { x: number; z: number; a: number; start: number };
  /** Reserved amenity spot (parasol, sunbed…) while walking to it and using it. */
  spotKey?: string;
  hidden?: boolean;
  /** Waiting in line: which item, what for, and since when (guests give up after a while). */
  queue?: { id: string; kind: 'use' | 'stall'; since: number };
  moving?: boolean;
  /** How the guest looks while using the current thing. */
  anim?: Anim;
  /** Paid for a water activity and heading out / already out at sea. */
  atSea?: boolean;
  souvenir?: boolean;
  tiredNoted?: boolean;
  thought?: string; thoughtText?: string; thoughtUntil: number;
  rideTimes: Record<string, number>;
  visits: number;
}

const DOCK_END: [number, number] = [0, 21.5];
const DOCK_LAND: [number, number] = [0, 16];
const SPEED = 1.35;
const SHIRTS = ['#ff8a7a', '#7fd3ff', '#ffd166', '#b89cff', '#8fd3a0', '#ffffff', '#f4a6c8', '#5ab3a7'];
const SHORTS = ['#2f4858', '#c9b48a', '#4a6fa5', '#e9e2d0', '#5c4934'];
const SKINS = ['#ffe0c8', '#f2c9a5', '#d9a47c', '#a8734f'];
const KINDS: RideKind[] = ['thrill', 'water', 'gentle', 'relax'];
type HairStyle = 'short' | 'bob' | 'long' | 'ponytail' | 'bun' | 'curly' | 'twintails' | 'spiky';
const HAIRS: HairStyle[] = ['short', 'bob', 'long', 'ponytail', 'bun', 'curly', 'twintails', 'spiky'];
const HAIR_COLORS = ['#2b1d14', '#4a2f1d', '#6b4226', '#a0663a', '#d9b26f', '#f0d9a0', '#c0462b', '#8c8c8c', '#e07aa0'];
const RIDE_THOUGHTS: Record<RideKind, string[]> = {
  thrill: ['🤩', '😆'], water: ['🌊', '💦'], gentle: ['✨', '📸'], relax: ['♨️', '😌'],
};
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** Everything a guest can pay to use: rides (up to 3 at once) and amenities like parasols (one guest each). */
const useInfo = (itemId: string) => {
  const ride = RIDES[itemId];
  if (ride) return { fee: ride.ticket, kind: ride.kind, fun: ride.fun, seconds: ride.seconds, rest: ride.kind === 'relax' ? 6 : 0, pose: (itemId === 'bike_rental' ? 'bike' : 'play') as UsePose, cap: itemId === 'bike_rental' ? 4 : 3, spots: null as Array<[number, number]> | null, y: 0 };
  const am = AMENITIES[itemId];
  if (am) return { fee: am.fee, kind: am.kind, fun: am.fun, seconds: am.seconds, rest: am.rest, pose: am.pose, cap: am.spots.length, spots: am.spots, y: am.y };
  const lodge = LODGES[itemId];
  if (lodge) return { fee: lodge.fee, kind: 'relax' as RideKind, fun: 14, seconds: 25, rest: 60, pose: 'inside' as UsePose, cap: lodge.beds, spots: null, y: 0 };
  return null;
};
/** What a guest visibly does while using something. */
type Anim = 'slide' | 'boat' | 'hammock' | 'cheer' | 'swing' | 'swim' | 'soak' | 'volley' | 'paint' | 'fish' | 'strum' | 'meditate' | 'stargaze' | 'photo' | 'surf' | 'kite' | 'watch' | 'dig' | 'crouch' | 'type' | 'paddle' | 'rest' | 'shower' | 'look' | 'craft' | 'bike';
const ONSENS = ['japanese_onsen', 'blue_lagoon', 'onsen_hinoki', 'onsen_rock_pool', 'onsen_milky', 'onsen_yuzu', 'onsen_greentea', 'onsen_sakura', 'onsen_lavender', 'onsen_rose', 'nordic_sauna'];
/** anim, a prop held/shown while using it, and (for pools) how far inside the guest may sit. */
const USE_ANIM: Record<string, { anim: Anim; prop?: string; inside?: number }> = {
  sea_slide: { anim: 'slide' }, ocean_swing: { anim: 'swing' }, surfboard_rack: { anim: 'surf', prop: '🏄' }, volleyball_court: { anim: 'volley', prop: '🏐' },
  kayak_stand: { anim: 'paddle', prop: '🛶' }, boat_pier: { anim: 'boat' }, snorkel_spot: { anim: 'swim', prop: '🤿' }, swim_buoys: { anim: 'swim' },
  swim_ring_stand: { anim: 'swim', prop: '🛟' }, plankton_cove: { anim: 'swim', prop: '✨' }, outdoor_cinema: { anim: 'watch', prop: '🍿' }, tide_pool: { anim: 'crouch', prop: '🦀' },
  treasure_sign: { anim: 'dig', prop: '🪣' }, kite_stand: { anim: 'kite', prop: '🪁' }, sea_easel: { anim: 'paint', prop: '🖌️' }, craft_table: { anim: 'craft', prop: '🧶' },
  fishing_spot: { anim: 'fish', prop: '🎣' }, photo_zone: { anim: 'photo', prop: '📸' }, photo_zone_flower: { anim: 'photo', prop: '📸' }, ukulele_stool: { anim: 'strum', prop: '🎸' },
  onsen_foot: { anim: 'rest', prop: '♨️' }, selfcare_bath: { anim: 'shower', prop: '🧴' }, sand_bath: { anim: 'rest' }, yoga_mat: { anim: 'meditate' },
  star_blanket: { anim: 'stargaze', prop: '🔭' }, palm_hammock: { anim: 'hammock' }, singing_bowl: { anim: 'meditate', prop: '🔔' }, bike_rental: { anim: 'bike' },
  beach_shower: { anim: 'shower', prop: '🚿' }, pond: { anim: 'crouch', prop: '🐟' }, sandcastle: { anim: 'dig', prop: '🏰' }, lifeguard_tower: { anim: 'look' },
  nomad_desk: { anim: 'type', prop: '💻' }, striped_parasol: { anim: 'rest', prop: '🍹' }, bali_parasol: { anim: 'rest', prop: '🍹' }, outrigger_canoe: { anim: 'paddle' },
  ...Object.fromEntries(ONSENS.map(id => [id, { anim: 'soak' as Anim, prop: '♨️', inside: id === 'nordic_sauna' ? 0.5 : id === 'blue_lagoon' || id === 'onsen_rock_pool' ? 1.2 : 0.6 }])),
};
/** Water activities happen out at sea: you rent the gear at the stand, then wade in off the nearest beach. */
const ISLAND_EDGE = 22;
const SEA_Y = -0.5;
const WATER_USE: Record<string, { r: number }> = {
  boat_pier: { r: 0 },
  surfboard_rack: { r: 24.6 }, kayak_stand: { r: 25 }, snorkel_spot: { r: 23.6 }, swim_buoys: { r: 23.8 }, swim_ring_stand: { r: 23.2 }, plankton_cove: { r: 23.6 },
};
const seaPoint = (it: GameItem): [number, number] => {
  if (it.itemId === 'boat_pier') return rot(it, 0.4, 4.2); // board at the end of the jetty
  const near = Math.hypot(it.position[0], it.position[2]) < 1;
  let a = (near ? Math.random() * Math.PI * 2 : Math.atan2(it.position[0], it.position[2])) + (Math.random() - 0.5) * 0.25;
  if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.12) a += 0.25; // keep clear of the boat dock
  const r = WATER_USE[it.itemId].r;
  return [Math.sin(a) * r, Math.cos(a) * r];
};
const animFor = (itemId: string, pose?: UsePose): Anim => USE_ANIM[itemId]?.anim ?? (pose === 'lie' || pose === 'sit' || pose === 'ground' ? 'rest' : 'cheer');

const FRONT_FACING = (itemId: string) => !!STALLS[itemId] || !!LODGES[itemId] || itemId === 'bike_rental';

const rot = (item: GameItem, lx: number, lz: number): [number, number] => {
  const a = item.rotation?.[1] ?? 0;
  const c = Math.cos(a), s = Math.sin(a);
  return [item.position[0] + lx * c + lz * s, item.position[2] - lx * s + lz * c];
};
/** Where a tourist stands to use something: the land side (local -z; sea props reach out along +z). */
const standPoint = (item: GameItem): [number, number] => {
  const big = ['blue_lagoon', 'onsen_rock_pool', 'japanese_onsen', 'nordic_sauna', 'outdoor_cinema'].includes(item.itemId);
  const spread = (Math.random() - 0.5) * 0.9;
  return rot(item, spread, FRONT_FACING(item.itemId) ? 1.25 : -(big ? 2.3 : 1.4));
};


function makeGuest(id: number): Guest {
  return {
    id, x: DOCK_END[0] + (Math.random() - 0.5) * 0.8, z: DOCK_END[1], yaw: Math.PI, y: 0,
    tx: DOCK_LAND[0] + (Math.random() - 0.5) * 2, tz: DOCK_LAND[1], state: 'arrive', onArrive: 'decide', timer: 0,
    hunger: Math.random() * 40, thirst: Math.random() * 40, energy: 70 + Math.random() * 30, happy: 60 + Math.random() * 20,
    cash: 25 + Math.floor(Math.random() * 40), pref: pick(KINDS),
    look: { shirt: pick(SHIRTS), shorts: pick(SHORTS), skin: pick(SKINS), hat: pick(['sun', 'cap', 'none', 'none', 'none'] as const), hatColor: pick(['#f6e6b8', '#ff8a7a', '#ffffff', '#7fd3ff']), hair: pick(HAIRS), hairColor: pick(HAIR_COLORS) },
    thoughtUntil: 0, rideTimes: {}, visits: 0,
  };
}

export interface TouristsProps {
  items: GameItem[];
  level: number;
  paused: boolean;
  night: boolean;
  getGroundY: (x: number, z: number) => number;
  /** Coins earned since the last call, and how much each item (or '__entrance') made. */
  onEarn: (coins: number, byItem: Record<string, number>) => void;
  /** Tapping a guest's thought bubble explains it. */
  onGuestInfo?: (text: string) => void;
}

export function Tourists({ items, level, paused, night, getGroundY, onEarn, onGuestInfo }: TouristsProps) {
  const guestsRef = useRef<Guest[]>([]);
  const [ids, setIds] = useState<number[]>([]);
  const itemsRef = useRef(items); itemsRef.current = items;
  const seatsTaken = useRef(new Map<string, number>());
  const pending = useRef(0);
  const pendingByItem = useRef<Record<string, number>>({});
  const nextId = useRef(1);
  const spawnClock = useRef(2);
  const flushClock = useRef(0);
  const [popups, setPopups] = useState<Array<{ id: number; x: number; y: number; z: number; text: string; born: number }>>([]);
  const onEarnRef = useRef(onEarn); onEarnRef.current = onEarn;

  const target = Math.max(1, Math.round(maxTourists(level) * (night ? 0.4 : 1)));

  const think = (g: Guest, icon: string, text?: string, seconds = 3.5) => {
    g.thought = icon; g.thoughtText = text ?? ICON_MEANING[icon] ?? ''; g.thoughtUntil = performance.now() + seconds * 1000;
    if (text) tourismLive.think(icon, text);
  };
  const earn = (g: Guest, amount: number, sourceId: string) => {
    if (amount <= 0) return;
    g.cash -= amount;
    pending.current += amount;
    pendingByItem.current[sourceId] = (pendingByItem.current[sourceId] ?? 0) + amount;
    const pid = Math.random();
    setPopups(p => [...p.slice(-10), { id: pid, x: g.x, y: g.y + 1.6, z: g.z, text: `+${amount}🪙`, born: performance.now() }]);
  };
  const walkTo = (g: Guest, x: number, z: number, then: Arrival, targetId?: string) => {
    g.tx = x; g.tz = z; g.onArrive = then; g.targetId = targetId; g.state = 'walk';
  };
  const releaseSeat = (g: Guest) => { if (g.seatKey) seatsTaken.current.delete(g.seatKey); g.seatKey = undefined; g.seat = undefined; };
  const releaseSpot = (g: Guest) => { if (g.spotKey) seatsTaken.current.delete(g.spotKey); g.spotKey = undefined; };
  /** First free sit/lie spot on an amenity, or null. */
  const freeSpot = (it: GameItem) => {
    const spots = useInfo(it.itemId)?.spots;
    if (!spots) return null;
    const i = spots.findIndex((_, k) => !seatsTaken.current.has(`${it.id}:a${k}`));
    return i < 0 ? null : { key: `${it.id}:a${i}`, at: rot(it, spots[i][0], spots[i][1]) };
  };
  /** Head to an amenity spot (reserving it) or beside a ride. */
  const goUse = (g: Guest, it: GameItem) => {
    const spot = freeSpot(it);
    if (spot) { seatsTaken.current.set(spot.key, g.id); g.spotKey = spot.key; return walkTo(g, spot.at[0], spot.at[1], 'ride', it.id); }
    const [sx, sz] = standPoint(it);
    walkTo(g, sx, sz, 'ride', it.id);
  };
  // ---------------------------------------------------------------- queues (one line per ride, amenity or stall)
  const queues = useRef(new Map<string, number[]>());
  const lineOf = (id: string) => queues.current.get(id) ?? [];
  const usersOf = (it: GameItem) => guestsRef.current.filter(o => o.targetId === it.id && (o.state === 'ride' || (o.state === 'walk' && o.onArrive === 'ride'))).length;
  const buyersOf = (it: GameItem) => guestsRef.current.filter(o => o.targetId === it.id && (o.state === 'buy' || (o.state === 'walk' && o.onArrive === 'stall'))).length;
  const canUseNow = (it: GameItem) => { const info = useInfo(it.itemId); return !!info && usersOf(it) < info.cap && (!info.spots || !!freeSpot(it)); };
  const canBuyNow = (it: GameItem) => buyersOf(it) < 2;
  const MAX_LINE = 5;
  /** Spot k in an item's line: stretching away from the item from where you use it. */
  const lineSpot = (it: GameItem, k: number): [number, number] => {
    const [bx, bz] = rot(it, 0, FRONT_FACING(it.itemId) ? 1.25 : -1.6);
    let dx = bx - it.position[0], dz = bz - it.position[2];
    const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    return [bx + dx * 0.65 * (k + 1), bz + dz * 0.65 * (k + 1)];
  };
  const joinLine = (g: Guest, it: GameItem, kind: 'use' | 'stall') => {
    const line = lineOf(it.id);
    queues.current.set(it.id, [...line, g.id]);
    g.queue = { id: it.id, kind, since: performance.now() };
    g.targetId = it.id; g.state = 'queue';
    if (line.length >= 2 && Math.random() < 0.5) think(g, '⏳');
  };
  const leaveLine = (g: Guest) => {
    if (!g.queue) return;
    queues.current.set(g.queue.id, lineOf(g.queue.id).filter(id => id !== g.id));
    g.queue = undefined; g.moving = false;
  };
  const goStall = (g: Guest, st: GameItem) => {
    if (canBuyNow(st) && !lineOf(st.id).length) { const [sx, sz] = standPoint(st); return walkTo(g, sx, sz, 'stall', st.id); }
    joinLine(g, st, 'stall');
  };
  const goOrQueue = (g: Guest, it: GameItem) => (canUseNow(it) && !lineOf(it.id).length ? goUse(g, it) : joinLine(g, it, 'use'));

  const leave = (g: Guest, icon: string, text: string) => {
    leaveLine(g); releaseSeat(g); releaseSpot(g); think(g, icon, text, 4);
    g.state = 'leave'; g.tx = DOCK_LAND[0]; g.tz = DOCK_LAND[1]; g.onArrive = 'decide';
  };

  /** Nearest free table seat, as a world-space spot. */
  const findSeat = (g: Guest) => {
    let best: { key: string; x: number; y: number; z: number; yaw: number; d: number; ground: boolean } | null = null;
    for (const it of itemsRef.current) {
      const seats = TABLE_SEATS[it.itemId];
      if (!seats) continue;
      seats.forEach(([lx, ly, lz, lyaw, floor], i) => {
        const key = `${it.id}:${i}`;
        if (seatsTaken.current.has(key)) return;
        const [x, z] = rot(it, lx, lz);
        const d = Math.hypot(x - g.x, z - g.z);
        if (!best || d < best.d) best = { key, x, y: ly, z, yaw: lyaw + (it.rotation?.[1] ?? 0), d, ground: !!floor };
      });
    }
    return best as { key: string; x: number; y: number; z: number; yaw: number; d: number; ground: boolean } | null;
  };

  /** The guest's brain: needs first (like a theme-park guest), then fun, then sightseeing. */
  const decide = (g: Guest) => {
    const all = itemsRef.current;
    const stalls = all.filter(it => STALLS[it.itemId] && isOpen(it));
    const nearest = (list: GameItem[]) => list.slice().sort((a, b) => Math.hypot(a.position[0] - g.x, a.position[2] - g.z) - Math.hypot(b.position[0] - g.x, b.position[2] - g.z));
    /** Happy guests pick up a souvenir (once) before heading home. */
    const goShopping = () => {
      if (g.souvenir || g.happy < 50) return false;
      const options = nearest(stalls).flatMap(st => STALLS[st.itemId].menu.filter(m => m.souvenir && m.cost <= g.cash).map(m => ({ st, m })));
      if (!options.length) return false;
      const { st, m } = pick(options.slice(0, 3));
      g.souvenir = true;
      g.wantsFood = { stallId: st.id, icon: m.icon, name: m.name, cost: m.cost, souvenir: true };
      goStall(g, st);
      return true;
    };

    if (g.cash < 2) return leave(g, '💸', '돈을 다 써서 집에 갈래요');
    if (g.happy < 15) return leave(g, '😞', '이 섬은 별로 재미없어요');
    if (g.energy < 12) { if (goShopping()) return; return leave(g, '😪', '너무 피곤해서 집에 갈래요'); }
    if (g.visits >= 7) { if (goShopping()) return; return leave(g, '🥰', '오늘 정말 즐거웠어요! 또 올래요'); }

    if (g.hunger > 55) {
      const options = nearest(stalls).flatMap(st => STALLS[st.itemId].menu.filter(m => !m.drink && !m.souvenir && m.cost <= g.cash).map(m => ({ st, m })));
      if (!options.length) { g.happy -= 6; g.hunger -= 15; think(g, '🍽️', stalls.length ? '배고픈데 음식이 너무 비싸요' : '배고픈데 먹을 곳이 없어요'); }
      else {
        const seat = findSeat(g);
        if (!seat) { g.happy -= 8; g.hunger -= 15; think(g, '🪑', '밥 먹을 테이블이 없어요'); }
        else {
          const { st, m } = options[Math.floor(Math.random() * Math.min(3, options.length))];
          seatsTaken.current.set(seat.key, g.id);
          g.seatKey = seat.key; g.seat = seat;
          g.wantsFood = { stallId: st.id, icon: m.icon, name: m.name, cost: m.cost };
          return goStall(g, st);
        }
      }
    }
    if (g.thirst > 60) {
      const options = nearest(stalls).flatMap(st => STALLS[st.itemId].menu.filter(m => m.drink && m.cost <= g.cash).map(m => ({ st, m })));
      if (!options.length) { g.happy -= 4; g.thirst -= 20; think(g, '🥤', '목마른데 마실 게 없어요'); }
      else {
        const { st, m } = options[0];
        g.wantsFood = { stallId: st.id, icon: m.icon, name: m.name, cost: m.cost, drink: true };
        return goStall(g, st);
      }
    }

    const now = performance.now();
    const busy = new Map<string, number>();
    guestsRef.current.forEach(o => { if (o.targetId && (o.state === 'ride' || o.onArrive === 'ride')) busy.set(o.targetId, (busy.get(o.targetId) ?? 0) + 1); });
    const usable = all.filter(it => useInfo(it.itemId) && isOpen(it));
    const free = (it: GameItem) => { const info = useInfo(it.itemId)!; return info.fee <= g.cash && (busy.get(it.id) ?? 0) < info.cap && (!info.spots || !!freeSpot(it)) && !lineOf(it.id).length; };
    /** Busy but the line is short enough to wait in. */
    const waitable = (it: GameItem) => useInfo(it.itemId)!.fee <= g.cash && lineOf(it.id).length < MAX_LINE;

    // Tired guests look for somewhere to sit or lie down (and pay for it), like a park bench.
    if (g.energy < 35) {
      const spot = nearest(usable.filter(it => useInfo(it.itemId)!.rest >= 10 && free(it)))[0];
      if (spot) return goUse(g, spot);
      if (!g.tiredNoted) { g.tiredNoted = true; g.happy -= 3; think(g, '🪑', '다리 아픈데 쉴 곳이 없어요'); }
    }
    if (g.happy > 75 && Math.random() < 0.08 && goShopping()) return;

    const rides = usable.filter(it => RIDES[it.itemId]);
    let best: GameItem | null = null; let bestScore = 0;
    for (const it of usable) {
      const info = useInfo(it.itemId)!;
      const open = free(it);
      if (!open && !waitable(it)) continue;
      if (now - (g.rideTimes[it.id] ?? -1e9) < 90_000) continue;
      const d = Math.hypot(it.position[0] - g.x, it.position[2] - g.z);
      const score = info.fun * (info.kind === g.pref ? 2 : 1) * (g.energy < 35 && info.kind === 'thrill' ? 0.3 : 1) / (1 + d * 0.06) * (0.6 + Math.random() * 0.8) * (open ? 1 : 0.6 / (1 + lineOf(it.id).length * 0.3));
      if (score > bestScore) { bestScore = score; best = it; }
    }
    if (best) return goOrQueue(g, best);
    if (!rides.length) { g.happy -= 5; think(g, '🎢', '탈 만한 놀이기구가 없어요'); }
    else if (rides.every(it => RIDES[it.itemId].ticket > g.cash)) { g.happy -= 4; think(g, '💸', '놀이기구가 너무 비싸요'); }

    // Sightseeing: stroll to something pretty.
    const scenery = all.filter(it => !useInfo(it.itemId) && !STALLS[it.itemId] && Math.hypot(it.position[0], it.position[2]) < 15);
    const spot = scenery.length ? pick(scenery) : null;
    const [sx, sz] = spot ? rot(spot, (Math.random() - 0.5) * 2, -1.3) : [(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16];
    walkTo(g, sx, sz, 'look');
  };

  const arrive = (g: Guest) => {
    const it = itemsRef.current.find(i => i.id === g.targetId);
    switch (g.onArrive) {
      case 'ride': {
        const info = it && useInfo(it.itemId);
        if (!it || !info || !isOpen(it)) { releaseSpot(g); g.atSea = false; g.holding = undefined; g.state = 'decide'; return; }
        if (!g.atSea) {
          if (info.fee > g.cash) { releaseSpot(g); think(g, '💸', `${it.name} 너무 비싸요`); g.state = 'decide'; return; }
          earn(g, info.fee, it.id);
          if (WATER_USE[it.itemId]) {
            // Got the gear at the stand; now head out into the sea.
            g.atSea = true;
            g.holding = USE_ANIM[it.itemId]?.prop;
            const [wx, wz] = seaPoint(it);
            return walkTo(g, wx, wz, 'ride', it.id);
          }
        }
        g.pose = info.pose; g.poseY = info.y;
        g.hidden = info.pose === 'inside';
        g.anim = animFor(it.itemId, info.pose);
        const use = USE_ANIM[it.itemId];
        if (use?.prop) g.holding = use.prop;
        if (use?.inside) { const a = Math.random() * Math.PI * 2, r = Math.random() * use.inside; g.x = it.position[0] + Math.sin(a) * r; g.z = it.position[2] + Math.cos(a) * r; }
        if (info.spots && info.pose !== 'stand') g.yaw = it.rotation?.[1] ?? 0;
        else if (g.atSea) g.yaw = Math.atan2(-g.x, -g.z) + (g.anim === 'surf' ? 0 : Math.PI / 2); // surfers ride in toward the beach
        else g.yaw = Math.atan2(it.position[0] - g.x, it.position[2] - g.z);
        if (info.pose === 'bike') g.bike = { angle: Math.atan2(g.x, g.z), r: Math.min(13, Math.max(6, Math.hypot(g.x, g.z))), speed: 2.6 };
        if (g.anim === 'boat') g.bike = { angle: Math.atan2(g.x, g.z), r: Math.max(24, Math.hypot(g.x, g.z)), speed: 3.4 };
        if (g.anim === 'slide') {
          // Climb, whoosh down, splash: two laps of the same loop the player uses.
          g.slide = { x: it.position[0], z: it.position[2], a: it.rotation?.[1] ?? 0, start: performance.now() };
          g.timer = (SLIDE_LOOP_MS * 2) / 1000;
        }
        // Everything else happens right where you would do it yourself (in the hammock, at the end of the fishing deck…).
        const own = !WATER_USE[it.itemId] && !use?.inside && !g.slide && !g.bike && RIDES[it.itemId] ? activityForStation(it.itemId) : undefined;
        if (own) {
          const p = g.anim === 'hammock' ? { position: [it.position[0], 0, it.position[2]], rotation: [0, (it.rotation?.[1] ?? 0) + Math.PI / 2, 0] } : own.placeAvatar(it);
          const slot = Math.max(0, usersOf(it) - 1), side = slot === 0 ? 0 : slot === 1 ? 0.55 : -0.55, yaw = p.rotation[1];
          g.x = p.position[0] + Math.cos(yaw) * side; g.z = p.position[2] - Math.sin(yaw) * side; g.yaw = yaw;
        }
        g.state = 'ride'; if (!g.slide) g.timer = info.seconds; g.rideTimes[it.id] = performance.now();
        return;
      }
      case 'stall': {
        if (!it || !isOpen(it) || !g.wantsFood) { releaseSeat(g); g.wantsFood = undefined; g.state = 'decide'; return; }
        g.yaw = Math.atan2(it.position[0] - g.x, it.position[2] - g.z);
        g.state = 'buy'; g.timer = 1.6;
        return;
      }
      case 'seat': {
        if (!g.seat) { g.state = 'decide'; return; }
        g.x = g.seat.x; g.z = g.seat.z; g.yaw = g.seat.yaw;
        g.state = 'eat'; g.timer = 9;
        return;
      }
      case 'look': {
        g.state = 'look'; g.timer = 3 + Math.random() * 3;
        if (Math.random() < 0.35) think(g, pick(['📸', '😍', '🌴']), Math.random() < 0.5 ? '경치가 정말 예뻐요' : undefined);
        g.happy += 2;
        return;
      }
      default: g.state = 'decide';
    }
  };

  useFrame((_, rawDt) => {
    if (paused) return;
    const dt = Math.min(rawDt, 0.1);
    const guests = guestsRef.current;

    // Boats bring new tourists while the island has room for more.
    spawnClock.current -= dt;
    const arriving = guests.filter(g => g.state !== 'leave').length;
    if (spawnClock.current <= 0 && arriving < target) {
      spawnClock.current = 5 + Math.random() * 4;
      const g = makeGuest(nextId.current++);
      guests.push(g);
      setIds(guests.map(x => x.id));
    }

    // Lines move up; the guest at the front goes in as soon as there's room. Impatient guests give up.
    const now = performance.now();
    for (const [id, line] of queues.current) {
      const it = itemsRef.current.find(i => i.id === id);
      const members = line.map(gid => guests.find(o => o.id === gid)).filter((o): o is Guest => !!o && o.state === 'queue' && o.queue?.id === id);
      if (!it) { members.forEach(o => { o.queue = undefined; releaseSeat(o); o.wantsFood = undefined; o.state = 'decide'; }); queues.current.delete(id); continue; }
      queues.current.set(id, members.map(o => o.id));
      members.forEach((o, k) => {
        const [qx, qz] = lineSpot(it, k);
        const dx = qx - o.x, dz = qz - o.z, d = Math.hypot(dx, dz);
        o.moving = d > 0.05;
        if (o.moving) { const step = Math.min(d, SPEED * dt); o.x += (dx / d) * step; o.z += (dz / d) * step; o.yaw = Math.atan2(dx, dz); }
        else o.yaw = Math.atan2(it.position[0] - o.x, it.position[2] - o.z);
      });
      const first = members[0];
      if (first && !first.moving) {
        const kind = first.queue!.kind;
        if (kind === 'use' ? canUseNow(it) : canBuyNow(it)) {
          leaveLine(first);
          if (kind === 'use') goUse(first, it); else { const [sx, sz] = standPoint(it); walkTo(first, sx, sz, 'stall', it.id); }
        }
      }
      for (const o of members) {
        if (o.queue && now - o.queue.since > 35_000) {
          leaveLine(o); releaseSeat(o); o.wantsFood = undefined; o.happy -= 8; o.state = 'decide';
          think(o, '⏳', `${it.name} 줄이 너무 길어요`);
        }
      }
    }

    let removed = false;
    for (const g of guests) {
      if (g.state !== 'ride' && g.state !== 'eat') {
        g.hunger += dt * 0.55; g.thirst += dt * 0.45;
      }
      g.energy -= dt * 0.12; g.happy -= dt * 0.04;
      if (g.state === 'ride' && g.bike) {
        // Pedal a loop around the island.
        g.bike.angle += dt * g.bike.speed / g.bike.r;
        g.x = Math.sin(g.bike.angle) * g.bike.r; g.z = Math.cos(g.bike.angle) * g.bike.r;
        g.yaw = Math.atan2(Math.cos(g.bike.angle), -Math.sin(g.bike.angle));
      }
      if (g.happy > 100) g.happy = 100;

      if (g.state === 'walk' || g.state === 'arrive' || g.state === 'leave') {
        const dx = g.tx - g.x, dz = g.tz - g.z;
        const d = Math.hypot(dx, dz);
        const step = SPEED * dt;
        if (d <= step) {
          g.x = g.tx; g.z = g.tz;
          if (g.state === 'arrive') { earn(g, entranceFee(level), '__entrance'); g.state = 'decide'; if (Math.random() < 0.5) think(g, '🏝️', '와, 섬에 도착했다!'); }
          else if (g.state === 'leave') {
            if (g.tz < DOCK_END[1] - 0.2) { g.tx = DOCK_END[0]; g.tz = DOCK_END[1] + 0.5; }
            else { g.state = 'decide'; (g as any).gone = true; removed = true; }
          }
          else arrive(g);
        } else {
          g.x += (dx / d) * step; g.z += (dz / d) * step;
          g.yaw = Math.atan2(dx, dz);
        }
      } else if (g.state === 'decide') {
        decide(g);
      } else if (g.state === 'queue') {
        // Moved by the line logic above.
      } else {
        g.timer -= dt;
        if (g.timer > 0) continue;
        if (g.state === 'ride') {
          const it = itemsRef.current.find(i => i.id === g.targetId);
          const info = it && useInfo(it.itemId);
          if (info) {
            g.happy += info.fun * (info.kind === g.pref ? 1.3 : 1) / 2;
            g.energy += info.rest - (info.kind === 'thrill' ? 10 : info.kind === 'relax' ? 0 : 5);
            if (info.rest >= 10) g.tiredNoted = false;
            if (RIDES[it!.itemId]) g.visits += 1;
            if (info.rest >= 10) think(g, '😌', Math.random() < 0.3 ? `${it!.name}에서 푹 쉬었어요` : undefined);
            else think(g, pick(RIDE_THOUGHTS[info.kind]), info.fun >= 22 && Math.random() < 0.5 ? `${it!.name} 최고예요!` : undefined);
            // Step off the seat / bike so the next guest can use it.
            if (info.spots && info.pose !== 'stand' || g.bike || g.hidden) { const [sx, sz] = standPoint(it!); g.x = sx; g.z = sz; }
            if (g.hidden) think(g, '🌙', Math.random() < 0.4 ? `${it!.name}에서 푹 잤어요` : undefined);
          }
          releaseSpot(g);
          if (USE_ANIM[it?.itemId ?? '']?.prop) g.holding = undefined;
          g.atSea = false;
          g.pose = undefined; g.anim = undefined; g.bike = undefined; g.slide = undefined; g.hidden = false; g.targetId = undefined; g.state = 'decide';
        } else if (g.state === 'buy') {
          const food = g.wantsFood!;
          earn(g, food.cost, food.stallId);
          g.holding = food.icon;
          if (food.souvenir) { g.happy += 6; g.wantsFood = undefined; g.state = 'decide'; think(g, '🛍️', Math.random() < 0.5 ? `${food.name} 기념품 샀어요!` : undefined); }
          else if (food.drink) { g.thirst = 0; g.happy += 4; g.wantsFood = undefined; g.state = 'decide'; think(g, '😋'); setTimeout(() => { g.holding = undefined; }, 8000); }
          else if (g.seat) walkTo(g, g.seat.x, g.seat.z, 'seat');
          else { g.holding = undefined; g.state = 'decide'; }
        } else if (g.state === 'eat') {
          g.hunger = 0; g.happy += 8; g.energy += 8;
          think(g, '😋', Math.random() < 0.4 ? `${g.wantsFood?.name ?? '밥'} 맛있어요!` : undefined);
          g.holding = undefined; g.wantsFood = undefined;
          releaseSeat(g);
          g.state = 'decide';
        } else if (g.state === 'look') {
          g.state = 'decide';
        }
      }
    }
    if (removed) {
      guestsRef.current = guests.filter(g => !(g as any).gone);
      setIds(guestsRef.current.map(x => x.id));
    }

    flushClock.current -= dt;
    if (flushClock.current <= 0) {
      flushClock.current = 2;
      const live = tourismLive.get();
      const here = guestsRef.current;
      const satisfaction = here.length ? Math.round(here.reduce((sum, g) => sum + Math.max(0, Math.min(100, g.happy)), 0) / here.length) : live.satisfaction;
      if (pending.current > 0) { onEarnRef.current(pending.current, pendingByItem.current); pendingByItem.current = {}; }
      if (pending.current > 0 || live.guests !== here.length || live.satisfaction !== satisfaction) tourismLive.set({ earnedToday: live.earnedToday + pending.current, guests: here.length, satisfaction });
      pending.current = 0;
    }
  });

  // Tourists head home when the island is put away (edit mode keeps them, just frozen).
  useEffect(() => () => { tourismLive.set({ guests: 0 }); }, []);

  const byId = useMemo(() => new Map(guestsRef.current.map(g => [g.id, g])), [ids]);
  return <group>
    {ids.map(id => { const g = byId.get(id); return g ? <TouristFigure key={id} guest={g} getGroundY={getGroundY} onInfo={onGuestInfo} /> : null; })}
    {popups.map(p => <CoinPopup key={p.id} {...p} onDone={() => setPopups(list => list.filter(x => x.id !== p.id))} />)}
  </group>;
}

function CoinPopup({ x, y, z, text, born, onDone }: { x: number; y: number; z: number; text: string; born: number; onDone: () => void }) {
  const ref = useRef<THREE.Sprite>(null);
  const mat = useRef<THREE.SpriteMaterial>(null);
  useEffect(() => { if (ref.current) ref.current.raycast = () => {}; }, []);
  useFrame(() => {
    const t = (performance.now() - born) / 1400;
    if (t >= 1) { onDone(); return; }
    if (ref.current) ref.current.position.y = y + t * 0.9;
    if (mat.current) mat.current.opacity = 1 - t * t;
  });
  return <sprite ref={ref} position={[x, y, z]} scale={[0.9, 0.45, 1]}><spriteMaterial ref={mat} map={labelTexture(text)} transparent depthWrite={false} /></sprite>;
}

/** Simple hair shapes so every guest looks a little different. Head center is (0, 1.04, 0), radius 0.17; face is +z. */
function Hair({ style, color }: { style: HairStyle; color: string }) {
  const mat = <meshStandardMaterial color={color} roughness={0.8} />;
  const cap = <mesh position={[0, 1.07, -0.01]} scale={[1.06, 1, 1.06]}><sphereGeometry args={[0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.1]} />{mat}</mesh>;
  const back = (len: number) => <mesh position={[0, 1.04 - len / 2 + 0.06, -0.08]}><boxGeometry args={[0.32, len, 0.12]} />{mat}</mesh>;
  switch (style) {
    case 'short': return cap;
    case 'spiky': return <group>{cap}{Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[Math.sin(k) * 0.08, 1.21, Math.cos(k) * 0.06 - 0.02]} rotation={[Math.cos(k) * 0.4, 0, -Math.sin(k) * 0.4]}><coneGeometry args={[0.05, 0.12, 6]} />{mat}</mesh>)}</group>;
    case 'bob': return <group>{cap}{back(0.26)}{[-0.15, 0.15].map(x => <mesh key={x} position={[x, 0.97, 0.02]}><boxGeometry args={[0.06, 0.2, 0.22]} />{mat}</mesh>)}</group>;
    case 'long': return <group>{cap}{back(0.5)}{[-0.155, 0.155].map(x => <mesh key={x} position={[x, 0.9, 0.0]}><boxGeometry args={[0.05, 0.36, 0.2]} />{mat}</mesh>)}</group>;
    case 'ponytail': return <group>{cap}<mesh position={[0, 1.08, -0.19]}><sphereGeometry args={[0.05, 8, 6]} />{mat}</mesh><mesh position={[0, 0.94, -0.23]} rotation={[0.25, 0, 0]}><capsuleGeometry args={[0.05, 0.22, 4, 8]} />{mat}</mesh></group>;
    case 'bun': return <group>{cap}<mesh position={[0, 1.25, -0.06]}><sphereGeometry args={[0.08, 12, 10]} />{mat}</mesh></group>;
    case 'curly': return <group>{Array.from({ length: 12 }, (_, k) => { const t = (k / 12) * Math.PI * 2; return <mesh key={k} position={[Math.sin(t) * 0.15, 1.12 + (k % 2) * 0.04, Math.cos(t) * 0.13 - 0.03]}><sphereGeometry args={[0.07, 8, 6]} />{mat}</mesh>; })}<mesh position={[0, 1.18, -0.02]}><sphereGeometry args={[0.13, 10, 8]} />{mat}</mesh></group>;
    case 'twintails': return <group>{cap}{[-1, 1].map(side => <mesh key={side} position={[side * 0.2, 0.96, -0.06]} rotation={[0, 0, side * 0.25]}><capsuleGeometry args={[0.05, 0.2, 4, 8]} />{mat}</mesh>)}</group>;
  }
}

const DOING: Partial<Record<GuestState, string>> = { arrive: '섬에 들어오는 중', walk: '걸어가는 중', ride: '즐기는 중', buy: '주문하는 중', eat: '밥 먹는 중', look: '구경하는 중', leave: '집에 가는 중' };
const mood = (h: number) => (h >= 70 ? '😊 좋음' : h >= 40 ? '🙂 보통' : '😞 별로');

function TouristFigure({ guest: g, getGroundY, onInfo }: { guest: Guest; getGroundY: (x: number, z: number) => number; onInfo?: (text: string) => void }) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const bike = useRef<THREE.Group>(null);
  const board = useRef<THREE.Group>(null), kayak = useRef<THREE.Group>(null), boat = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null), legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null), armR = useRef<THREE.Group>(null);
  const bubble = useRef<THREE.Sprite>(null), held = useRef<THREE.Sprite>(null);
  const shown = useRef<{ thought?: string; holding?: string }>({});
  const phase = useMemo(() => Math.random() * 10, []);
  useEffect(() => noRaycast(root.current), []);

  useFrame(({ clock }) => {
    if (!root.current) return;
    root.current.visible = !g.hidden;
    if (g.hidden) return;
    const t = clock.elapsedTime + phase;
    const walking = g.state === 'walk' || g.state === 'arrive' || g.state === 'leave' || (g.state === 'queue' && !!g.moving);
    const using = g.state === 'ride' ? g.pose : undefined;
    const anim = g.state === 'ride' ? g.anim : undefined;
    const eating = g.state === 'eat';
    const floorAnim = anim === 'watch' || anim === 'paddle' || anim === 'meditate' || anim === 'crouch' || anim === 'fish';
    const seated = eating || using === 'sit' || using === 'lie' || using === 'ground' || using === 'bike' || anim === 'soak' || anim === 'swing' || floorAnim || anim === 'strum' || anim === 'craft' || anim === 'type' || anim === 'stargaze';
    const ground = Math.max(0, getGroundY(g.x, g.z));
    // Hips sit at 0.45 above the feet; put them on the seat (or just above the sand when on the floor).
    let seatY = eating ? (g.seat?.y ?? 0.4) : using === 'bike' ? 0.42 : using === 'ground' || floorAnim ? 0.06 : (g.poseY || 0.4);
    if (anim === 'soak') seatY = -0.05;          // sitting down in the water
    if (anim === 'crouch') seatY = 0.18;
    if (anim === 'stargaze') seatY = 0.06;
    let y = seated ? ground + seatY - 0.45 : ground;
    let sway = 0, lean = using === 'lie' || anim === 'stargaze' ? -1.15 : 0;
    let hop = walking ? Math.abs(Math.sin(t * 9)) * 0.03 : 0;
    const swing = walking ? Math.sin(t * 9) * 0.55 : 0;
    let legL0 = seated ? -Math.PI / 2 : swing, legR0 = seated ? -Math.PI / 2 : -swing;
    const rest = using === 'lie' || using === 'ground' ? -0.3 : 0;
    let armL0 = rest || -swing * 0.8, armR0 = rest || (eating ? -1.3 + Math.sin(t * 4) * 0.35 : g.holding && !anim ? -0.9 : swing * 0.8);
    let armSpreadL = 0, armSpreadR = 0;
    switch (anim) {
      case 'cheer': hop = Math.abs(Math.sin(t * 5)) * 0.14; armL0 = armR0 = -2.7 + Math.sin(t * 5) * 0.3; break;
      case 'swing': sway = Math.sin(t * 2.2) * 0.5; armL0 = armR0 = -2.6; legL0 = legR0 = -1.2 + Math.sin(t * 2.2) * 0.4; break;
      case 'swim': armL0 = -2.8 + Math.sin(t * 4) * 1.4; armR0 = -2.8 - Math.sin(t * 4) * 1.4; break;
      case 'soak': armL0 = armR0 = -0.2; armSpreadL = armSpreadR = 0.6; y += Math.sin(t * 1.5) * 0.01; break;
      case 'volley': { const j = Math.max(0, Math.sin(t * 3)); hop = j * 0.3; armL0 = armR0 = -2.9 * j - 0.4; break; }
      case 'paint': armR0 = -1.4 + Math.sin(t * 6) * 0.35; armSpreadR = Math.sin(t * 3) * 0.3; break;
      case 'craft': case 'type': armL0 = -1.2 + Math.sin(t * 12) * 0.12; armR0 = -1.2 - Math.sin(t * 12) * 0.12; break;
      case 'fish': armL0 = armR0 = -1.1 + Math.sin(t * 1.2) * 0.1; break;
      case 'strum': armL0 = -1.0; armR0 = -0.8 + Math.sin(t * 10) * 0.3; armSpreadL = -0.5; break;
      case 'meditate': armL0 = armR0 = -0.6; armSpreadL = armSpreadR = 0.7 + Math.sin(t * 1.2) * 0.1; hop = Math.sin(t * 1.2) * 0.01; break;
      case 'stargaze': armL0 = armR0 = -0.4; break;
      case 'photo': armR0 = -2.6; armSpreadR = 0.3; armL0 = -0.3; sway = Math.sin(t * 1.5) * 0.15; break;
      case 'surf': sway = Math.sin(t * 2.5) * 0.35; armL0 = armR0 = -1.4; armSpreadL = 1.2; armSpreadR = 1.2; hop = Math.abs(Math.sin(t * 2.5)) * 0.06; break;
      case 'kite': armR0 = armL0 = -2.5 + Math.sin(t * 1.8) * 0.2; lean = 0.15; break;
      case 'watch': armL0 = armR0 = -0.8; armR0 += Math.sin(t * 0.8) > 0.8 ? -0.6 : 0; break;
      case 'dig': armL0 = armR0 = -1.0 + Math.sin(t * 5) * 0.6; lean = 0.35 + Math.sin(t * 5) * 0.1; break;
      case 'crouch': armL0 = armR0 = -1.0 + Math.sin(t * 2) * 0.2; lean = 0.25; break;
      case 'paddle': armL0 = -1.3 + Math.sin(t * 3) * 0.5; armR0 = -1.3 - Math.sin(t * 3) * 0.5; sway = Math.sin(t * 3) * 0.15; break;
      case 'shower': armL0 = armR0 = -2.8; armSpreadL = armSpreadR = Math.sin(t * 6) * 0.25; sway = Math.sin(t * 3) * 0.1; break;
      case 'look': armR0 = -2.4; armSpreadR = -0.6; sway = Math.sin(t * 0.6) * 0.5; break;
      case 'rest': armL0 = armR0 = rest || -0.3; break;
      case 'bike': { const pedal = Math.sin(t * 8) * 0.5; legL0 = -1.1 + pedal; legR0 = -1.1 - pedal; armL0 = armR0 = -1.2; break; }
    }
    // Out at sea: float at the water line instead of standing on the sand.
    const fromCenter = Math.hypot(g.x, g.z);
    const atSea = g.state === 'ride' && g.atSea;
    let px = g.x, pz = g.z;
    if (atSea) {
      const bob = Math.sin(t * 2) * 0.04;
      if (anim === 'surf') {
        // Ride a wave in toward the beach and paddle back out.
        const k = (Math.sin(t * 0.7) + 1) / 2 * 1.6;
        px -= (g.x / fromCenter) * k; pz -= (g.z / fromCenter) * k;
        y = SEA_Y + 0.05 + bob; legL0 = 0.25; legR0 = -0.25;
      } else if (anim === 'paddle') y = SEA_Y - 0.37 + bob;
      else y = SEA_Y - 0.85 + bob; // swimming: head and shoulders above water
    } else if (fromCenter > ISLAND_EDGE && !seated) {
      y = Math.max(SEA_Y - 0.6, -(fromCenter - ISLAND_EDGE) * 0.45); // wading in
    }
    let yawOverride: number | null = null;
    if (anim === 'boat') { y = SEA_Y - 0.15 + Math.sin(t * 1.6) * 0.04; legL0 = legR0 = -Math.PI / 2; armL0 = -0.4; armR0 = Math.sin(t * 3) > 0.6 ? -2.6 : -0.4; }
    if (anim === 'hammock') { y = 0.62 - 0.45 + Math.sin(t * 1.2) * 0.03; lean = -1.4; legL0 = legR0 = -Math.PI / 2 + 0.1; armL0 = armR0 = -2.8; }
    if (anim === 'slide' && g.slide) {
      // Same loop as the player's slide: ladder (0–35%), platform (35–45%), chute (45–85%), splash (85–100%).
      const f = ((performance.now() - g.slide.start) % SLIDE_LOOP_MS) / SLIDE_LOOP_MS;
      const c = Math.cos(g.slide.a), sn = Math.sin(g.slide.a);
      const toWorld = (lx: number, lz: number): [number, number] => [g.slide!.x + lx * c + lz * sn, g.slide!.z - lx * sn + lz * c];
      let lx = 0, lz = -0.7, ly = 0, faceLocal = 0;
      if (f < 0.35) { const k = f / 0.35; ly = k * SLIDE_TOP; lz = -0.75 + k * 0.1; armL0 = -2.6 + Math.sin(t * 14) * 0.4; armR0 = -2.6 - Math.sin(t * 14) * 0.4; legL0 = Math.sin(t * 14) * 0.5; legR0 = -legL0; }
      else if (f < 0.45) { const k = (f - 0.35) / 0.1; ly = SLIDE_TOP; lz = -0.55 + k * 1.0; legL0 = Math.sin(t * 9) * 0.5; legR0 = -legL0; }
      else if (f < 0.85) {
        const { pos, dir } = slidePoint((f - 0.45) / 0.4);
        lx = pos.x; ly = pos.y - 0.4; lz = pos.z; faceLocal = Math.atan2(dir.x, dir.z);
        legL0 = legR0 = -Math.PI / 2; armL0 = armR0 = -2.5; lean = -0.4;
      } else { const { pos } = slidePoint(1); lx = pos.x; lz = pos.z + 0.35; ly = SEA_Y - 0.85 + Math.sin(t * 6) * 0.05; armL0 = -2.8 + Math.sin(t * 8) * 1.2; armR0 = -2.8 - Math.sin(t * 8) * 1.2; legL0 = legR0 = 0; }
      [px, pz] = toWorld(lx, lz); y = Math.max(ly, SEA_Y - 0.85); yawOverride = g.slide.a + faceLocal;
    }
    if (tilt.current) tilt.current.rotation.x = lean;
    if (boat.current) boat.current.visible = anim === 'boat';
    if (board.current) board.current.visible = atSea && anim === 'surf';
    if (kayak.current) kayak.current.visible = atSea && anim === 'paddle';
    g.y = y;
    root.current.position.set(px, y, pz);
    root.current.rotation.y = yawOverride ?? g.yaw + (anim === 'look' || anim === 'surf' ? sway : 0);
    if (body.current) { body.current.position.y = hop; body.current.rotation.z = anim === 'swing' || anim === 'paddle' || anim === 'photo' || anim === 'shower' ? sway * 0.3 : 0; body.current.rotation.x = anim === 'swing' ? sway * 0.4 : 0; }
    if (tilt.current) tilt.current.rotation.x = lean;
    if (bike.current) bike.current.visible = using === 'bike';
    if (legL.current) legL.current.rotation.x = legL0;
    if (legR.current) legR.current.rotation.x = legR0;
    if (armL.current) { armL.current.rotation.x = armL0; armL.current.rotation.z = -armSpreadL; }
    if (armR.current) { armR.current.rotation.x = armR0; armR.current.rotation.z = armSpreadR; }

    const thought = g.thoughtUntil > performance.now() ? g.thought : undefined;
    if (bubble.current && shown.current.thought !== thought) {
      shown.current.thought = thought;
      bubble.current.visible = !!thought;
      if (thought) { bubble.current.material.map = labelTexture(thought, true); bubble.current.material.needsUpdate = true; }
    }
    if (held.current && shown.current.holding !== g.holding) {
      shown.current.holding = g.holding;
      held.current.visible = !!g.holding;
      if (g.holding) { held.current.material.map = labelTexture(g.holding); held.current.material.needsUpdate = true; }
    }
  });

  const { shirt, shorts, skin, hat, hatColor, hair, hairColor } = g.look;
  return <group ref={root} scale={0.95}>
    <group ref={bike} visible={false} position={[0, 0.03, 0.05]}><RentalBike color={shirt} /></group>
    <group ref={board} visible={false} position={[0, -0.02, 0]}>
      <mesh scale={[0.3, 0.05, 1.0]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color={shirt} roughness={0.35} /></mesh>
      <mesh position={[0, 0.03, 0]} scale={[0.04, 0.02, 0.9]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="#ffffff" /></mesh>
    </group>
    <group ref={boat} visible={false} position={[0, 0.2, 0.2]}>
      <mesh scale={[0.6, 0.28, 1.5]}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#ffffff" roughness={0.4} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.01, 0]} scale={[0.62, 0.04, 1.52]}><sphereGeometry args={[1, 16, 6]} /><meshStandardMaterial color="#2f7f73" /></mesh>
      <mesh position={[0, 0.5, 0.6]}><cylinderGeometry args={[0.02, 0.02, 1.0, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>
      <mesh position={[0, 0.65, 0.85]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.5, 0.6]} /><meshStandardMaterial color="#fff6ea" side={THREE.DoubleSide} /></mesh>
    </group>
    <group ref={kayak} visible={false} position={[0, 0.3, 0.1]}>
      <mesh scale={[0.36, 0.18, 1.25]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color="#ffcf3a" roughness={0.4} /></mesh>
    </group>
    <group ref={body}>
      {[[-0.08, legL], [0.08, legR]].map(([x, ref]) => <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 0.45, 0]}>
        <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.07, 0.065, 0.24, 8]} /><meshStandardMaterial color={shorts} /></mesh>
        <mesh position={[0, -0.33, 0]}><cylinderGeometry args={[0.05, 0.045, 0.22, 8]} /><meshStandardMaterial color={skin} /></mesh>
        <mesh position={[0, -0.44, 0.03]}><boxGeometry args={[0.09, 0.04, 0.16]} /><meshStandardMaterial color="#5c4934" /></mesh>
      </group>)}
      {/* Upper body pivots at the hips so guests can recline on sunbeds. */}
      <group ref={tilt} position={[0, 0.45, 0]}>
        <group position={[0, -0.45, 0]}>
          <mesh position={[0, 0.66, 0]} castShadow><cylinderGeometry args={[0.15, 0.18, 0.44, 12]} /><meshStandardMaterial color={shirt} /></mesh>
          {[[-0.21, armL], [0.21, armR]].map(([x, ref]) => <group key={x as number} ref={ref as React.RefObject<THREE.Group>} position={[x as number, 0.84, 0]}>
            <mesh position={[0, -0.16, 0]}><cylinderGeometry args={[0.045, 0.04, 0.32, 8]} /><meshStandardMaterial color={skin} /></mesh>
          </group>)}
          <sprite ref={held} visible={false} position={[0.24, 0.62, 0.22]} scale={[0.26, 0.26, 1]}><spriteMaterial depthWrite={false} /></sprite>
          <mesh position={[0, 1.04, 0]} castShadow><sphereGeometry args={[0.17, 16, 12]} /><meshStandardMaterial color={skin} /></mesh>
          {[-0.06, 0.06].map(x => <mesh key={x} position={[x, 1.06, 0.155]}><sphereGeometry args={[0.022, 6, 6]} /><meshStandardMaterial color="#2b2f33" /></mesh>)}
          <Hair style={hair} color={hairColor} />
          {hat === 'sun' && <group position={[0, 1.18, 0]}>
            <mesh><cylinderGeometry args={[0.3, 0.3, 0.02, 16]} /><meshStandardMaterial color={hatColor} /></mesh>
            <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.13, 0.16, 0.13, 14]} /><meshStandardMaterial color={hatColor} /></mesh>
          </group>}
          {hat === 'cap' && <group position={[0, 1.15, 0]}>
            <mesh><sphereGeometry args={[0.18, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={hatColor} /></mesh>
            <mesh position={[0, 0, 0.17]}><boxGeometry args={[0.2, 0.02, 0.14]} /><meshStandardMaterial color={hatColor} /></mesh>
          </group>}
        </group>
      </group>
      <sprite ref={bubble} visible={false} position={[0, 1.6, 0]} scale={[0.5, 0.5, 1]} userData={{ clickable: true }}
        onClick={e => {
          if (!bubble.current?.visible) return;
          e.stopPropagation();
          const needs = [g.hunger > 55 && '배고픔', g.thirst > 60 && '목마름', g.energy < 35 && '피곤함'].filter(Boolean).join('·');
          onInfo?.(`${g.thought} "${g.thoughtText || '…'}"\n기분 ${mood(g.happy)} · 지갑 🪙 ${Math.max(0, Math.round(g.cash))} · ${DOING[g.state] ?? '고민하는 중'}${needs ? ` · ${needs}` : ''}`);
        }}><spriteMaterial depthWrite={false} /></sprite>
    </group>
  </group>;
}
