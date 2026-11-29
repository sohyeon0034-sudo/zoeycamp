import React from 'react';
import { LegMode, SoftBoxGeometry } from './CharacterFit';

/**
 * Small cute accents layered on top of each outfit (torso-centred coordinates:
 * y=0 is the torso centre, the hip is at -0.25, the neckline at +0.25, the front at z≈0.11–0.14).
 */

function Bow({ position, color, size = 1 }: { position: [number, number, number]; color: string; size?: number }) {
  return <group position={position} scale={size}>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.028, 0, 0]} rotation={[0, 0, s * -Math.PI / 2]} scale={[1, 1, 0.45]}><coneGeometry args={[0.024, 0.05, 12]} /><meshToonMaterial color={color} /></mesh>)}
    <mesh scale={[1, 1, 0.7]}><sphereGeometry args={[0.013, 10, 8]} /><meshToonMaterial color={color} /></mesh>
    {[-1, 1].map(s => <mesh key={`t${s}`} position={[s * 0.012, -0.03, 0]} rotation={[0, 0, s * 0.35]}><boxGeometry args={[0.012, 0.04, 0.006]} /><meshToonMaterial color={color} /></mesh>)}
  </group>;
}

/** Round "peter pan" collar flaps at the neckline. */
function Collar({ z, color }: { z: number; color: string }) {
  return <group position={[0, 0.215, z]}>
    {[-1, 1].map(s => <mesh key={s} position={[s * 0.048, 0, 0]} rotation={[0, 0, s * -0.25]} scale={[1.2, 0.75, 0.3]}><sphereGeometry args={[0.045, 14, 10]} /><meshToonMaterial color={color} /></mesh>)}
  </group>;
}

function Buttons({ z, color, ys }: { z: number; color: string; ys: number[] }) {
  return <group>{ys.map(y => <mesh key={y} position={[0, y, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.011, 0.011, 0.008, 10]} /><meshToonMaterial color={color} /></mesh>)}</group>;
}

/** A row of little scallops along a horizontal edge (front and sides). */
function Ruffle({ y, z, width, color, r = 0.022 }: { y: number; z: number; width: number; color: string; r?: number }) {
  const n = Math.max(3, Math.round(width / (r * 1.7)));
  return <group>{Array.from({ length: n }, (_, i) => <mesh key={i} position={[-width / 2 + (i + 0.5) * (width / n), y, z]} scale={[1, 0.8, 0.5]}>
    <sphereGeometry args={[r, 8, 6]} /><meshToonMaterial color={color} />
  </mesh>)}</group>;
}

function Dots({ z, color, points }: { z: number; color: string; points: Array<[number, number]> }) {
  return <group>{points.map(([x, y], i) => <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.014, 0.014, 0.004, 12]} /><meshBasicMaterial color={color} /></mesh>)}</group>;
}

function Daisy({ position, size = 1 }: { position: [number, number, number]; size?: number }) {
  return <group position={position} scale={size}>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI / 3) * 0.018, Math.sin(i * Math.PI / 3) * 0.018, 0]} scale={[1, 1, 0.35]}><sphereGeometry args={[0.012, 8, 6]} /><meshToonMaterial color="#ffffff" /></mesh>)}
    <mesh position={[0, 0, 0.004]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.011, 8, 6]} /><meshToonMaterial color="#ffc93c" /></mesh>
  </group>;
}

function Pocket({ position, w, h, color }: { position: [number, number, number]; w: number; h: number; color: string }) {
  return <mesh position={position}><SoftBoxGeometry args={[w, h, 0.012]} /><meshToonMaterial color={color} polygonOffset polygonOffsetFactor={-2} /></mesh>;
}

