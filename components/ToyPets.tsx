import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/**
 * Pets in the "minimal soft toy" style (design/style-concepts/16): smooth matte vinyl shapes,
 * a big round head on a small rounded body, stubby legs, tiny bead eyes, a little nose and a
 * "ω" mouth. One builder covers every species; each spec only sets colours and parts.
 * Models face +z and stand on y = 0. Gentle idle: breathing, blinking, head tilt, tail wag.
 */

type Ears = 'floppy' | 'longFloppy' | 'cat' | 'pointy' | 'round' | 'none';
type Tail = 'puff' | 'thin' | 'curl' | 'cat' | 'none';

interface ToySpec {
  body: string;           // main colour
  muzzle?: string;        // lighter snout / face patch
  ear?: string;           // ear colour (defaults to body)
  ears: Ears;
  tail: Tail;
  long?: boolean;         // dachshund-style long body
  fluffyHead?: boolean;   // bichon / poodle cloud head
  patch?: string;         // a coloured patch on the head and back (calico cat)
  bow?: string;           // ribbon colour on top of the head
  whiskers?: boolean;
  happyEyes?: boolean;    // ^ ^ closed smiling eyes
  upright?: boolean;      // sits up on hind legs (quokka)
  nose?: string;
}

export const TOY_PET_SPECS: Record<string, ToySpec> = {
  Maltese:    { body: '#fbfaf7', ear: '#f4f1ea', ears: 'longFloppy', tail: 'puff', bow: '#ff9fb4' },
  Dachshund:  { body: '#8b5a3c', muzzle: '#d9a877', ear: '#5e3a26', ears: 'longFloppy', tail: 'thin', long: true },
  Cocker:     { body: '#efc27f', muzzle: '#fbe3bb', ear: '#e3ae63', ears: 'longFloppy', tail: 'puff' },
  Bichon:     { body: '#fdfcf9', ears: 'none', tail: 'puff', fluffyHead: true },
  Poodle:     { body: '#e9a978', ears: 'floppy', tail: 'puff', fluffyHead: true },
  Shiba:      { body: '#e59a52', muzzle: '#fbeedd', ears: 'pointy', tail: 'curl' },
  ShihTzu:    { body: '#fbf6ee', patch: '#b98a5e', ear: '#b98a5e', ears: 'longFloppy', tail: 'puff', bow: '#ffd86b' },
  Chihuahua:  { body: '#e8c49a', muzzle: '#fbecd8', ears: 'pointy', tail: 'thin' },
  CheeseCat:  { body: '#fbf3e6', patch: '#f2b36d', ears: 'cat', tail: 'cat', whiskers: true, nose: '#ff9aa8' },
  SpottedCat: { body: '#f5f5f3', patch: '#a9adb3', ears: 'cat', tail: 'cat', whiskers: true, nose: '#ff9aa8' },
  Koala:      { body: '#b8bcc4', muzzle: '#e9ebee', ears: 'round', tail: 'none', nose: '#4a4a52' },
  Quokka:     { body: '#9b6b47', muzzle: '#c99a73', ears: 'round', tail: 'thin', upright: true, happyEyes: true },
};
export const TOY_PET_TYPES = Object.keys(TOY_PET_SPECS);

const mat = (color: string) => <meshStandardMaterial color={color} roughness={0.85} metalness={0} />;

