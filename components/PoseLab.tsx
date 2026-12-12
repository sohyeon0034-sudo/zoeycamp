import React, { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { KeyboardControls, OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Player } from './GameCanvas';
import type { SocialKind } from './GameCanvas';
import { AvatarState, PoseType } from '../types';
import { AVATAR_OUTFITS } from '../constants';

/**
 * Debug page (#poselab): every pose side by side with the same outfit, to inspect arms and joints.
 * Not part of the game; open /zoeycamp/#poselab.
 */
type Case = { label: string; pose: PoseType; mealId?: string; social?: SocialKind; recipe?: string; y?: number };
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

const base: AvatarState = {
  id: 'lab', gender: 'FEMALE', skinTone: 'TONE1', outfit: 'LAVENDER_CARDIGAN', shoes: 'CREAM_FLUFFY_BOOTS', hairstyle: 'LONG', blush: 'SOFT_PINK',
  accessories: ['RIBBON_BOW', 'HEADPHONES_NECK'], position: [0, 0, 0], rotation: [0, 0, 0], pose: 'IDLE',
};

function Cell({ c, x, rowY, outfit, yaw }: { c: Case; x: number; rowY: number; outfit: string; yaw: number }) {
  const ref = useRef<THREE.Group>(null);
  const avatar = useMemo(() => ({ ...base, outfit: outfit as AvatarState['outfit'], pose: c.pose, position: [x, c.y ?? 0, 0] as [number, number, number], rotation: [0, yaw, 0] as [number, number, number] }), [c, x, outfit, yaw]);
  // Rows are stacked vertically by a parent group so each Player still stands on y = 0 locally.
  return <group position={[0, rowY, 0]}>
    <Player avatar={avatar} playerRef={ref} mealId={c.mealId} socialKind={c.social} cookingRecipe={c.recipe} getGroundY={() => 0} />
    <Text position={[x, 1.75, 0]} fontSize={0.18} color="#203040" anchorX="center">{c.label}</Text>
  </group>;
}

export default function PoseLab() {
  const [outfit, setOutfit] = useState('LAVENDER_CARDIGAN');
  const [yaw, setYaw] = useState(0);
  const cols = 6;
  return <div style={{ position: 'fixed', inset: 0, background: '#e9efe9' }}>
    <div style={{ position: 'absolute', zIndex: 2, top: 8, left: 8, display: 'flex', gap: 6, flexWrap: 'wrap', maxWidth: '96vw' }}>
      <select value={outfit} onChange={e => setOutfit(e.target.value)} aria-label="outfit">{AVATAR_OUTFITS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((y, i) => <button key={i} onClick={() => setYaw(y)} style={{ background: yaw === y ? '#2f6f57' : '#fff', color: yaw === y ? '#fff' : '#000', borderRadius: 6, padding: '2px 8px' }}>{['front', 'right', 'back', 'left'][i]}</button>)}
    </div>
    <KeyboardControls map={[{ name: 'forward', keys: ['ArrowUp'] }, { name: 'backward', keys: ['ArrowDown'] }, { name: 'left', keys: ['ArrowLeft'] }, { name: 'right', keys: ['ArrowRight'] }, { name: 'jump', keys: ['Space'] }]}>
      <Canvas orthographic camera={{ position: [0, -6, 30], zoom: 42 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 10, 8]} intensity={1.2} />
        {CASES.map((c, i) => <Cell key={c.label} c={c} x={(i % cols - (cols - 1) / 2) * 1.6} rowY={-Math.floor(i / cols) * 2.3} outfit={outfit} yaw={yaw} />)}
        <OrbitControls target={[0, -6, 0]} />
      </Canvas>
    </KeyboardControls>
  </div>;
}