export default function OutfitDetails({ outfit, legs }: { outfit: string; legs: LegMode }) {
  const standing = legs === 'standing';
  switch (outfit) {
    case 'GREEN_ONEPIECE': return <group>
      <Bow position={[0, -0.04, 0.148]} color="#ffffff" />
      {standing && <Ruffle y={-0.44} z={0.15} width={0.4} color="#7fd05a" />}
      <Daisy position={[-0.09, 0.12, 0.146]} size={0.8} />
    </group>;
    case 'PINK_BIKINI': return <group>
      <Ruffle y={0.022} z={0.133} width={0.37} color="#ffc4d6" r={0.02} />
      <Bow position={[0, 0.1, 0.136]} color="#ff4f9a" size={0.8} />
    </group>;
    case 'SKY_BIKINI_SKIRT': return <group>
      <Bow position={[0, 0.1, 0.136]} color="#ffffff" size={0.8} />
      {standing && <Dots z={0.141} color="#ffffff" points={[[-0.11, -0.17], [0, -0.2], [0.11, -0.17], [-0.06, -0.27], [0.06, -0.27]]} />}
    </group>;
    case 'PURPLE_BIKINI_GRADIENT_SKIRT': return <group>
      <Ruffle y={0.022} z={0.133} width={0.37} color="#b89cff" r={0.02} />
      <Bow position={[0, 0.1, 0.136]} color="#e6dcff" size={0.8} />
    </group>;
    case 'JEANS_BLOUSE': return <group>
      <Collar z={0.112} color="#dceeff" />
      <Bow position={[0, 0.17, 0.135]} color="#e85d75" size={0.85} />
      <Buttons z={0.113} color="#cfd8e3" ys={[0.06, -0.04, -0.14]} />
    </group>;
    case 'WHITE_SHIRT_JEANS': return <group>
      <Collar z={0.112} color="#ffffff" />
      <Buttons z={0.113} color="#b9c4cf" ys={[0.12, 0.02, -0.08, -0.18]} />
      <Pocket position={[0.09, 0.1, 0.114]} w={0.07} h={0.06} color="#f2f4f7" />
    </group>;
    case 'YELLOW_SHORTS': return <group>
      <Daisy position={[0.08, 0.1, 0.116]} size={1.1} />
    </group>;
    case 'NAVY_HOODIE':
    case 'GREY_HOODIE': {
      const accent = outfit === 'NAVY_HOODIE' ? '#2c3a9e' : '#d5dadf';
      const cord = outfit === 'NAVY_HOODIE' ? '#f4f4f4' : '#7b8794';
      return <group>
        <Pocket position={[0, -0.12, 0.114]} w={0.22} h={0.1} color={accent} />
        {[-1, 1].map(s => <group key={s} position={[s * 0.04, 0.16, 0.115]}>
          <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.005, 0.005, 0.1, 6]} /><meshToonMaterial color={cord} /></mesh>
          <mesh position={[0, -0.105, 0]}><sphereGeometry args={[0.011, 8, 6]} /><meshToonMaterial color={cord} /></mesh>
        </group>)}
      </group>;
    }
    case 'GPP_HOODIE': return <group>
      <Pocket position={[0, -0.13, 0.144]} w={0.24} h={0.1} color="#adb3b9" />
      {[-1, 1].map(s => <group key={s} position={[s * 0.04, 0.2, 0.145]}>
        <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.005, 0.005, 0.1, 6]} /><meshToonMaterial color="#f4f4f4" /></mesh>
        <mesh position={[0, -0.105, 0]}><cylinderGeometry args={[0.008, 0.008, 0.018, 8]} /><meshToonMaterial color="#c9ced3" /></mesh>
      </group>)}
    </group>;
    case 'YELLOW_RAINCOAT': return <group>
      <Collar z={0.142} color="#f6c453" />
      {standing && [-1, 1].map(s => <Pocket key={s} position={[s * 0.12, -0.2, 0.144]} w={0.09} h={0.08} color="#f6c453" />)}
    </group>;
    case 'WHITE_SPA_ROBE': return <group>
      <Daisy position={[0.12, 0.1, 0.143]} size={0.7} />
    </group>;
    case 'BLACK_SUIT': return <group>
      <Bow position={[0, 0.2, 0.118]} color="#111111" size={0.9} />
    </group>;
    default: return null;
  }
}