export function ToyPet({ type }: { type: string }) {
  const spec = TOY_PET_SPECS[type] ?? TOY_PET_SPECS.Maltese;
  const phase = useMemo(() => Math.random() * 10, []);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 2.2) * 0.02;
    if (head.current) head.current.rotation.set(Math.sin(t * 0.5) * 0.04, Math.sin(t * 0.33) * 0.22, Math.sin(t * 0.7) * 0.08);
    if (tail.current) tail.current.rotation.y = Math.sin(t * 6) * 0.4;
    const blink = (t % 4) < 0.12 ? 0.15 : 1;
    eyes.current.forEach(e => { if (e) e.scale.y = blink; });
  });

  const ear = spec.ear ?? spec.body;
  const bodyLen = spec.long ? 0.5 : 0.3;
  const headY = spec.upright ? 0.5 : 0.36;
  const headZ = spec.upright ? 0.02 : bodyLen / 2 + 0.02;
  const headR = spec.fluffyHead ? 0.2 : 0.18;

  return <group>
    <group ref={body}>
      {/* Body: a soft rounded capsule (upright for the quokka) */}
      {spec.upright
        ? <mesh position={[0, 0.22, 0]} scale={[1, 1.15, 0.9]} castShadow><sphereGeometry args={[0.17, 24, 18]} />{mat(spec.body)}</mesh>
        : <mesh position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.13, bodyLen - 0.12, 8, 18]} />{mat(spec.body)}</mesh>}
      {spec.upright && spec.muzzle && <mesh position={[0, 0.2, 0.1]} scale={[0.8, 1, 0.5]}><sphereGeometry args={[0.12, 18, 12]} />{mat(spec.muzzle)}</mesh>}
      {spec.patch && !spec.upright && <mesh position={[0.04, 0.27, -0.04]} scale={[1, 0.45, 1.1]}><sphereGeometry args={[0.1, 16, 10]} />{mat(spec.patch)}</mesh>}
      {/* Stubby legs */}
      {(spec.upright
        ? [[-0.08, 0.05], [0.08, 0.05]]
        : [[-0.08, bodyLen / 2 - 0.04], [0.08, bodyLen / 2 - 0.04], [-0.08, -bodyLen / 2 + 0.05], [0.08, -bodyLen / 2 + 0.05]]
      ).map(([x, z], i) => <mesh key={i} position={[x, 0.05, z]} castShadow><capsuleGeometry args={[0.045, 0.04, 6, 12]} />{mat(spec.body)}</mesh>)}
      {/* Little paws held together in front (upright) */}
      {spec.upright && [-1, 1].map(s => <mesh key={s} position={[s * 0.04, 0.27, 0.15]}><sphereGeometry args={[0.035, 12, 10]} />{mat(spec.body)}</mesh>)}
      {/* Tail */}
      <group ref={tail} position={[0, spec.upright ? 0.12 : 0.22, spec.upright ? -0.15 : -bodyLen / 2 - 0.06]}>
        {spec.tail === 'puff' && <mesh><sphereGeometry args={[0.06, 14, 10]} />{mat(spec.body)}</mesh>}
        {spec.tail === 'thin' && <mesh position={[0, 0.05, -0.03]} rotation={[-0.7, 0, 0]}><capsuleGeometry args={[0.022, 0.1, 6, 10]} />{mat(spec.long ? spec.body : spec.body)}</mesh>}
        {spec.tail === 'curl' && <mesh position={[0, 0.07, 0.02]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.055, 0.03, 10, 18, Math.PI * 1.5]} />{mat(spec.body)}</mesh>}
        {spec.tail === 'cat' && <mesh position={[0, 0.12, -0.03]} rotation={[-0.25, 0, 0]}><capsuleGeometry args={[0.025, 0.2, 6, 10]} />{mat(spec.patch ?? spec.body)}</mesh>}
      </group>
    </group>

    {/* Head */}
    <group ref={head} position={[0, headY, headZ]}>
      <mesh castShadow><sphereGeometry args={[headR, 28, 20]} />{mat(spec.body)}</mesh>
      {spec.fluffyHead && Array.from({ length: 10 }, (_, i) => { const a = i * 0.63; return <mesh key={i} position={[Math.cos(a) * headR * 0.85, 0.06 + Math.sin(a) * headR * 0.7, -0.03]}><sphereGeometry args={[headR * 0.42, 12, 10]} />{mat(spec.body)}</mesh>; })}
      {spec.patch && <mesh position={[headR * 0.55, headR * 0.45, 0.02]} scale={[1, 0.8, 0.7]}><sphereGeometry args={[headR * 0.55, 16, 12]} />{mat(spec.patch)}</mesh>}
      {spec.muzzle && <mesh position={[0, -0.05, headR * 0.82]} scale={[1.2, 0.85, 0.6]}><sphereGeometry args={[0.065, 16, 12]} />{mat(spec.muzzle)}</mesh>}

      {/* Ears */}
      {spec.ears === 'longFloppy' && [-1, 1].map(s => <mesh key={s} position={[s * headR * 0.95, -0.02, 0]} rotation={[0, 0, s * 0.15]} scale={[0.45, 1, 0.75]} castShadow><sphereGeometry args={[0.11, 16, 12]} />{mat(ear)}</mesh>)}
      {spec.ears === 'floppy' && [-1, 1].map(s => <mesh key={s} position={[s * headR * 0.92, 0.04, 0]} scale={[0.5, 0.85, 0.7]}><sphereGeometry args={[0.08, 14, 10]} />{mat(ear)}</mesh>)}
      {(spec.ears === 'cat' || spec.ears === 'pointy') && [-1, 1].map(s => <group key={s} position={[s * headR * 0.55, headR * 0.82, 0]} rotation={[0, 0, s * -0.3]}>
        <mesh scale={[1, 1, 0.6]}><coneGeometry args={[0.065, 0.12, 14]} />{mat(spec.ears === 'cat' && spec.patch && s > 0 ? spec.patch : spec.body)}</mesh>
        <mesh position={[0, -0.005, 0.02]} scale={[0.6, 0.7, 0.3]}><coneGeometry args={[0.065, 0.12, 14]} />{mat(spec.ears === 'cat' ? '#ffc1cc' : (spec.muzzle ?? spec.body))}</mesh>
      </group>)}
      {spec.ears === 'round' && [-1, 1].map(s => <group key={s} position={[s * headR * 0.72, headR * 0.72, -0.01]}>
        <mesh scale={[1, 1, 0.6]}><sphereGeometry args={[0.06, 14, 10]} />{mat(spec.body)}</mesh>
        <mesh position={[0, 0, 0.02]} scale={[0.6, 0.6, 0.3]}><sphereGeometry args={[0.06, 12, 8]} />{mat(spec.muzzle ?? '#e9c9a6')}</mesh>
      </group>)}
      {spec.bow && <group position={[0, headR * 0.98, 0.02]}>
        {[-1, 1].map(s => <mesh key={s} position={[s * 0.04, 0, 0]} rotation={[0, 0, s * 0.4]} scale={[1.1, 0.7, 0.5]}><sphereGeometry args={[0.04, 12, 10]} />{mat(spec.bow!)}</mesh>)}
        <mesh><sphereGeometry args={[0.02, 10, 8]} />{mat(spec.bow)}</mesh>
      </group>}

      {/* Face: tiny bead eyes, nose and a little ω mouth */}
      <group position={[0, 0, headR * 0.9]}>
        {[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) eyes.current[i] = el; }} position={[s * 0.065, 0.025, 0.02]}>
          {spec.happyEyes
            ? <mesh rotation={[0, 0, 0]}><torusGeometry args={[0.016, 0.005, 6, 12, Math.PI]} /><meshBasicMaterial color="#1f1b18" /></mesh>
            : <mesh><sphereGeometry args={[0.019, 12, 10]} /><meshBasicMaterial color="#1f1b18" /></mesh>}
        </group>)}
        <mesh position={[0, -0.02, spec.muzzle ? 0.075 : 0.035]} scale={[1.25, 0.9, 1]}><sphereGeometry args={[0.014, 10, 8]} /><meshBasicMaterial color={spec.nose ?? '#2a1f1a'} /></mesh>
        <group position={[0, -0.045, spec.muzzle ? 0.068 : 0.03]}>{[-1, 1].map(s => <mesh key={s} position={[s * 0.009, 0, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.009, 0.0025, 6, 12, Math.PI]} /><meshBasicMaterial color="#2a1f1a" /></mesh>)}</group>
        {spec.whiskers && [-1, 1].flatMap(s => [0, 1].map(k => <mesh key={`${s}${k}`} position={[s * 0.1, -0.025 - k * 0.018, 0.0]} rotation={[0, 0, s * (k ? -0.12 : 0.12)]}><boxGeometry args={[0.05, 0.004, 0.003]} /><meshBasicMaterial color="#3a302a" /></mesh>))}
      </group>
    </group>
  </group>;
}

