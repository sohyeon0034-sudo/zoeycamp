import React, { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { KeyboardControls, OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Player } from './GameCanvas';
import type { SocialKind } from './GameCanvas';
import { AvatarState, PoseType } from '../types';
import { AVATAR_OUTFITS } from '../constants';
import { ScenicItem } from './ScenicIslands';

/**
 * Debug page (#poselab): every pose side by side with the same outfit, to inspect arms and joints.
 * Not part of the game; open /zoeycamp/#poselab.
 */
type Case = { acc?: string[]; bangs?: string; label: string; pose: PoseType; mealId?: string; social?: SocialKind; recipe?: string; y?: number; mood?: 'bliss' | 'sleep' | 'excited' | 'sleepy' | 'happy' | 'yummy' | 'joy'; outfit?: string };
const CASES: Case[] = [
  { label: 'IDLE', pose: 'IDLE' }, { label: 'SIT', pose: 'SIT' }, { label: 'COOK', pose: 'COOK' }, { label: 'COOK drip', pose: 'COOK', recipe: 'drip' },
  { label: 'YOGA', pose: 'YOGA' }, { label: 'READ', pose: 'READ' }, { label: 'WORK', pose: 'WORK' }, { label: 'MIX', pose: 'MIX' },
  { label: 'EAT pasta', pose: 'EAT', mealId: 'pasta' }, { label: 'EAT drip', pose: 'EAT', mealId: 'drip' }, { label: 'SIP', pose: 'EAT', mealId: 'cocktail:sunset' }, { label: 'SNACK', pose: 'EAT', mealId: 'snack:marshmallow' },
  { label: 'LOYLY', pose: 'LOYLY' }, { label: 'ROAST', pose: 'ROAST' }, { label: 'FISH', pose: 'FISH' }, { label: 'WEAVE', pose: 'WEAVE' },
  { label: 'WRITE', pose: 'WRITE' }, { label: 'MEDITATE', pose: 'MEDITATE' }, { label: 'GRILL', pose: 'GRILL' }, { label: 'UKE', pose: 'UKE', mealId: 'uke:aloha' },
  { label: 'FOOTBATH', pose: 'FOOTBATH' }, { label: 'PHOTO v', pose: 'PHOTO', mealId: 'photo:v' }, { label: 'PHOTO heart', pose: 'PHOTO', mealId: 'photo:heart' }, { label: 'PHOTO wink', pose: 'PHOTO', mealId: 'photo:wink' },
  { label: 'ACT shower', pose: 'ACT', mealId: 'act:shower' }, { label: 'ACT look', pose: 'ACT', mealId: 'act:look' }, { label: 'ACT hug', pose: 'ACT', mealId: 'act:hug' }, { label: 'ACT crouch', pose: 'ACT', mealId: 'act:crouch' },
  { label: 'ACT dance', pose: 'ACT', mealId: 'act:dance' }, { label: 'ACT drink', pose: 'ACT', mealId: 'act:drink' }, { label: 'ACT decorate', pose: 'ACT', mealId: 'act:decorate' }, { label: 'ACT throw', pose: 'ACT', mealId: 'act:throw' },
  { label: 'SOC wave', pose: 'SOCIAL', social: 'wave' }, { label: 'SOC highfive', pose: 'SOCIAL', social: 'highfive' }, { label: 'SOC hug', pose: 'SOCIAL', social: 'hug' }, { label: 'SOC photo', pose: 'SOCIAL', social: 'photo' },
];

/** ?bangs=all — every fringe side by side. */
const BANG_CASES: Case[] = ['antenna', 'straight', 'side', 'see', 'perm', 'part55', 'slick', 'none'].map(b => ({ label: b, pose: 'IDLE' as PoseType, bangs: b }));

/** ?faces=1 — expressions side by side. */
const FACE_CASES: Case[] = [
  { label: 'default', pose: 'IDLE' }, { label: 'happy', pose: 'IDLE', mood: 'happy' }, { label: 'yummy', pose: 'EAT', mealId: 'pancake', mood: 'yummy' },
  { label: 'joy', pose: 'IDLE', mood: 'joy' }, { label: 'excited', pose: 'IDLE', mood: 'excited' }, { label: 'sauna', pose: 'IDLE', mood: 'bliss', outfit: 'WHITE_TOWEL_WRAP' },
  { label: 'meditate', pose: 'MEDITATE' }, { label: 'tube', pose: 'IDLE', mood: 'happy', outfit: 'SKY_BIKINI_SKIRT' },
];

const base: AvatarState = {
  id: 'lab', gender: 'FEMALE', skinTone: 'TONE1', outfit: 'LAVENDER_CARDIGAN', shoes: 'CREAM_FLUFFY_BOOTS', hairstyle: 'LONG', blush: 'SOFT_PINK',
  accessories: ['RIBBON_BOW', 'HEADPHONES_NECK'], position: [0, 0, 0], rotation: [0, 0, 0], pose: 'IDLE',
};

function Cell({ c, x, rowY, outfit, yaw }: { c: Case; x: number; rowY: number; outfit: string; yaw: number }) {
  const ref = useRef<THREE.Group>(null);
  const avatar = useMemo(() => ({ ...base, accessories: c.acc ?? (new URLSearchParams(window.location.search).get('acc') ? new URLSearchParams(window.location.search).get('acc')!.split(',') : new URLSearchParams(window.location.search).get('lei') ? ['RIBBON_BOW', 'FLOWER_LEI'] : base.accessories), outfit: (c.outfit ?? new URLSearchParams(window.location.search).get('outfit') ?? outfit) as AvatarState['outfit'], top: new URLSearchParams(window.location.search).get('top') ?? undefined, bottom: new URLSearchParams(window.location.search).get('bottom') ?? undefined, hairstyle: (new URLSearchParams(window.location.search).get('hair') ?? base.hairstyle) as AvatarState['hairstyle'], shoes: 'RED_CANVAS' as AvatarState['shoes'], face: { bangs: (c.bangs ?? new URLSearchParams(window.location.search).get('bangs') ?? undefined) as any }, pose: c.pose, position: [x, c.y ?? 0, 0] as [number, number, number], rotation: [0, yaw, 0] as [number, number, number] }), [c, x, outfit, yaw]);
  // Rows are stacked vertically by a parent group so each Player still stands on y = 0 locally.
  return <group position={[0, rowY, 0]}>
    <Player avatar={avatar} playerRef={ref} eyeMood={c.mood} mealId={c.mealId} socialKind={c.social} cookingRecipe={c.recipe} getGroundY={() => 0} umbrella={!!new URLSearchParams(window.location.search).get('umb')} />
    <Text position={[x, 1.75, 0]} fontSize={0.18} color="#203040" anchorX="center">{c.label}</Text>
  </group>;
}

/** ?nap=1 — lying in the palm hammock, with a lei, from three angles. */
function NapLab({ outfit }: { outfit: string }) {
  const ref = useRef<THREE.Group>(null);
  const avatar = useMemo(() => ({ ...base, accessories: ['RIBBON_BOW', 'FLOWER_LEI'], outfit: outfit as AvatarState['outfit'], pose: 'NAP' as PoseType, position: [0.72, 0.6, 0] as [number, number, number], rotation: [0, Math.PI / 2, 0] as [number, number, number] }), [outfit]);
  return <Canvas camera={{ position: [0, 2.6, 3.4], fov: 40 }}>
    <ambientLight intensity={0.9} /><directionalLight position={[5, 10, 8]} intensity={1.2} />
    <ScenicItem kind="palm_hammock" />
    <Player avatar={avatar} playerRef={ref} eyeMood="sleep" getGroundY={() => 0} />
    <OrbitControls target={[0, 0.6, 0]} />
  </Canvas>;
}

export default function PoseLab() {
  if (new URLSearchParams(window.location.search).get('nap')) return <div style={{ position: 'fixed', inset: 0, background: '#e9efe9' }}><KeyboardControls map={[{ name: 'forward', keys: ['ArrowUp'] }]}><NapLab outfit="LAVENDER_CARDIGAN" /></KeyboardControls></div>;
  const faces = !!new URLSearchParams(window.location.search).get('faces');
  const [outfit, setOutfit] = useState('LAVENDER_CARDIGAN');
  const [yaw, setYaw] = useState(Number(new URLSearchParams(window.location.search).get('yaw') ?? 0));
  const cols = 6;
  // ?only=IDLE,SIT  ?zoom=150  ?cy=1.1 — look closely at a few poses.
  const qp = new URLSearchParams(window.location.search);
  const only = qp.get('only')?.split(',');
  const zoomQ = qp.get('zoom') ? Number(qp.get('zoom')) : null;
  const cy = qp.get('cy') ? Number(qp.get('cy')) : null;
  const cx = qp.get('cx') ? Number(qp.get('cx')) : 0;
  return <div style={{ position: 'fixed', inset: 0, background: '#e9efe9' }}>
    <div style={{ position: 'absolute', zIndex: 2, top: 8, left: 8, display: 'flex', gap: 6, flexWrap: 'wrap', maxWidth: '96vw' }}>
      <select value={outfit} onChange={e => setOutfit(e.target.value)} aria-label="outfit">{AVATAR_OUTFITS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((y, i) => <button key={i} onClick={() => setYaw(y)} style={{ background: yaw === y ? '#2f6f57' : '#fff', color: yaw === y ? '#fff' : '#000', borderRadius: 6, padding: '2px 8px' }}>{['front', 'right', 'back', 'left'][i]}</button>)}
    </div>
    <KeyboardControls map={[{ name: 'forward', keys: ['ArrowUp'] }, { name: 'backward', keys: ['ArrowDown'] }, { name: 'left', keys: ['ArrowLeft'] }, { name: 'right', keys: ['ArrowRight'] }, { name: 'jump', keys: ['Space'] }]}>
      <Canvas orthographic camera={{ position: cy !== null ? [cx, cy, 30] : faces ? [0, 1.25, 30] : [0, -6, 30], zoom: zoomQ ?? (faces ? 150 : 42) }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 10, 8]} intensity={1.2} />
        {(qp.get('outfits') ? AVATAR_OUTFITS.map(o => ({ label: o.id, pose: (qp.get('pose') ?? 'EAT') as PoseType, mealId: qp.get('meal') ?? 'drip', outfit: o.id })).filter(c => qp.get('outfits') === 'all' || qp.get('outfits')!.split(',').includes(c.label)) : qp.get('bangs') === 'all' ? BANG_CASES : faces ? FACE_CASES : CASES).filter(c => !only || only.includes(c.label)).map((c, i) => <Cell key={c.label} c={c} x={(i % cols - (cols - 1) / 2) * 1.6} rowY={-Math.floor(i / cols) * 2.3} outfit={outfit} yaw={yaw} />)}
        <OrbitControls target={cy !== null ? [cx, cy, 0] : faces ? [0, 1.25, 0] : [0, -6, 0]} />
      </Canvas>
    </KeyboardControls>
  </div>;
}