/** Green sea turtle as a soft toy: domed shell, pale head and flippers. */
export function ToyTurtle() {
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group[]>([]);
  const phase = useMemo(() => Math.random() * 10, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (head.current) head.current.rotation.set(Math.sin(t * 0.6) * 0.08, Math.sin(t * 0.3) * 0.3, 0);
    const blink = (t % 4.4) < 0.14 ? 0.15 : 1;
    eyes.current.forEach(e => { if (e) e.scale.y = blink; });
  });
  return <group>
    <mesh position={[0, 0.12, 0]} scale={[1, 0.7, 1.1]} castShadow><sphereGeometry args={[0.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat('#7fae7a')}</mesh>
    <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.1, 1]}><cylinderGeometry args={[0.2, 0.19, 0.04, 24]} />{mat('#cfe3b0')}</mesh>
    {[[-0.15, 0.12], [0.15, 0.12], [-0.13, -0.13], [0.13, -0.13]].map(([x, z], i) => <mesh key={i} position={[x, 0.07, z]} rotation={[0, x > 0 ? -0.5 : 0.5, 0]} scale={[1.3, 0.5, 0.8]}><sphereGeometry args={[0.06, 12, 10]} />{mat('#cfe8a6')}</mesh>)}
    <group ref={head} position={[0, 0.16, 0.24]}>
      <mesh castShadow><sphereGeometry args={[0.1, 20, 16]} />{mat('#cfe8a6')}</mesh>
      {[-1, 1].map((s, i) => <group key={s} ref={el => { if (el) eyes.current[i] = el; }} position={[s * 0.045, 0.02, 0.088]}><mesh><sphereGeometry args={[0.014, 10, 8]} /><meshBasicMaterial color="#1f1b18" /></mesh></group>)}
      <group position={[0, -0.015, 0.098]}>{[-1, 1].map(s => <mesh key={s} position={[s * 0.008, 0, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.008, 0.0022, 6, 12, Math.PI]} /><meshBasicMaterial color="#2a1f1a" /></mesh>)}</group>
    </group>
  </group>;
}
