import { Bicycle, MovementControls } from './MovementActivities';
import CoastalItem, { COASTAL_ITEM_IDS } from './CoastalItems';
import LivingTent from './LivingTent';
import SpaOutfit from './character/SpaOutfit';
import CookingBubble from './CookingBubble';
import { RetreatModel } from './RetreatModels';
import { ACTIVITY_ITEMS } from '../services/retreatActivities';
import { SoftBoxGeometry, ShellNecklace } from './character/CharacterFit';
import { RainShelter, FlowerLei, IslandDock, BaliItem, BALI_ITEM_IDS, ISLAND_LIGHT_IDS } from './IslandExtras';
import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls, KeyboardControls, Cloud, Stars, OrbitControls, useCursor, Billboard, Grid, Text, RoundedBox, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { GameState, WeatherType, TimeOfDay, GameItem, PetState, AvatarState, ItemCategory, FloorType, WaterTheme, TentState, TentSize } from '../types';
import { generatePetThought } from '../services/geminiService';
import { DoorOpen } from 'lucide-react';

// --- Constants ---
const MOVEMENT_SPEED = 4;
const ISLAND_RADIUS = 22;
const ISLAND_TOP_Y = 0;
const ISLAND_HEIGHT = 0.6;
const ISLAND_CENTER_HEIGHT = 1.0;
const ISLAND_EDGE_HEIGHT = 1.0;
const ISLAND_CENTER_RADIUS = 0.8;
const ISLAND_EDGE_RADIUS = 1.0;
const ISLAND_EDGE_Y_OFFSET = ISLAND_EDGE_HEIGHT - ISLAND_CENTER_HEIGHT;
const PET_GROUND_OFFSET = 0;
const TREE_GROUND_OFFSET = 0;

const getItemGroundOffset = (itemId: string) => {
    if (itemId.startsWith('tree_') || itemId === 'mini_tree') return TREE_GROUND_OFFSET;
    return 0;
};

const getIslandSurfaceY = (x: number, z: number) => {
    const r = Math.sqrt(x * x + z * z);
    const t = Math.min(r / ISLAND_RADIUS, 1);
    const blend = THREE.MathUtils.smoothstep(t, ISLAND_CENTER_RADIUS, ISLAND_EDGE_RADIUS);
    return ISLAND_TOP_Y + ISLAND_EDGE_Y_OFFSET * blend;
};

const getGroundedPosition = (pos: [number, number, number], extraYOffset = 0): [number, number, number] => {
    const groundY = getIslandSurfaceY(pos[0], pos[2]);
    return [pos[0], pos[1] + groundY + extraYOffset, pos[2]];
};

const getTentScale = (size: TentSize) => (size === 'SMALL' ? 0.8 : (size === 'LARGE' ? 1.2 : 1));
const getTentRadius = (size: TentSize) => 2.1 * getTentScale(size);

const GREETINGS = ["Hi!", "Hello!", "Hey there!", "Yo!", "Nice day!", "Campsite looks great!", "Anyone have snacks?", "Relaxing...", "Good vibes only"];

const PetAutoMover = ({
    pets,
    isEditMode,
    homeRef,
    setGameState
}: {
    pets: PetState[];
    isEditMode: boolean;
    homeRef: React.MutableRefObject<Record<string, [number, number, number]>>;
    setGameState: React.Dispatch<React.SetStateAction<GameState>>;
}) => {
    const targetsRef = useRef<Record<string, [number, number, number]>>({});
    const nextAtRef = useRef<Record<string, number>>({});
    const phaseRef = useRef<Record<string, number>>({});
    const accumRef = useRef(0);

    const lerpAngle = useCallback((a: number, b: number, t: number) => {
        const delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
        return a + delta * t;
    }, []);

    const pickTarget = useCallback((home: [number, number, number]) => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 0.6 + Math.random() * 1.6;
        const x = home[0] + Math.cos(angle) * dist;
        const z = home[2] + Math.sin(angle) * dist;
        const target = new THREE.Vector3(x, 0, z);
        if (target.length() > ISLAND_RADIUS - 1) target.setLength(ISLAND_RADIUS - 1);
        return [target.x, 0, target.z] as [number, number, number];
    }, []);

    useFrame((state, delta) => {
        if (isEditMode || pets.length === 0) return;
        accumRef.current += delta;
        if (accumRef.current < 0.03) return; // smoother updates
        const dt = accumRef.current;
        accumRef.current = 0;
        const now = state.clock.elapsedTime;

        setGameState(prev => {
            let changed = false;
            const nextPets = prev.pets.map(pet => {
                const home = homeRef.current[pet.id] || pet.position;
                let target = targetsRef.current[pet.id];
                if (phaseRef.current[pet.id] === undefined) {
                    phaseRef.current[pet.id] = Math.random() * 1.6;
                }
                const phase = phaseRef.current[pet.id] ?? 0;
                const nextAt = nextAtRef.current[pet.id] ?? phase;

                if (!target || now >= nextAt) {
                    target = pickTarget(home);
                    targetsRef.current[pet.id] = target;
                    nextAtRef.current[pet.id] = now + 3.0 + Math.random() * 3.5 + phase;
                }

                const dx = target[0] - pet.position[0];
                const dz = target[2] - pet.position[2];
                const dist = Math.hypot(dx, dz);
                if (dist < 0.02) return pet;

                const smooth = 1.6;
                const alpha = (1 - Math.exp(-smooth * dt)) * 0.75;
                const nextPos: [number, number, number] = [
                    pet.position[0] + dx * alpha,
                    0,
                    pet.position[2] + dz * alpha
                ];
                const desiredRot = Math.atan2(dx, dz);
                const currentRot = pet.rotation?.[1] ?? desiredRot;
                const rotationY = lerpAngle(currentRot, desiredRot, Math.min(1, alpha * 2.2));
                changed = true;
                const nextRotation: [number, number, number] = [0, rotationY, 0];
                return { ...pet, position: nextPos, rotation: nextRotation };
            });
            return changed ? { ...prev, pets: nextPets } : prev;
        });
    });

    return null;
};
const TABLETOP_ITEM_IDS = new Set([
    'pot',
    'coffee_pot',
    'ramen_pot',
    'camping_burner',
    'spoon_chopsticks',
    'choco_cookie',
    'marshmallow',
    'coffee_cup',
    'first_aid',
    'books',
    'radio',
    'game_console',
    'laptop',
    'candle',
    'lantern',
    'flashlight',
    'plate'
]);

// --- Texture/Pattern Generation Helpers ---
const createPatternTexture = (type: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    if (['MINT_STRIPES', 'SAND_GINGHAM', 'BOTANICAL', 'NAVY_STARS', 'TERRACOTTA'].includes(type)) {
        ctx.fillStyle = type === 'NAVY_STARS' ? '#243e58' : type === 'TERRACOTTA' ? '#efd6bd' : '#f8f1dc';
        ctx.fillRect(0, 0, 512, 512);
        if (type === 'MINT_STRIPES') {
            ctx.fillStyle = '#7db6aa';
            for (let x = 0; x < 512; x += 64) ctx.fillRect(x, 0, 32, 512);
        } else if (type === 'SAND_GINGHAM') {
            ctx.fillStyle = 'rgba(167,133,96,0.35)';
            for (let p = 0; p < 512; p += 64) { ctx.fillRect(p, 0, 32, 512); ctx.fillRect(0, p, 512, 32); }
        } else if (type === 'BOTANICAL') {
            for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
                ctx.save(); ctx.translate(x + 64, y + 64); ctx.rotate(((x + y) / 128 % 2 ? 1 : -1) * 0.4);
                ctx.strokeStyle = '#62816a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(0, -42); ctx.stroke();
                for (let i = -1; i <= 1; i++) for (const side of [-1, 1]) {
                    ctx.fillStyle = side < 0 ? '#8bad87' : '#54775d'; ctx.beginPath(); ctx.ellipse(side * 12, i * 23, 18, 8, side * -0.6, 0, Math.PI * 2); ctx.fill();
                } ctx.restore();
            }
        } else if (type === 'NAVY_STARS') {
            ctx.fillStyle = '#f6d987';
            for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
                ctx.beginPath();
                for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const r = i % 2 ? 8 : 20; const px = x + 64 + Math.cos(a) * r; const py = y + 64 + Math.sin(a) * r; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
                ctx.closePath(); ctx.fill();
            }
        } else {
            for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
                ctx.fillStyle = (x + y) % 256 ? '#b97255' : '#d19771'; ctx.beginPath(); ctx.moveTo(x + 64, y + 20); ctx.lineTo(x + 104, y + 64); ctx.lineTo(x + 64, y + 108); ctx.lineTo(x + 24, y + 64); ctx.closePath(); ctx.fill();
            }
        }
    } else if (type === 'DOTS') {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = 'white';
        for(let i=0; i<20; i++) {
            for(let j=0; j<20; j++) {
                ctx.beginPath();
                ctx.arc(i*30, j*30, 8, 0, Math.PI*2);
                ctx.fill();
            }
        }
    } else if (type === 'HEARTS') {
        ctx.fillStyle = '#ff9ff3';
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = 'white';
        ctx.font = '40px Arial';
        for(let i=0; i<15; i++) {
            for(let j=0; j<15; j++) {
               ctx.fillText('♥', i*40, j*40);
            }
        }
    } else if (type === 'RAINBOW') {
        const grd = ctx.createLinearGradient(0, 0, 512, 512);
        grd.addColorStop(0, "red");
        grd.addColorStop(0.2, "orange");
        grd.addColorStop(0.4, "yellow");
        grd.addColorStop(0.6, "green");
        grd.addColorStop(0.8, "blue");
        grd.addColorStop(1, "purple");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, 512, 512);
    } else if (type === 'YELLOW_STARS') {
        // Yellow background with stars
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = '#fff';
        
        // Draw stars
        const drawStar = (x: number, y: number, radius: number) => {
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const outerRadius = radius;
                const innerRadius = radius * 0.4;
                const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                const nextAngle = ((i + 1) * 4 * Math.PI) / 5 - Math.PI / 2;
                
                const x1 = x + outerRadius * Math.cos(angle);
                const y1 = y + outerRadius * Math.sin(angle);
                const x2 = x + innerRadius * Math.cos(angle + (2 * Math.PI) / 10);
                const y2 = y + innerRadius * Math.sin(angle + (2 * Math.PI) / 10);
                
                if (i === 0) {
                    ctx.moveTo(x1, y1);
                } else {
                    ctx.lineTo(x1, y1);
                }
                ctx.lineTo(x2, y2);
            }
            ctx.closePath();
            ctx.fill();
        };
        
        // Draw 50 stars with better visibility
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const size = Math.random() * 6 + 4;
            drawStar(x, y, size);
        }
    } else if (type === 'KHAKI_OUTDOOR') {
        // Khaki background with outdoor decorations
        ctx.fillStyle = '#c4a747';
        ctx.fillRect(0, 0, 512, 512);
        // Rope pattern
        ctx.strokeStyle = '#8b7355';
        ctx.lineWidth = 2;
        for(let i=0; i<8; i++) {
            ctx.beginPath();
            ctx.moveTo(0, i * 64);
            ctx.quadraticCurveTo(256, i * 64 + 16, 512, i * 64);
            ctx.stroke();
        }
        // Decorative circles (buttons/grommets)
        ctx.fillStyle = '#5d4037';
        for(let i=0; i<12; i++) {
            const x = (i % 4) * 128 + 64;
            const y = Math.floor(i / 4) * 128 + 64;
            ctx.beginPath();
            ctx.arc(x, y, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (type === 'RED') {
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(0, 0, 512, 512);
    } else {
        // Default Orange
        ctx.fillStyle = '#e67e22';
        ctx.fillRect(0, 0, 512, 512);
    }
    
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

const getPatternBaseColor = (pattern: string): string => {
    switch(pattern) {
        case 'ORANGE':
            return '#e67e22';
        case 'YELLOW_STARS':
            return '#ffffff';
        case 'RED':
            return '#e74c3c';
        case 'KHAKI_OUTDOOR':
            return '#c4a747';
        case 'DOTS':
        case 'HEARTS':
        case 'RAINBOW':
        default:
            return 'white';
    }
}

const createWaterTextures = (theme: WaterTheme) => {
    const size = 256;
    const makeCanvas = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        return canvas;
    };
    const palette = theme === WaterTheme.EMERALD
        ? { base: '#3abfae', wave: 'rgba(235,255,250,0.1)' }
        : { base: '#3a98cc', wave: 'rgba(255,255,255,0.1)' };

    const mapCanvas = makeCanvas();
    const mapCtx = mapCanvas.getContext('2d')!;
    mapCtx.fillStyle = palette.base;
    mapCtx.fillRect(0, 0, size, size);

    // Subtle wave lines
    for (let y = 0; y < size; y += 16) {
        mapCtx.beginPath();
        for (let x = 0; x <= size; x += 4) {
            const wave = Math.sin((x / size) * Math.PI * 2 * 2 + y * 0.08) * 2;
            mapCtx.lineTo(x, y + wave);
        }
        mapCtx.strokeStyle = palette.wave;
        mapCtx.lineWidth = 1;
        mapCtx.stroke();
    }

    const bumpCanvas = makeCanvas();
    const bumpCtx = bumpCanvas.getContext('2d')!;
    bumpCtx.fillStyle = '#555';
    bumpCtx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 12) {
        bumpCtx.beginPath();
        for (let x = 0; x <= size; x += 4) {
            const wave = Math.sin((x / size) * Math.PI * 2 * 3 + y * 0.1) * 1.5;
            bumpCtx.lineTo(x, y + wave);
        }
        bumpCtx.strokeStyle = 'rgba(255,255,255,0.28)';
        bumpCtx.lineWidth = 1.1;
        bumpCtx.stroke();
    }

    const map = new THREE.CanvasTexture(mapCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const bump = new THREE.CanvasTexture(bumpCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    map.repeat.set(4, 4);
    bump.repeat.set(6, 6);
    return { map, bump };
};

const createSandTextures = () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f1cf8a';
    ctx.fillRect(0, 0, size, size);

    // Fine grains
    const grainPalette = [
        'rgba(214,171,108,0.28)',
        'rgba(196,146,88,0.3)',
        'rgba(173,123,74,0.32)',
        'rgba(235,197,134,0.22)'
    ];
    for (let i = 0; i < 2600; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        ctx.fillStyle = grainPalette[Math.floor(Math.random() * grainPalette.length)];
        ctx.fillRect(x, y, 1, 1);
    }
    // Micro grains
    for (let i = 0; i < 1800; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const alpha = 0.18 + Math.random() * 0.18;
        ctx.fillStyle = `rgba(176,124,76,${alpha})`;
        ctx.fillRect(x, y, 0.5, 0.5);
    }

    // Slightly larger grains
    for (let i = 0; i < 220; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const w = Math.random() > 0.6 ? 2 : 1;
        const h = Math.random() > 0.6 ? 2 : 1;
        ctx.fillStyle = grainPalette[Math.floor(Math.random() * grainPalette.length)];
        ctx.fillRect(x, y, w, h);
    }

    // Soft dune patches (subtle tan variations)
    for (let i = 0; i < 14; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 10 + Math.random() * 16;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(231,190,124,0.18)');
        grad.addColorStop(1, 'rgba(231,190,124,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    for (let i = 0; i < 10; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 12 + Math.random() * 12;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(196,146,88,0.16)');
        grad.addColorStop(1, 'rgba(196,146,88,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    // Broad tone variation (very soft, larger areas)
    for (let i = 0; i < 8; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 28 + Math.random() * 28;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(226,184,120,0.08)');
        grad.addColorStop(1, 'rgba(226,184,120,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 24 + Math.random() * 24;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, 'rgba(198,148,92,0.07)');
        grad.addColorStop(1, 'rgba(198,148,92,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext('2d')!;
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1200; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const alpha = 0.15 + Math.random() * 0.2;
        bctx.fillStyle = `rgba(255,255,255,${alpha})`;
        bctx.fillRect(x, y, 1, 1);
    }

    const map = new THREE.CanvasTexture(canvas);
    const bump = new THREE.CanvasTexture(bumpCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    map.repeat.set(6, 6);
    bump.repeat.set(8, 8);
    return { map, bump };
};

const WaterPlane = ({ textures, color, roughness, metalness, bumpScale, displacementScale, opacity }: { textures: { map: THREE.Texture; bump: THREE.Texture }; color: string; roughness: number; metalness: number; bumpScale: number; displacementScale: number; opacity: number }) => {
    useFrame((_, delta) => {
        textures.map.offset.x += delta * 0.01;
        textures.map.offset.y += delta * 0.006;
        textures.bump.offset.x -= delta * 0.008;
        textures.bump.offset.y += delta * 0.004;
    });

    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
            <ringGeometry args={[0, 80, 96, 6]} />
            <meshStandardMaterial
                color={color}
                map={textures.map}
                bumpMap={textures.bump}
                bumpScale={bumpScale}
                displacementMap={textures.bump}
                displacementScale={displacementScale}
                displacementBias={-displacementScale * 0.5}
                transparent
                opacity={opacity}
                roughness={roughness}
                metalness={metalness}
            />
        </mesh>
    );
};

const WaterGlitter = ({ count = 160 }: { count?: number }) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const sparkles = useMemo(() => {
        const minR = ISLAND_RADIUS + 2.5;
        const maxR = 78;
        return Array.from({ length: count }, () => {
            const r = Math.sqrt(Math.random() * (maxR * maxR - minR * minR) + minR * minR);
            const a = Math.random() * Math.PI * 2;
            return {
                x: Math.cos(a) * r,
                z: Math.sin(a) * r,
                base: 0.08 + Math.random() * 0.18,
                phase: Math.random() * Math.PI * 2,
                speed: 0.7 + Math.random() * 1.6
            };
        });
    }, [count]);

    useFrame(({ clock }) => {
        if (!meshRef.current) return;
        const t = clock.elapsedTime;
        sparkles.forEach((s, i) => {
            const flicker = 0.55 + Math.sin(t * s.speed + s.phase) * 0.35 + Math.sin(t * (s.speed + 1.4) + s.phase * 0.4) * 0.15;
            const scale = s.base * (0.6 + flicker);
            dummy.position.set(s.x, -0.49, s.z);
            dummy.rotation.set(-Math.PI / 2, 0, 0);
            dummy.scale.set(scale * 3.2, scale * 0.35, 1);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
    });

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
                color="#eaf7ff"
                transparent
                opacity={0.7}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </instancedMesh>
    );
};

// --- Environmental Effects ---
const Rain = ({ count = 300, shelters = [] }: { count?: number; shelters?: GameItem[] }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const speed = 0.5 + Math.random();
      const x = (Math.random() - 0.5) * 50;
      const z = (Math.random() - 0.5) * 50;
      const y = Math.random() * 40;
      temp.push({ speed, x, z, y });
    }
    return temp;
  }, [count]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    particles.forEach((particle, i) => {
      particle.y -= particle.speed * 20 * delta;
      if (particle.y < 0) {
        particle.y = 30 + Math.random() * 10;
        particle.x = (Math.random() - 0.5) * 50; 
        particle.z = (Math.random() - 0.5) * 50;
      }
      dummy.position.set(particle.x, particle.y, particle.z);
      const covered = shelters.some(shelter => {
        const dx = particle.x - shelter.position[0];
        const dz = particle.z - shelter.position[2];
        const a = -(shelter.rotation?.[1] ?? 0);
        return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < 1.75 && Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) < 1.7 && particle.y < 3.2;
      });
      dummy.scale.set(covered ? 0 : 0.05, covered ? 0 : 0.8, covered ? 0 : 0.05);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#a4b0be" transparent opacity={0.6} />
    </instancedMesh>
  );
};

const Snow = ({ count = 260 }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const speed = 0.06 + Math.random() * 0.09;
      const x = (Math.random() - 0.5) * 50;
      const z = (Math.random() - 0.5) * 50;
      const y = Math.random() * 40;
      const sway = Math.random() * Math.PI;
      const scale = Math.random() > 0.7 ? 0.18 + Math.random() * 0.14 : 0.07 + Math.random() * 0.08;
      const drift = 0.02 + Math.random() * 0.05;
      const spread = 0.015 + Math.random() * 0.03;
      temp.push({ speed, x, z, y, sway, scale, drift, spread });
    }
    return temp;
  }, [count]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    particles.forEach((particle, i) => {
      particle.y -= particle.speed * 12 * delta;
      // Swaying + scattered drift
      particle.x += Math.sin(t * particle.drift + particle.sway) * particle.spread;
      particle.z += Math.cos(t * particle.drift + particle.sway) * particle.spread;

      if (particle.y < 0) {
        particle.y = 30 + Math.random() * 10;
        particle.x = (Math.random() - 0.5) * 50; 
        particle.z = (Math.random() - 0.5) * 50;
      }
      dummy.position.set(particle.x, particle.y, particle.z);
      dummy.scale.set(particle.scale, particle.scale, particle.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color="#eef5f8" transparent opacity={0.65} />
    </instancedMesh>
  );
};

// --- Trees ---
const Tree = ({ type }: { type: number }) => {
    if (type === 4) {
        const leafAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
        const trunkBands = [0.45, 0.9, 1.35, 1.8];
        return (
            <group>
                <group>
                    <mesh position={[0, 1.1, 0]} castShadow>
                        <cylinderGeometry args={[0.26, 0.36, 2.2, 12]} />
                        <meshStandardMaterial color="#d49a55" roughness={0.9} />
                    </mesh>
                    {trunkBands.map((y, i) => (
                        <mesh key={`band-${i}`} position={[0, y, 0]} castShadow>
                            <cylinderGeometry args={[0.38, 0.38, 0.06, 12]} />
                            <meshStandardMaterial color="#c28646" roughness={0.95} />
                        </mesh>
                    ))}
                </group>

                <group position={[0, 2.35, 0]}>
                    <mesh position={[0, -0.05, 0]}>
                        <sphereGeometry args={[0.2, 16, 12]} />
                        <meshStandardMaterial color="#6e8f63" />
                    </mesh>
                    {leafAngles.map((a, i) => (
                        <group key={`leaf-${i}`} rotation={[0, a, 0]}>
                            <mesh position={[0, 0.08, 1.1]} rotation={[0.32, 0, 0]} scale={[2.0, 0.32, 5.8]}>
                                <capsuleGeometry args={[0.16, 1.3, 6, 10]} />
                                <meshStandardMaterial color="#7aa870" roughness={0.75} />
                            </mesh>
                        </group>
                    ))}
                </group>
            </group>
        );
    }

    if (type === 5) {
        const lemonPositions = [
            [0.62, -0.12, 0.52],
            [-0.65, -0.18, 0.42],
            [0.28, -0.32, -0.78],
            [-0.42, -0.28, -0.68],
        ];
        return (
            <group>
                <mesh position={[0, 0.55, 0]} castShadow>
                    <cylinderGeometry args={[0.14, 0.2, 1.1, 8]} />
                    <meshStandardMaterial color="#5d4037" />
                </mesh>
                <group position={[0, 1.4, 0]}>
                    <mesh><sphereGeometry args={[0.85, 16, 16]} /><meshStandardMaterial color="#5cb85c" /></mesh>
                    <mesh position={[0.5, -0.1, 0]}><sphereGeometry args={[0.55, 16, 16]} /><meshStandardMaterial color="#5cb85c" /></mesh>
                    <mesh position={[-0.45, -0.1, 0]}><sphereGeometry args={[0.55, 16, 16]} /><meshStandardMaterial color="#5cb85c" /></mesh>
                    {lemonPositions.map((pos, i) => (
                        <mesh key={i} position={pos as [number, number, number]}>
                            <sphereGeometry args={[0.11, 12, 12]} />
                            <meshStandardMaterial color="#f1c40f" emissive="#f6e58d" emissiveIntensity={0.15} />
                            <mesh position={[0, 0.12, 0]}>
                                <cylinderGeometry args={[0.015, 0.015, 0.05]} />
                                <meshStandardMaterial color="#2d6a4f" />
                            </mesh>
                        </mesh>
                    ))}
                </group>
            </group>
        );
    }
    if (type === 6) {
        return (
            <group>
                <mesh position={[0, 0.7, 0]} castShadow>
                    <cylinderGeometry args={[0.55, 0.7, 1.4, 14]} />
                    <meshStandardMaterial color="#8d6b4f" roughness={0.9} />
                </mesh>
                <mesh position={[0, 1.5, 0]} castShadow>
                    <sphereGeometry args={[0.65, 16, 14]} />
                    <meshStandardMaterial color="#9c7456" roughness={0.9} />
                </mesh>
                <mesh position={[0.45, 1.6, 0]} rotation={[0, 0, -0.2]} castShadow>
                    <cylinderGeometry args={[0.14, 0.18, 0.8, 10]} />
                    <meshStandardMaterial color="#8d6b4f" roughness={0.9} />
                </mesh>
                <mesh position={[-0.45, 1.6, 0]} rotation={[0, 0, 0.2]} castShadow>
                    <cylinderGeometry args={[0.14, 0.18, 0.8, 10]} />
                    <meshStandardMaterial color="#8d6b4f" roughness={0.9} />
                </mesh>
                <group>
                    <mesh position={[0, 2.2, 0]} castShadow>
                        <sphereGeometry args={[1.1, 18, 16]} />
                        <meshStandardMaterial color="#6dbb5a" roughness={0.85} />
                    </mesh>
                    <mesh position={[0.8, 2.1, -0.2]} castShadow>
                        <sphereGeometry args={[0.7, 16, 14]} />
                        <meshStandardMaterial color="#6dbb5a" roughness={0.85} />
                    </mesh>
                    <mesh position={[-0.8, 2.05, 0.1]} castShadow>
                        <sphereGeometry args={[0.75, 16, 14]} />
                        <meshStandardMaterial color="#6dbb5a" roughness={0.85} />
                    </mesh>
                    <mesh position={[0.1, 2.6, 0.3]} castShadow>
                        <sphereGeometry args={[0.6, 14, 12]} />
                        <meshStandardMaterial color="#6dbb5a" roughness={0.85} />
                    </mesh>
                </group>
            </group>
        );
    }

    return (
        <group scale={[0.4, 0.4, 0.4]}>
            <mesh position={[0, 0.5, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.3, 1]} />
                <meshStandardMaterial color="#5d4037" />
            </mesh>
            {type === 3 && (
                <mesh position={[0, 0.5, 0]}>
                    <cylinderGeometry args={[0.15, 0.2, 1.2]} />
                    <meshStandardMaterial color="#ecf0f1" />
                </mesh>
            )}
            <group position={[0, 1, 0]}>
                {type === 0 && ( // Pine
                    <group>
                        <mesh position={[0, 0.5, 0]}><coneGeometry args={[1.2, 1.5, 8]} /><meshStandardMaterial color="#2d6a4f" /></mesh>
                        <mesh position={[0, 1.2, 0]}><coneGeometry args={[1, 1.5, 8]} /><meshStandardMaterial color="#2d6a4f" /></mesh>
                        <mesh position={[0, 1.9, 0]}><coneGeometry args={[0.8, 1.5, 8]} /><meshStandardMaterial color="#2d6a4f" /></mesh>
                    </group>
                )}
                {type === 1 && ( // Zelkova (Neuti)
                    <group position={[0, 1, 0]}>
                        <mesh><sphereGeometry args={[1.5, 16, 16]} /><meshStandardMaterial color="#40916c" /></mesh>
                        <mesh position={[0.8, -0.2, 0]}><sphereGeometry args={[1, 16, 16]} /><meshStandardMaterial color="#40916c" /></mesh>
                        <mesh position={[-0.8, -0.2, 0]}><sphereGeometry args={[1, 16, 16]} /><meshStandardMaterial color="#40916c" /></mesh>
                    </group>
                )}
                {type === 2 && ( // Round
                    <mesh position={[0, 1, 0]}><sphereGeometry args={[1.3, 16, 16]} /><meshStandardMaterial color="#74c69d" /></mesh>
                )}
                {type === 3 && ( // Birch/Angular
                    <mesh position={[0, 0.8, 0]}><icosahedronGeometry args={[1.2, 0]} /><meshStandardMaterial color="#52b788" flatShading /></mesh>
                )}
            </group>
        </group>
    )
}

const createPinkSkyTexture = () => {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#ff4d7d');
    grad.addColorStop(1, '#ffc6d0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
};

// --- Distinct Items ---
const Campfire = () => {
    const outerFlameRef = useRef<THREE.Mesh>(null);
    const midFlameRef = useRef<THREE.Mesh>(null);
    const innerFlameRef = useRef<THREE.Mesh>(null);
    const lightRef = useRef<THREE.PointLight>(null);

    useFrame((state) => {
        const t = state.clock.elapsedTime;
        const flicker = 0.9 + Math.sin(t * 8) * 0.08 + Math.sin(t * 13) * 0.05;
        if (outerFlameRef.current) {
            outerFlameRef.current.scale.set(1, 1 + flicker * 0.25, 1);
            outerFlameRef.current.position.y = 0.34 + Math.sin(t * 6) * 0.02;
            outerFlameRef.current.rotation.y = Math.sin(t * 2) * 0.07;
        }
        if (midFlameRef.current) {
            midFlameRef.current.scale.set(1, 1 + flicker * 0.22, 1);
            midFlameRef.current.position.y = 0.3 + Math.sin(t * 7) * 0.018;
            midFlameRef.current.rotation.y = Math.cos(t * 2.5) * 0.06;
        }
        if (innerFlameRef.current) {
            innerFlameRef.current.scale.set(1, 1 + flicker * 0.18, 1);
            innerFlameRef.current.position.y = 0.26 + Math.sin(t * 8) * 0.015;
            innerFlameRef.current.rotation.y = Math.sin(t * 3) * 0.05;
        }
        if (lightRef.current) {
            lightRef.current.intensity = 1.7 + Math.sin(t * 10) * 0.35 + Math.sin(t * 4) * 0.15;
        }
    });

    const logAngles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];

    return (
        <group>
            {/* Logs */}
            {logAngles.map((a, i) => (
                <mesh key={i} position={[Math.cos(a) * 0.12, 0.1, Math.sin(a) * 0.12]} rotation={[Math.PI / 2, a, 0.08]}>
                    <cylinderGeometry args={[0.07, 0.08, 0.7]} />
                    <meshStandardMaterial color="#5d4037" roughness={0.9} />
                </mesh>
            ))}
            <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.22, 16]} />
                <meshStandardMaterial color="#4b2e24" roughness={1} />
            </mesh>

            {/* Flames */}
            <mesh ref={outerFlameRef} position={[0, 0.36, 0]} rotation={[0, 0.2, 0]}>
                <coneGeometry args={[0.22, 0.6, 16]} />
                <MeshDistortMaterial color="#ff4d2d" distort={0.32} speed={2.4} transparent opacity={0.9} />
            </mesh>
            <mesh ref={midFlameRef} position={[0, 0.3, 0]} rotation={[0, -0.3, 0]}>
                <coneGeometry args={[0.16, 0.45, 16]} />
                <MeshDistortMaterial color="#ff8c2a" distort={0.28} speed={2.8} transparent opacity={0.9} />
            </mesh>
            <mesh ref={innerFlameRef} position={[0, 0.26, 0]} rotation={[0, 0.4, 0]}>
                <coneGeometry args={[0.11, 0.32, 16]} />
                <MeshDistortMaterial color="#ffd36a" distort={0.2} speed={3.2} transparent opacity={0.95} />
            </mesh>
            <pointLight ref={lightRef} position={[0, 0.45, 0]} intensity={1.8} distance={5} color="#ffab91" decay={2} />
        </group>
    );
};
const CookingPot = () => ( <group> <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.25, 0.2, 0.4]} /><meshStandardMaterial color="#37474f" /></mesh> <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.26, 0.26, 0.05]} /><meshStandardMaterial color="#455a64" /></mesh> <mesh position={[0, 0.4, 0]} rotation={[-Math.PI/2, 0, 0]}><circleGeometry args={[0.22]} /><meshStandardMaterial color="#d84315" /></mesh> </group> );
const CoffeePot = () => {
    const steamRefs = useRef<THREE.Mesh[]>([]);

    useFrame((state) => {
        const t = state.clock.elapsedTime;
        steamRefs.current.forEach((mesh, i) => {
            if (!mesh) return;
            const phase = (t * 0.18 + i * 0.4) % 1;
            mesh.position.y = 0.62 + phase * 0.25;
            mesh.position.x = Math.sin((t + i) * 1.7) * 0.02;
            mesh.position.z = Math.cos((t + i) * 1.5) * 0.02;
            const scale = 0.55 + phase * 0.6;
            mesh.scale.setScalar(scale);
            const mat = mesh.material as THREE.MeshStandardMaterial;
            if (mat) mat.opacity = 0.28 * (1 - phase);
        });
    });

    const glassMaterialProps = {
        color: '#f7f7f7',
        transparent: true,
        opacity: 0.55,
        transmission: 0.85,
        roughness: 0.12,
        thickness: 0.2,
        ior: 1.45
    };

    return (
        <group>
            {/* Glass Carafe */}
            <mesh position={[0, 0.22, 0]}>
                <cylinderGeometry args={[0.18, 0.2, 0.36, 20]} />
                <meshPhysicalMaterial {...glassMaterialProps} />
            </mesh>
            <mesh position={[0, 0.41, 0]}>
                <cylinderGeometry args={[0.11, 0.13, 0.12, 20]} />
                <meshPhysicalMaterial {...glassMaterialProps} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
                <cylinderGeometry args={[0.2, 0.22, 0.04, 20]} />
                <meshStandardMaterial color="#dfe6e9" metalness={0.2} roughness={0.6} />
            </mesh>

            {/* Coffee Liquid */}
            <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.16, 0.17, 0.2, 20]} />
                <meshStandardMaterial color="#5a3b24" roughness={0.4} metalness={0.1} transparent opacity={0.9} />
            </mesh>

            {/* Handle + Spout */}
            <mesh position={[0.22, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.08, 0.02, 8, 16, Math.PI]} />
                <meshStandardMaterial color="#37474f" roughness={0.7} />
            </mesh>
            <mesh position={[-0.2, 0.3, 0.06]} rotation={[0, 0, -0.5]}>
                <coneGeometry args={[0.05, 0.12, 12]} />
                <meshStandardMaterial color="#37474f" roughness={0.7} />
            </mesh>

            {/* Dripper */}
            <mesh position={[0, 0.54, 0]}>
                <coneGeometry args={[0.16, 0.2, 20]} />
                <meshStandardMaterial color="#2d3436" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.54, 0]}>
                <coneGeometry args={[0.12, 0.16, 20]} />
                <meshStandardMaterial color="#fafafa" roughness={0.6} />
            </mesh>

            {/* Steam */}
            {[0, 1, 2].map((i) => (
                <mesh
                    key={i}
                    ref={(el) => {
                        if (el) steamRefs.current[i] = el;
                    }}
                    position={[0, 0.62, 0]}
                >
                    <coneGeometry args={[0.05, 0.18, 12]} />
                    <meshStandardMaterial color="#ffffff" transparent opacity={0.25} />
                </mesh>
            ))}
        </group>
    );
};
const CampingBurner = () => (
    <group>
        <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.1, 24]} />
            <meshStandardMaterial color="#2d3436" />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
            <torusGeometry args={[0.12, 0.02, 8, 20]} />
            <meshStandardMaterial color="#636e72" />
        </mesh>
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a, i) => (
            <mesh key={i} position={[Math.cos(a) * 0.16, 0.12, Math.sin(a) * 0.16]} rotation={[0, a, 0]}>
                <boxGeometry args={[0.08, 0.02, 0.2]} />
                <meshStandardMaterial color="#7f8c8d" />
            </mesh>
        ))}
        <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.12, 0.16, 0.18, 20]} />
            <meshStandardMaterial color="#c0392b" />
        </mesh>
        <mesh position={[0.18, -0.05, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.08, 12]} />
            <meshStandardMaterial color="#d35400" />
        </mesh>
    </group>
);
const RamenPot = () => (
    <group scale={[0.67, 0.67, 0.67]}>
        {/* Red body */}
        <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.24, 0.22, 0.26, 24]} />
            <meshStandardMaterial color="#d8433a" metalness={0.15} roughness={0.7} />
        </mesh>
        {/* Steel rim */}
        <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.04, 24]} />
            <meshStandardMaterial color="#cfd8dc" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Glass lid */}
        <mesh position={[0, 0.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.2, 24]} />
            <meshStandardMaterial color="#e6f7ff" transparent opacity={0.55} roughness={0.1} metalness={0} depthWrite={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
        </mesh>
        {/* Wooden lid handle */}
        <mesh position={[0, 0.39, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 12]} />
            <meshStandardMaterial color="#8d5a2b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#a46b3c" roughness={0.75} />
        </mesh>
    </group>
);
const SpoonChopsticksSet = () => (
    <group>
        <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.04, 20]} />
            <meshStandardMaterial color="#ecf0f1" />
        </mesh>
        <mesh position={[0.04, 0.06, 0]} rotation={[0, 0, 0.2]}>
            <cylinderGeometry args={[0.01, 0.01, 0.24, 12]} />
            <meshStandardMaterial color="#bdc3c7" />
        </mesh>
        <mesh position={[0.07, 0.1, 0]} rotation={[0, 0, 0.2]}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshStandardMaterial color="#bdc3c7" />
        </mesh>
        <mesh position={[-0.04, 0.06, 0.02]} rotation={[0, 0.05, 0.6]}>
            <cylinderGeometry args={[0.005, 0.005, 0.28, 10]} />
            <meshStandardMaterial color="#8e8e8e" />
        </mesh>
        <mesh position={[-0.02, 0.06, -0.02]} rotation={[0, -0.05, 0.6]}>
            <cylinderGeometry args={[0.005, 0.005, 0.28, 10]} />
            <meshStandardMaterial color="#8e8e8e" />
        </mesh>
    </group>
);
const ChocoCookie = () => (
    <group>
        <mesh position={[-0.08, 0.03, 0]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.06, 24, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#3b2a1e" roughness={0.9} />
        </mesh>
        <mesh position={[0.08, 0.03, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.06, 24, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#3b2a1e" roughness={0.9} />
        </mesh>
        <mesh position={[-0.08, 0.03, 0]} rotation={[0, Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.04, 24, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#b7e08a" />
        </mesh>
        <mesh position={[0.08, 0.03, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.04, 24, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#b7e08a" />
        </mesh>
    </group>
);
const Marshmallow = () => ( 
    <group> 
        <mesh position={[0, 0.2, 0]} rotation={[0,0,-0.2]}><cylinderGeometry args={[0.02, 0.02, 0.6]} /><meshStandardMaterial color="#d35400" /></mesh>
        <mesh position={[0.05, 0.35, 0]} rotation={[0,0,-0.2]}><cylinderGeometry args={[0.08, 0.08, 0.12]} /><meshStandardMaterial color="#fff" /></mesh> 
        <mesh position={[0.02, 0.25, 0]} rotation={[0,0,-0.2]}><cylinderGeometry args={[0.08, 0.08, 0.12]} /><meshStandardMaterial color="#fff" /></mesh> 
    </group> 
);
const PineappleSkewer = () => (
    <group rotation={[0, 0, -0.25]}>
        <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.6]} />
            <meshStandardMaterial color="#d35400" />
        </mesh>
        {[
            [0.34, 0.03, 0.02, 0.25],
            [0.26, -0.02, -0.01, -0.15],
            [0.18, 0.01, 0.03, 0.4]
        ].map(([y, x, z, r], i) => (
            <mesh key={`pine-${i}`} position={[x, y, z]} rotation={[0, r as number, 0]}>
                <boxGeometry args={[0.12, 0.08, 0.08]} />
                <meshStandardMaterial color="#f4d35e" roughness={0.6} />
            </mesh>
        ))}
    </group>
);
const AsparagusSkewer = () => (
    <group rotation={[0, 0, -0.25]}>
        <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.6]} />
            <meshStandardMaterial color="#d35400" />
        </mesh>
        {[
            [0.34, 0.0],
            [0.26, 0.2],
            [0.18, -0.2]
        ].map(([y, r], i) => (
            <mesh key={`aspa-${i}`} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2 + (r as number)]}>
                <capsuleGeometry args={[0.03, 0.16, 6, 10]} />
                <meshStandardMaterial color={i === 0 ? '#5dbb63' : '#4fae57'} roughness={0.6} />
            </mesh>
        ))}
        <mesh position={[0.12, 0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
            <sphereGeometry args={[0.03, 10, 8]} />
            <meshStandardMaterial color="#6fdc6b" />
        </mesh>
    </group>
);
const CoconutJuice = () => (
    <group>
        <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.16, 18, 14]} />
            <meshStandardMaterial color="#c9a67a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.17, 0]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[0.14, 16, 12]} />
            <meshStandardMaterial color="#f4f1ea" roughness={0.4} />
        </mesh>
        <mesh position={[0.02, 0.28, 0]} rotation={[0, 0, 0.2]}>
            <cylinderGeometry args={[0.01, 0.01, 0.2, 8]} />
            <meshStandardMaterial color="#ff9f1a" />
        </mesh>
    </group>
);
const Tteokbokki = () => (
    <group>
        {/* Plate */}
        <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.06, 24]} />
            <meshStandardMaterial color="#f5f1e8" />
        </mesh>
        {/* Sauce */}
        <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.04, 24]} />
            <meshStandardMaterial color="#d6452d" roughness={0.7} />
        </mesh>
        {/* Rice cakes */}
        {[
            [-0.06, 0.1, 0.02, 0.3],
            [0.04, 0.1, -0.03, -0.2],
            [0.0, 0.1, 0.06, 0.7],
            [0.08, 0.1, 0.05, 0.2]
        ].map(([x, y, z, r], i) => (
            <mesh key={`tteok-${i}`} position={[x, y, z]} rotation={[0, r as number, 0]}>
                <cylinderGeometry args={[0.03, 0.03, 0.12, 12]} />
                <meshStandardMaterial color="#f9d7b7" roughness={0.5} />
            </mesh>
        ))}
        {/* Fishcake piece */}
        <mesh position={[-0.02, 0.11, -0.07]} rotation={[0.2, 0.6, 0]}>
            <boxGeometry args={[0.12, 0.02, 0.06]} />
            <meshStandardMaterial color="#f2c38b" roughness={0.6} />
        </mesh>
        {/* Green onion */}
        <mesh position={[0.1, 0.13, -0.02]} rotation={[0, 0, -0.4]}>
            <cylinderGeometry args={[0.008, 0.008, 0.12, 8]} />
            <meshStandardMaterial color="#5fbf5a" />
        </mesh>
    </group>
);
const CampingChair = () => ( <group> <mesh position={[0.25, 0.4, 0.25]} rotation={[0, 0, -0.2]}><cylinderGeometry args={[0.03, 0.03, 0.9]} /><meshStandardMaterial color="#555" /></mesh> <mesh position={[-0.25, 0.4, 0.25]} rotation={[0, 0, 0.2]}><cylinderGeometry args={[0.03, 0.03, 0.9]} /><meshStandardMaterial color="#555" /></mesh> <mesh position={[0.25, 0.4, -0.25]} rotation={[0, 0, -0.2]}><cylinderGeometry args={[0.03, 0.03, 0.9]} /><meshStandardMaterial color="#555" /></mesh> <mesh position={[-0.25, 0.4, -0.25]} rotation={[0, 0, 0.2]}><cylinderGeometry args={[0.03, 0.03, 0.9]} /><meshStandardMaterial color="#555" /></mesh> <mesh position={[0, 0.4, 0]} rotation={[-0.1, 0, 0]}><boxGeometry args={[0.6, 0.05, 0.6]} /><meshToonMaterial color="#e17055" /></mesh> <mesh position={[0, 0.8, -0.25]} rotation={[-0.2, 0, 0]}><boxGeometry args={[0.6, 0.5, 0.05]} /><meshToonMaterial color="#e17055" /></mesh> <mesh position={[0.32, 0.6, 0]} rotation={[0, 0, 0]}><boxGeometry args={[0.08, 0.05, 0.6]} /><meshStandardMaterial color="#d63031" /></mesh> <mesh position={[-0.32, 0.6, 0]} rotation={[0, 0, 0]}><boxGeometry args={[0.08, 0.05, 0.6]} /><meshStandardMaterial color="#d63031" /></mesh> </group> );
const CampingTable = () => ( <group> <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.2, 0.08, 0.8]} /><meshStandardMaterial color="#d35400" /></mesh> <mesh position={[0.5, 0.25, 0.3]} rotation={[0, 0, -0.1]}><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#b2bec3" /></mesh> <mesh position={[-0.5, 0.25, 0.3]} rotation={[0, 0, 0.1]}><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#b2bec3" /></mesh> <mesh position={[0.5, 0.25, -0.3]} rotation={[0, 0, -0.1]}><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#b2bec3" /></mesh> <mesh position={[-0.5, 0.25, -0.3]} rotation={[0, 0, 0.1]}><cylinderGeometry args={[0.04, 0.03, 0.5]} /><meshStandardMaterial color="#b2bec3" /></mesh> <mesh position={[0, 0.3, 0]} rotation={[0, 0, 1.57]}><cylinderGeometry args={[0.02, 0.02, 1.0]} /><meshStandardMaterial color="#636e72" /></mesh> </group> );
const CampingLantern = () => ( <group> <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.15, 0.18, 0.2]} /><meshStandardMaterial color="#2d3436" /></mesh> <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.12, 0.12, 0.3]} /><meshStandardMaterial color="#fff" transparent opacity={0.3} /></mesh> <mesh position={[0, 0.55, 0]}><coneGeometry args={[0.2, 0.15, 16]} /><meshStandardMaterial color="#2d3436" /></mesh> <mesh position={[0, 0.65, 0]} rotation={[0, 0, 1.57]}><torusGeometry args={[0.1, 0.02, 8, 16]} /><meshStandardMaterial color="#000" /></mesh> <pointLight position={[0, 0.35, 0]} intensity={3} color="#ffeaa7" distance={8} decay={2} /> <mesh position={[0, 0.35, 0]}><sphereGeometry args={[0.05]} /><meshBasicMaterial color="#ffeaa7" /></mesh> </group> );
const WoodenStreetLamp = () => (
    <group>
        <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 2.4, 10]} />
            <meshStandardMaterial color="#5b3a29" roughness={0.8} />
        </mesh>
        <mesh position={[0.35, 2.2, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.7, 10]} />
            <meshStandardMaterial color="#5b3a29" roughness={0.8} />
        </mesh>
        <group position={[0.7, 2.2, 0]}>
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.35, 0.4, 0.35]} />
                <meshStandardMaterial color="#6b4a2f" transparent opacity={0.35} roughness={0.5} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[0.28, 0.28, 0.28]} />
                <meshPhysicalMaterial color="#b97a45" emissive="#7a4a26" emissiveIntensity={0.25} transparent opacity={0.4} transmission={0.8} roughness={0.25} thickness={0.16} ior={1.35} />
            </mesh>
            <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.06, 16, 16]} />
                <meshStandardMaterial color="#fff1b8" emissive="#ffe7b3" emissiveIntensity={1.8} />
            </mesh>
            <pointLight position={[0, 0, 0]} intensity={3.0} distance={8} color="#ffe7b3" decay={2} />
        </group>
    </group>
);
const Candle = () => (
    <group>
        <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.07, 0.08, 0.16, 16]} />
            <meshStandardMaterial color="#f6f1e1" />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
            <coneGeometry args={[0.03, 0.08, 12]} />
            <meshStandardMaterial color="#ffd36a" emissive="#ffb84d" emissiveIntensity={0.9} />
        </mesh>
        <pointLight position={[0, 0.18, 0]} intensity={0.9} distance={3} color="#ffd9a6" decay={2} />
    </group>
);
const Flashlight = () => (
    <group>
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.3, 16]} />
            <meshStandardMaterial color="#2f3640" />
        </mesh>
        <mesh position={[0, 0.06, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.07, 0.05, 16]} />
            <meshStandardMaterial color="#3d3d3d" />
        </mesh>
        <mesh position={[0, 0.06, 0.2]}>
            <circleGeometry args={[0.05, 16]} />
            <meshStandardMaterial color="#fff3c4" emissive="#ffe7b3" emissiveIntensity={1} />
        </mesh>
        <pointLight position={[0, 0.06, 0.26]} intensity={1.4} distance={4} color="#fff3c4" decay={2} />
    </group>
);
const TeddyBear = () => (<group><mesh position={[0,0.3,0]}><sphereGeometry args={[0.25]}/><meshToonMaterial color="#8d6e63"/></mesh><mesh position={[0,0.6,0]}><sphereGeometry args={[0.2]}/><meshToonMaterial color="#8d6e63"/></mesh><mesh position={[0.18,0.7,0]}><sphereGeometry args={[0.08]}/><meshToonMaterial color="#8d6e63"/></mesh><mesh position={[-0.18,0.7,0]}><sphereGeometry args={[0.08]}/><meshToonMaterial color="#8d6e63"/></mesh><mesh position={[0.2,0.3,0.1]}><sphereGeometry args={[0.1]}/><meshToonMaterial color="#8d6e63"/></mesh><mesh position={[-0.2,0.3,0.1]}><sphereGeometry args={[0.1]}/><meshToonMaterial color="#8d6e63"/></mesh><mesh position={[0.1,0.1,0.2]}><sphereGeometry args={[0.1]}/><meshToonMaterial color="#8d6e63"/></mesh><mesh position={[-0.1,0.1,0.2]}><sphereGeometry args={[0.1]}/><meshToonMaterial color="#8d6e63"/></mesh></group>);
const Pond = () => (<group><mesh rotation={[-Math.PI/2,0,0]} position={[0,0.01,0]}><circleGeometry args={[1.5,32]}/><meshStandardMaterial color="#4fc3f7" roughness={0.1}/></mesh><mesh position={[0.5,0.01,0.5]}><sphereGeometry args={[0.2]}/><meshStandardMaterial color="#95a5a6"/></mesh><mesh position={[-0.8,0.01,-0.2]}><sphereGeometry args={[0.15]}/><meshStandardMaterial color="#7f8c8d"/></mesh></group>);
const Sandcastle = () => {
    const baseColor = "#f3d8a6";
    const midColor = "#f6e1b8";
    const accentColor = "#e1c089";
    const darkAccent = "#d3b07a";
    const flagColor = "#f25b3d";
    const poleColor = "#e6b563";
    const crenelAngles = Array.from({ length: 8 }, (_, i) => (i * Math.PI * 2) / 8);
    return (
        <group scale={[0.25, 0.25, 0.25]}>
            <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[1.35, 1.5, 0.56, 24]} />
                <meshStandardMaterial color={baseColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[1.15, 1.25, 0.38, 24]} />
                <meshStandardMaterial color={midColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.55, 1.05]} castShadow>
                <RoundedBox args={[0.45, 0.5, 0.08]} radius={0.18} smoothness={6}>
                    <meshStandardMaterial color={accentColor} />
                </RoundedBox>
            </mesh>
            <mesh position={[0, 0.55, 1.09]}>
                <RoundedBox args={[0.3, 0.36, 0.04]} radius={0.14} smoothness={4}>
                    <meshStandardMaterial color={darkAccent} />
                </RoundedBox>
            </mesh>
            <mesh position={[0, 0.32, 1.15]}>
                <boxGeometry args={[0.6, 0.08, 0.1]} />
                <meshStandardMaterial color={accentColor} />
            </mesh>
            {crenelAngles.map((a, i) => (
                <mesh
                    key={`crenel-base-${i}`}
                    position={[Math.cos(a) * 1.08, 0.9, Math.sin(a) * 1.08]}
                    rotation={[0, a, 0]}
                >
                    <boxGeometry args={[0.26, 0.14, 0.22]} />
                    <meshStandardMaterial color={accentColor} />
                </mesh>
            ))}

            <mesh position={[0, 1.1, 0]} castShadow>
                <cylinderGeometry args={[0.6, 0.72, 1.2, 22]} />
                <meshStandardMaterial color={baseColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.7, 0]} castShadow>
                <cylinderGeometry args={[0.64, 0.7, 0.22, 22]} />
                <meshStandardMaterial color={accentColor} roughness={0.9} />
            </mesh>
            {crenelAngles.map((a, i) => (
                <mesh
                    key={`crenel-top-${i}`}
                    position={[Math.cos(a) * 0.62, 1.9, Math.sin(a) * 0.62]}
                    rotation={[0, a, 0]}
                >
                    <boxGeometry args={[0.18, 0.12, 0.18]} />
                    <meshStandardMaterial color={accentColor} />
                </mesh>
            ))}
            <mesh position={[0, 2.3, 0]} castShadow>
                <coneGeometry args={[0.5, 0.8, 22]} />
                <meshStandardMaterial color={midColor} roughness={0.85} />
            </mesh>

            <mesh position={[-1.1, 0.78, 0]} castShadow>
                <cylinderGeometry args={[0.48, 0.6, 1.0, 20]} />
                <meshStandardMaterial color={baseColor} roughness={0.9} />
            </mesh>
            <mesh position={[1.1, 0.78, 0]} castShadow>
                <cylinderGeometry args={[0.48, 0.6, 1.0, 20]} />
                <meshStandardMaterial color={baseColor} roughness={0.9} />
            </mesh>
            <mesh position={[-1.1, 1.28, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.55, 0.18, 20]} />
                <meshStandardMaterial color={accentColor} roughness={0.9} />
            </mesh>
            <mesh position={[1.1, 1.28, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.55, 0.18, 20]} />
                <meshStandardMaterial color={accentColor} roughness={0.9} />
            </mesh>
            <mesh position={[-1.1, 0.7, 0.52]}>
                <RoundedBox args={[0.24, 0.3, 0.06]} radius={0.1} smoothness={4}>
                    <meshStandardMaterial color={darkAccent} />
                </RoundedBox>
            </mesh>
            <mesh position={[1.1, 0.7, 0.52]}>
                <RoundedBox args={[0.24, 0.3, 0.06]} radius={0.1} smoothness={4}>
                    <meshStandardMaterial color={darkAccent} />
                </RoundedBox>
            </mesh>

            <group position={[0, 2.55, 0]}>
                <mesh position={[0, 0.25, 0]}>
                    <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
                    <meshStandardMaterial color={poleColor} />
                </mesh>
                <mesh position={[0, 0.52, 0]}>
                    <sphereGeometry args={[0.05, 10, 10]} />
                    <meshStandardMaterial color="#f7d06b" />
                </mesh>
                <mesh position={[0.25, 0.32, 0]} rotation={[0, 0, 0.2]}>
                    <boxGeometry args={[0.5, 0.25, 0.04]} />
                    <meshStandardMaterial color={flagColor} />
                </mesh>
            </group>
            <group position={[-1.1, 1.55, 0]}>
                <mesh position={[0, 0.2, 0]}>
                    <cylinderGeometry args={[0.025, 0.025, 0.4, 8]} />
                    <meshStandardMaterial color={poleColor} />
                </mesh>
                <mesh position={[0, 0.42, 0]}>
                    <sphereGeometry args={[0.04, 10, 10]} />
                    <meshStandardMaterial color="#f7d06b" />
                </mesh>
                <mesh position={[0.2, 0.28, 0]} rotation={[0, 0, 0.2]}>
                    <boxGeometry args={[0.38, 0.2, 0.04]} />
                    <meshStandardMaterial color={flagColor} />
                </mesh>
            </group>
            <group position={[1.1, 1.55, 0]}>
                <mesh position={[0, 0.2, 0]}>
                    <cylinderGeometry args={[0.025, 0.025, 0.4, 8]} />
                    <meshStandardMaterial color={poleColor} />
                </mesh>
                <mesh position={[0, 0.42, 0]}>
                    <sphereGeometry args={[0.04, 10, 10]} />
                    <meshStandardMaterial color="#f7d06b" />
                </mesh>
                <mesh position={[0.2, 0.28, 0]} rotation={[0, 0, 0.2]}>
                    <boxGeometry args={[0.38, 0.2, 0.04]} />
                    <meshStandardMaterial color={flagColor} />
                </mesh>
            </group>
        </group>
    );
};
const Surfboard = () => (
    <group>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.12, 0]} scale={[1.1, 0.95, 0.27]}>
            <capsuleGeometry args={[0.46, 2.0, 10, 16]} />
            <meshStandardMaterial color="#f7c84f" roughness={0.55} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.185, -0.65]} scale={[1.0, 0.24, 0.05]}>
            <capsuleGeometry args={[0.42, 1.65, 10, 16]} />
            <meshStandardMaterial color="#8fd3ff" roughness={0.35} metalness={0.08} depthWrite={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.185, -0.35]} scale={[1.0, 0.24, 0.05]}>
            <capsuleGeometry args={[0.42, 1.65, 10, 16]} />
            <meshStandardMaterial color="#8fd3ff" roughness={0.35} metalness={0.08} depthWrite={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
        </mesh>
        <RoundedBox args={[0.1, 0.32, 0.27]} radius={0.05} smoothness={4} position={[0, -0.06, -0.65]}>
            <meshStandardMaterial color="#3a7fdc" roughness={0.4} />
        </RoundedBox>
    </group>
);
const Mailbox = ({ isOpen = false }: { isOpen?: boolean }) => (
    <group scale={[0.5, 0.5, 0.5]}>
        <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.42, 0.12, 16]} />
            <meshStandardMaterial color="#8f6b4f" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 1.1, 10]} />
            <meshStandardMaterial color="#d3a373" roughness={0.9} />
        </mesh>
        <group position={[0, 1.4, 0]}>
            <RoundedBox args={[0.9, 0.45, 0.7]} radius={0.18} smoothness={6}>
                <meshStandardMaterial color="#f2606a" roughness={0.5} />
            </RoundedBox>
            <RoundedBox args={[0.86, 0.38, 0.66]} radius={0.16} smoothness={6} position={[0, -0.08, 0]}>
                <meshStandardMaterial color="#c6c6c6" roughness={0.7} />
            </RoundedBox>
            <RoundedBox args={[0.56, 0.24, 0.08]} radius={0.12} smoothness={4} position={[0, 0.02, 0.34]}>
                <meshStandardMaterial color="#7b2d2f" roughness={0.6} />
            </RoundedBox>
            <group position={[0, -0.22, 0.46]} rotation={[isOpen ? -0.9 : 0, 0, 0]}>
                <RoundedBox args={[0.6, 0.28, 0.08]} radius={0.14} smoothness={6} position={[0, 0.14, 0]}>
                    <meshStandardMaterial color="#e84557" roughness={0.5} />
                </RoundedBox>
            </group>
            {isOpen && (
                <>
                    <mesh position={[0.16, 0.05, 0.46]} rotation={[0.1, 0.2, 0]}>
                        <boxGeometry args={[0.22, 0.14, 0.05]} />
                        <meshStandardMaterial color="#f2c14e" roughness={0.4} />
                    </mesh>
                    <mesh position={[0.16, 0.1, 0.49]} rotation={[-0.5, 0.2, 0]}>
                        <planeGeometry args={[0.2, 0.12]} />
                        <meshStandardMaterial color="#f5d26b" roughness={0.4} side={THREE.DoubleSide} />
                    </mesh>
                </>
            )}
            <group position={[-0.35, 0.2, 0]}>
                <mesh position={[0, 0.2, 0]}>
                    <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
                    <meshStandardMaterial color="#f7d56e" />
                </mesh>
                <mesh position={[0, 0.42, 0]}>
                    <sphereGeometry args={[0.05, 10, 10]} />
                    <meshStandardMaterial color="#f7d56e" />
                </mesh>
                <mesh position={[0.12, 0.32, 0]} rotation={[0, 0, 0.2]}>
                    <RoundedBox args={[0.24, 0.12, 0.04]} radius={0.04} smoothness={4}>
                        <meshStandardMaterial color="#f4a1a8" />
                    </RoundedBox>
                </mesh>
            </group>
        </group>
    </group>
);
const BoxItem = () => (<group><mesh position={[0,0.25,0]}><boxGeometry args={[0.6,0.5,0.4]}/><meshStandardMaterial color="#e67e22"/></mesh><mesh position={[0,0.25,0]}><boxGeometry args={[0.62,0.1,0.42]}/><meshStandardMaterial color="#d35400"/></mesh></group>);
const Laptop = () => {
  const baseW = 0.5;
  const baseH = 0.02;
  const baseD = 0.35;
  const lidW = 0.5;
  const lidH = 0.34;
  const lidD = 0.02;
  const baseY = 0.02;
  const hingeY = baseY + baseH / 2;
  const hingeZ = -baseD / 2 + lidD / 2;
  const openAngle = Math.PI / 6;
  const screenTexture = useMemo(() => {
    const width = 256;
    const height = 192;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0b0b0f';
    ctx.fillRect(0, 0, width, height);

    // Header bar
    ctx.fillStyle = '#1b1f2a';
    ctx.fillRect(0, 0, width, 18);
    ['#ef476f', '#ffd166', '#06d6a0'].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(12 + i * 12, 9, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    const lines = [
      { y: 36, blocks: [{ w: 80, c: '#ffd166' }, { w: 40, c: '#06d6a0' }] },
      { y: 54, blocks: [{ w: 120, c: '#9b5de5' }] },
      { y: 72, blocks: [{ w: 60, c: '#ef476f' }, { w: 70, c: '#ffd166' }] },
      { y: 90, blocks: [{ w: 140, c: '#06d6a0' }] },
      { y: 108, blocks: [{ w: 50, c: '#9b5de5' }, { w: 90, c: '#ffd166' }] },
      { y: 126, blocks: [{ w: 130, c: '#ef476f' }] },
      { y: 144, blocks: [{ w: 70, c: '#06d6a0' }, { w: 60, c: '#9b5de5' }] }
    ];

    lines.forEach((line) => {
      let x = 16;
      line.blocks.forEach((block, idx) => {
        ctx.fillStyle = block.c;
        ctx.fillRect(x, line.y, block.w, 8);
        x += block.w + (idx === 0 ? 10 : 6);
      });
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <group>
      {/* Base */}
      <mesh position={[0, baseY, 0]}>
        <boxGeometry args={[baseW, baseH, baseD]} />
        <meshStandardMaterial color="#bdc3c7" />
      </mesh>
      {/* Hinge strip for seamless connection */}
      <mesh position={[0, hingeY, -baseD / 2 + 0.01]}>
        <boxGeometry args={[baseW * 0.98, 0.01, 0.02]} />
        <meshStandardMaterial color="#b5bcc2" />
      </mesh>
      {/* Lid */}
      <group position={[0, hingeY, hingeZ]} rotation={[openAngle, 0, 0]}>
        <mesh position={[0, lidH / 2, 0]}>
          <boxGeometry args={[lidW, lidH, lidD]} />
          <meshStandardMaterial color="#bdc3c7" />
        </mesh>
        {/* Screen */}
        <mesh position={[0, lidH / 2, lidD / 2 + 0.001]}>
          <planeGeometry args={[0.45, 0.3]} />
          <meshBasicMaterial map={screenTexture} toneMapped={false} />
        </mesh>
        {/* Logo dot */}
        <mesh position={[0, lidH / 2, -lidD / 2 - 0.004]}>
          <circleGeometry args={[0.035, 32]} />
          <meshBasicMaterial color="white" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};
const Suitcase = () => (
  <group>
      {/* Body */}
      <mesh position={[0, 0.31, 0]}>
          <RoundedBox args={[0.48, 0.62, 0.28]} radius={0.08} smoothness={6}>
              <meshStandardMaterial color="#ff7aa8" />
          </RoundedBox>
      </mesh>
      {/* Front panel */}
      <mesh position={[0, 0.31, 0.15]}>
          <boxGeometry args={[0.36, 0.48, 0.02]} />
          <meshStandardMaterial color="#ff9ec2" />
      </mesh>
      {/* Top carry handle */}
      <mesh position={[0, 0.64, 0]}>
          <boxGeometry args={[0.18, 0.04, 0.08]} />
          <meshStandardMaterial color="#ffd6e6" />
      </mesh>
      {/* Telescopic handle */}
      <mesh position={[0.07, 0.8, -0.02]}>
          <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
          <meshStandardMaterial color="#cfd6dc" />
      </mesh>
      <mesh position={[-0.07, 0.8, -0.02]}>
          <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
          <meshStandardMaterial color="#cfd6dc" />
      </mesh>
      <mesh position={[0, 0.95, -0.02]}>
          <boxGeometry args={[0.22, 0.03, 0.06]} />
          <meshStandardMaterial color="#cfd6dc" />
      </mesh>
      {/* Wheels */}
      <mesh position={[0.18, 0.04, 0.12]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.05, 10]} />
          <meshStandardMaterial color="#3b3b3b" />
      </mesh>
      <mesh position={[-0.18, 0.04, 0.12]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 0.05, 10]} />
          <meshStandardMaterial color="#3b3b3b" />
      </mesh>
  </group>
);
const FirstAid = () => (<group><mesh position={[0,0.15,0]}><boxGeometry args={[0.4,0.3,0.25]}/><meshStandardMaterial color="white"/></mesh><mesh position={[0,0.15,0.13]}><boxGeometry args={[0.1,0.05,0.01]}/><meshBasicMaterial color="red"/></mesh><mesh position={[0,0.15,0.13]}><boxGeometry args={[0.05,0.1,0.01]}/><meshBasicMaterial color="red"/></mesh></group>);
const BookStack = () => (<group><mesh position={[0,0.05,0]}><boxGeometry args={[0.3,0.1,0.4]}/><meshStandardMaterial color="#e74c3c"/></mesh><mesh position={[0.05,0.15,0]} rotation={[0,0.2,0]}><boxGeometry args={[0.28,0.1,0.38]}/><meshStandardMaterial color="#3498db"/></mesh><mesh position={[-0.02,0.25,0]} rotation={[0,-0.1,0]}><boxGeometry args={[0.25,0.08,0.35]}/><meshStandardMaterial color="#f1c40f"/></mesh></group>);
const Tangerine = () => (
    <group>
        <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.08, 16, 14]} />
            <meshStandardMaterial color="#ff9f1a" />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.02, 8]} />
            <meshStandardMaterial color="#6d4c41" />
        </mesh>
        <mesh position={[0.02, 0.13, 0.015]} rotation={[0.2, 0, 0.4]}>
            <sphereGeometry args={[0.025, 10, 8]} />
            <meshStandardMaterial color="#7ac943" />
        </mesh>
    </group>
);

// --- Radio with Audio and Animation ---
const Radio = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const particlesRef = useRef<THREE.Group>(null);

    useEffect(() => {
        // Cute relaxing loop (public domain/royalty free style)
        audioRef.current = new Audio("https://cdn.pixabay.com/download/audio/2022/03/10/audio_5b63297a7a.mp3?filename=summer-walk-10497.mp3"); 
        audioRef.current.loop = true;
        audioRef.current.volume = 0.3;
        
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        }
    }, []);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play().catch(e => console.log("Audio autoplay blocked", e));
        }
        setIsPlaying(!isPlaying);
    };

    useFrame((state) => {
        if (isPlaying && particlesRef.current) {
            particlesRef.current.children.forEach((child, i) => {
                const t = state.clock.elapsedTime + i;
                child.position.y = 0.5 + Math.sin(t * 3) * 0.2 + (i * 0.1);
                child.position.x = Math.cos(t * 2) * 0.2;
                child.scale.setScalar(0.5 + Math.sin(t * 5) * 0.2);
            });
        }
    });

    return (
        <group onClick={(e) => { e.stopPropagation(); togglePlay(); }}>
            {/* Body */}
            <mesh position={[0,0.2,0]}><boxGeometry args={[0.5,0.4,0.2]}/><meshStandardMaterial color="#c0392b"/></mesh>
            <mesh position={[0,0.2,0.11]}><circleGeometry args={[0.15]}/><meshStandardMaterial color="#333"/></mesh>
            <mesh position={[0.15,0.45,0]}><cylinderGeometry args={[0.01,0.01,0.5]}/><meshStandardMaterial color="#bdc3c7"/></mesh>
            
            {/* Notes Particles */}
            {isPlaying && (
                <group ref={particlesRef} position={[0, 0.6, 0]}>
                    <Billboard position={[0, 0, 0]}>
                        <Text fontSize={0.2} color="black">♪</Text>
                    </Billboard>
                    <Billboard position={[0.2, 0.2, 0]}>
                        <Text fontSize={0.2} color="black">♫</Text>
                    </Billboard>
                    <Billboard position={[-0.2, 0.1, 0]}>
                        <Text fontSize={0.2} color="black">♩</Text>
                    </Billboard>
                </group>
            )}
        </group>
    );
};

const GameConsole = () => (<group><mesh position={[0,0.05,0]}><boxGeometry args={[0.6,0.1,0.3]}/><meshStandardMaterial color="#2c3e50"/></mesh><mesh position={[-0.25,0.06,0]}><boxGeometry args={[0.08,0.12,0.3]}/><meshStandardMaterial color="#e74c3c"/></mesh><mesh position={[0.25,0.06,0]}><boxGeometry args={[0.08,0.12,0.3]}/><meshStandardMaterial color="#3498db"/></mesh></group>);

// --- New Items ---
const PicnicMat = () => (<mesh position={[0,0.01,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[2, 1.5]} /><meshStandardMaterial color="#dfe6e9" side={THREE.DoubleSide} /><mesh position={[0,0,0.01]}><planeGeometry args={[1.8, 1.3]} /><meshStandardMaterial color="#fab1a0" /></mesh></mesh>);
const OrangeMat = () => (<mesh position={[0,0.01,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1, 32]} /><meshStandardMaterial color="#e17055" /></mesh>);
const Sunbed = () => {
    const seatY = 0.22;
    const seatZ = 0.1;
    const seatLength = 0.9;
    const backLength = 0.9;
    const backAngle = 0.55;
    const backPivotZ = seatZ - seatLength / 2;

    return (
        <group>
            {/* Seat */}
            <mesh position={[0, seatY, seatZ]}>
                <boxGeometry args={[0.7, 0.08, seatLength]} />
                <meshStandardMaterial color="#d35400" />
            </mesh>
            <mesh position={[0, seatY + 0.04, seatZ]}>
                <boxGeometry args={[0.6, 0.05, seatLength - 0.05]} />
                <meshStandardMaterial color="white" />
            </mesh>

            {/* Backrest */}
            <group position={[0, seatY, backPivotZ]} rotation={[backAngle, 0, 0]}>
                <mesh position={[0, 0, -backLength / 2]}>
                    <boxGeometry args={[0.7, 0.08, backLength]} />
                    <meshStandardMaterial color="#d35400" />
                </mesh>
                <mesh position={[0, 0.04, -backLength / 2]}>
                    <boxGeometry args={[0.6, 0.05, backLength - 0.05]} />
                    <meshStandardMaterial color="white" />
                </mesh>
                <mesh position={[0, 0.12, -backLength + 0.2]} rotation={[0.05, 0, 0]}>
                    <boxGeometry args={[0.5, 0.06, 0.3]} />
                    <meshStandardMaterial color="#74b9ff" />
                </mesh>
            </group>
            {/* Legs */}
            <mesh position={[0.3, 0.11, seatZ + seatLength / 2]}>
                <cylinderGeometry args={[0.03, 0.03, 0.22]} />
                <meshStandardMaterial color="#d35400" />
            </mesh>
            <mesh position={[-0.3, 0.11, seatZ + seatLength / 2]}>
                <cylinderGeometry args={[0.03, 0.03, 0.22]} />
                <meshStandardMaterial color="#d35400" />
            </mesh>
            <mesh position={[0.3, 0.11, backPivotZ]}>
                <cylinderGeometry args={[0.03, 0.03, 0.22]} />
                <meshStandardMaterial color="#d35400" />
            </mesh>
            <mesh position={[-0.3, 0.11, backPivotZ]}>
                <cylinderGeometry args={[0.03, 0.03, 0.22]} />
                <meshStandardMaterial color="#d35400" />
            </mesh>
        </group>
    );
};

const Snowman = () => (
    <group>
        {/* Body */}
        <mesh position={[0, 0.4, 0]}><sphereGeometry args={[0.45, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[0, 1.0, 0]}><sphereGeometry args={[0.35, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
        
        {/* Buttons (Sky Blue) */}
        <mesh position={[0, 0.5, 0.4]}><sphereGeometry args={[0.05]} /><meshBasicMaterial color="#74b9ff" /></mesh>
        <mesh position={[0, 0.3, 0.43]}><sphereGeometry args={[0.05]} /><meshBasicMaterial color="#74b9ff" /></mesh>

        {/* Eyes */}
        <mesh position={[0.12, 1.1, 0.3]}><sphereGeometry args={[0.03]} /><meshBasicMaterial color="black" /></mesh>
        <mesh position={[-0.12, 1.1, 0.3]}><sphereGeometry args={[0.03]} /><meshBasicMaterial color="black" /></mesh>
        
        {/* Carrot Nose */}
        <mesh position={[0, 1.05, 0.4]} rotation={[1.5, 0, 0]}><coneGeometry args={[0.04, 0.25]} /><meshStandardMaterial color="#e67e22" /></mesh>
        
        {/* Red Scarf */}
        <mesh position={[0, 0.8, 0]} rotation={[1.5, 0, 0]}><torusGeometry args={[0.3, 0.08, 8, 16]} /><meshStandardMaterial color="#e74c3c" /></mesh>
        <mesh position={[0.2, 0.6, 0.2]} rotation={[0.2, 0, -0.2]}><capsuleGeometry args={[0.08, 0.4]} /><meshStandardMaterial color="#e74c3c" /></mesh>

        {/* Arms */}
        <mesh position={[0.4, 0.6, 0]} rotation={[0,0,-0.5]}><cylinderGeometry args={[0.02, 0.02, 0.5]} /><meshStandardMaterial color="#5d4037" /></mesh>
        <mesh position={[-0.4, 0.6, 0]} rotation={[0,0,0.5]}><cylinderGeometry args={[0.02, 0.02, 0.5]} /><meshStandardMaterial color="#5d4037" /></mesh>
    </group>
);
const SnowPile = () => (
    <group>
        <mesh position={[0, 0.1, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.8, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[0.5, 0.05, 0.2]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.5, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[-0.4, 0.08, -0.3]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.6, 16, 16]} /><meshStandardMaterial color="white" /></mesh>
    </group>
);
const MiniTree = () => (
    <group>
        <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.1, 0.1, 0.2]} /><meshStandardMaterial color="#5d4037" /></mesh>
        <group>
            <mesh position={[0, 0.6, 0]}><coneGeometry args={[0.4, 1.2, 8]} /><meshStandardMaterial color="#2d6a4f" /></mesh>
            <mesh position={[0, 0.9, 0]}><coneGeometry args={[0.3, 0.8, 8]} /><meshStandardMaterial color="#2d6a4f" /></mesh>
            {/* Lights */}
            {[...Array(8)].map((_, i) => (
                <mesh key={i} position={[Math.sin(i)*0.3, 0.3 + i*0.1, Math.cos(i)*0.3]}><sphereGeometry args={[0.04]} /><meshBasicMaterial color={['red', 'gold', 'blue'][i%3]} /></mesh>
            ))}
            <mesh position={[0, 1.3, 0]}><sphereGeometry args={[0.08]} /><meshBasicMaterial color="gold" /></mesh>
        </group>
    </group>
);
const CoffeeCup = () => (
    <group>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.08, 0.06, 0.3]} /><meshStandardMaterial color="white" /></mesh>
        <mesh position={[0, 0.31, 0]}><cylinderGeometry args={[0.085, 0.085, 0.02]} /><meshStandardMaterial color="#333" /></mesh>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.082, 0.07, 0.1]} /><meshStandardMaterial color="#a29bfe" /></mesh>
    </group>
);

const DuckFloat = () => (
    <group>
        {/* Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
            <torusGeometry args={[0.6, 0.16, 16, 32]} />
            <meshStandardMaterial color="#f1c40f" />
        </mesh>
        {/* Duck body */}
        <mesh position={[0, 0.22, 0.15]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial color="#f1c40f" />
        </mesh>
        {/* Duck head */}
        <mesh position={[0, 0.38, 0.32]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color="#f1c40f" />
        </mesh>
        {/* Beak */}
        <mesh position={[0, 0.34, 0.46]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.12, 0.06, 0.08]} />
            <meshStandardMaterial color="#e67e22" />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.05, 0.4, 0.42]}>
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshStandardMaterial color="#2d3436" />
        </mesh>
        <mesh position={[0.05, 0.4, 0.42]}>
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshStandardMaterial color="#2d3436" />
        </mesh>
    </group>
);

const DuckFeet = () => (
    <group>
        {/* Left foot */}
        <mesh position={[-0.22, 0.05, 0.1]} rotation={[-Math.PI / 2, 0, 0.1]}>
            <coneGeometry args={[0.22, 0.05, 3]} />
            <meshStandardMaterial color="#4da3ff" />
        </mesh>
        <mesh position={[-0.08, 0.05, 0.12]} rotation={[-Math.PI / 2, 0, -0.1]}>
            <coneGeometry args={[0.18, 0.05, 3]} />
            <meshStandardMaterial color="#4da3ff" />
        </mesh>

        {/* Right foot */}
        <mesh position={[0.22, 0.05, 0.1]} rotation={[-Math.PI / 2, 0, -0.1]}>
            <coneGeometry args={[0.22, 0.05, 3]} />
            <meshStandardMaterial color="#4da3ff" />
        </mesh>
        <mesh position={[0.08, 0.05, 0.12]} rotation={[-Math.PI / 2, 0, 0.1]}>
            <coneGeometry args={[0.18, 0.05, 3]} />
            <meshStandardMaterial color="#4da3ff" />
        </mesh>

        {/* Ankles */}
        <mesh position={[-0.18, 0.11, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.12]} />
            <meshStandardMaterial color="#2d3436" />
        </mesh>
        <mesh position={[0.18, 0.11, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.12]} />
            <meshStandardMaterial color="#2d3436" />
        </mesh>
    </group>
);

const SmallPicnicTable = () => (
    <group scale={2}>
        {/* Tabletop */}
        <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[1.0, 0.08, 0.6]} />
            <meshStandardMaterial color="#d08c3f" />
        </mesh>
        {/* Table legs */}
        {[
            [-0.4, 0.12, -0.22],
            [0.4, 0.12, -0.22],
            [-0.4, 0.12, 0.22],
            [0.4, 0.12, 0.22],
        ].map((pos, i) => (
            <mesh key={i} position={pos as [number, number, number]}>
                <boxGeometry args={[0.08, 0.24, 0.08]} />
                <meshStandardMaterial color="#8d6e63" />
            </mesh>
        ))}
        {/* Benches */}
        <mesh position={[0, 0.14, -0.4]}>
            <boxGeometry args={[1.0, 0.06, 0.2]} />
            <meshStandardMaterial color="#c27c35" />
        </mesh>
        <mesh position={[0, 0.14, 0.4]}>
            <boxGeometry args={[1.0, 0.06, 0.2]} />
            <meshStandardMaterial color="#c27c35" />
        </mesh>
        {/* Bench legs */}
        {[
            [-0.4, 0.07, -0.4],
            [0.4, 0.07, -0.4],
            [-0.4, 0.07, 0.4],
            [0.4, 0.07, 0.4],
        ].map((pos, i) => (
            <mesh key={`b-${i}`} position={pos as [number, number, number]}>
                <boxGeometry args={[0.06, 0.14, 0.06]} />
                <meshStandardMaterial color="#8d6e63" />
            </mesh>
        ))}
    </group>
);

const ElectricCar = ({ isOpen, onToggle }: { isOpen: boolean, onToggle: () => void }) => {
    return (
        <group onClick={(e) => { e.stopPropagation(); onToggle(); }}>
            {/* Smooth Hatchback Design */}
            
            {/* Main Chassis - Lower */}
            <mesh position={[0, 0.5, 0]}>
                <RoundedBox args={[2.2, 0.7, 3.8]} radius={0.25} smoothness={4}>
                    <meshStandardMaterial color="#a29bfe" roughness={0.3} metalness={0.1} />
                </RoundedBox>
            </mesh>
            
            {/* Cabin Top - Rounded Bubble Style */}
            <mesh position={[0, 1.1, -0.3]}>
                <RoundedBox args={[1.8, 0.7, 2.4]} radius={0.4} smoothness={8}>
                    <meshStandardMaterial color="#a29bfe" roughness={0.3} />
                </RoundedBox>
            </mesh>

            {/* Side Windows - Dark Solid Color */}
            <mesh position={[0, 1.15, -0.35]}>
                <RoundedBox args={[1.82, 0.6, 2.1]} radius={0.35} smoothness={4}>
                    <meshStandardMaterial color="#2d3436" roughness={0.1} />
                </RoundedBox>
            </mesh>

            {/* Front Windshield */}
            <mesh position={[0, 1.0, -1.6]} rotation={[0.5, 0, 0]}>
                <boxGeometry args={[1.7, 0.05, 0.8]} />
                <meshStandardMaterial color="#2d3436" roughness={0.1} />
            </mesh>

            {/* Wheels - Simple Cylinders */}
            <mesh position={[1.0, 0.35, 1.2]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.35, 0.35, 0.3]} /><meshStandardMaterial color="#2d3436" /></mesh>
            <mesh position={[-1.0, 0.35, 1.2]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.35, 0.35, 0.3]} /><meshStandardMaterial color="#2d3436" /></mesh>
            <mesh position={[1.0, 0.35, -1.2]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.35, 0.35, 0.3]} /><meshStandardMaterial color="#2d3436" /></mesh>
            <mesh position={[-1.0, 0.35, -1.2]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.35, 0.35, 0.3]} /><meshStandardMaterial color="#2d3436" /></mesh>

            {/* Tailgate / Trunk Door */}
            <group position={[0, 1.45, 1.6]} rotation={[isOpen ? -2.0 : 0, 0, 0]}>
                {/* Door Shape */}
                <mesh position={[0, -0.6, 0.1]}>
                    <RoundedBox args={[1.9, 1.2, 0.15]} radius={0.1} smoothness={2}>
                        <meshStandardMaterial color="#a29bfe" roughness={0.3} />
                    </RoundedBox>
                </mesh>
                {/* Rear Window */}
                <mesh position={[0, -0.6, 0.16]}>
                    <planeGeometry args={[1.6, 0.7]} />
                    <meshStandardMaterial color="#2d3436" />
                </mesh>
            </group>

            {/* Clean Interior - Visible when open */}
            {isOpen && (
                <group position={[0, 0.6, 1.3]}>
                    {/* Trunk Floor - Solid Clean Color */}
                    <mesh position={[0, -0.1, -0.2]} rotation={[-0.1, 0, 0]}>
                        <boxGeometry args={[1.8, 0.1, 1.5]} />
                        <meshStandardMaterial color="#dfe6e9" />
                    </mesh>
                    
                    {/* Cozy Yellow Sleeping Bag - Simple Capsule Shape */}
                    <mesh position={[0, 0.05, -0.2]} rotation={[0, 0, Math.PI/2]}>
                        <capsuleGeometry args={[0.25, 1.2, 4, 8]} />
                        <meshStandardMaterial color="#f1c40f" roughness={0.8} />
                    </mesh>
                    
                    {/* Pillow */}
                    <mesh position={[0.5, 0.15, -0.7]} rotation={[0.1, 0.2, 0]}>
                        <boxGeometry args={[0.5, 0.15, 0.3]} />
                        <meshStandardMaterial color="white" />
                    </mesh>
                </group>
            )}
        </group>
    );
}

// --- 3D Animal Models --- (Kept same as previous)
const AnimalLeg = ({ position }: { position: [number, number, number] }) => (
    <mesh position={position}>
        <cylinderGeometry args={[0.04, 0.04, 0.25]} />
        <meshToonMaterial color="#bdc3c7" />
    </mesh>
);

const QuadrupedAnimal = ({ color, ears, tail }: { color: string, ears: 'POINTY' | 'FLOPPY' | 'ROUND', tail: 'LONG' | 'SHORT' | 'CURLY' }) => {
    return (
        <group>
            <mesh position={[0, 0.25, 0]} castShadow>
                <boxGeometry args={[0.25, 0.25, 0.45]} />
                <meshToonMaterial color={color} />
            </mesh>
            <mesh position={[0.1, 0.1, 0.15]}><cylinderGeometry args={[0.035, 0.03, 0.25]} /><meshToonMaterial color={color} /></mesh>
            <mesh position={[-0.1, 0.1, 0.15]}><cylinderGeometry args={[0.035, 0.03, 0.25]} /><meshToonMaterial color={color} /></mesh>
            <mesh position={[0.1, 0.1, -0.15]}><cylinderGeometry args={[0.035, 0.03, 0.25]} /><meshToonMaterial color={color} /></mesh>
            <mesh position={[-0.1, 0.1, -0.15]}><cylinderGeometry args={[0.035, 0.03, 0.25]} /><meshToonMaterial color={color} /></mesh>
            <group position={[0, 0.45, 0.25]}>
                <mesh><boxGeometry args={[0.28, 0.25, 0.25]} /><meshToonMaterial color={color} /></mesh>
                <mesh position={[0.08, 0.02, 0.13]}><sphereGeometry args={[0.025]} /><meshBasicMaterial color="#111" /></mesh>
                <mesh position={[-0.08, 0.02, 0.13]}><sphereGeometry args={[0.025]} /><meshBasicMaterial color="#111" /></mesh>
                <mesh position={[0, -0.05, 0.13]}><sphereGeometry args={[0.03]} /><meshBasicMaterial color="#333" /></mesh>
                {ears === 'POINTY' && (
                    <>
                        <mesh position={[0.1, 0.15, 0]} rotation={[0,0,-0.2]}><coneGeometry args={[0.06, 0.15]} /><meshToonMaterial color={color} /></mesh>
                        <mesh position={[-0.1, 0.15, 0]} rotation={[0,0,0.2]}><coneGeometry args={[0.06, 0.15]} /><meshToonMaterial color={color} /></mesh>
                    </>
                )}
                {ears === 'FLOPPY' && (
                     <>
                        <mesh position={[0.15, 0, 0]} rotation={[0,0,-0.5]}><boxGeometry args={[0.05, 0.15, 0.1]} /><meshToonMaterial color={color} /></mesh>
                        <mesh position={[-0.15, 0, 0]} rotation={[0,0,0.5]}><boxGeometry args={[0.05, 0.15, 0.1]} /><meshToonMaterial color={color} /></mesh>
                    </>
                )}
                {ears === 'ROUND' && (
                    <>
                        <mesh position={[0.12, 0.15, 0]}><sphereGeometry args={[0.06]} /><meshToonMaterial color={color} /></mesh>
                        <mesh position={[-0.12, 0.15, 0]}><sphereGeometry args={[0.06]} /><meshToonMaterial color={color} /></mesh>
                    </>
                )}
            </group>
            {tail === 'LONG' && <mesh position={[0, 0.3, -0.25]} rotation={[0.5,0,0]}><cylinderGeometry args={[0.02, 0.01, 0.3]} /><meshToonMaterial color={color} /></mesh>}
            {tail === 'SHORT' && <mesh position={[0, 0.3, -0.25]} rotation={[0.5,0,0]}><sphereGeometry args={[0.05]} /><meshToonMaterial color={color} /></mesh>}
            {tail === 'CURLY' && <mesh position={[0, 0.35, -0.2]}><torusGeometry args={[0.06, 0.02]} /><meshToonMaterial color={color} /></mesh>}
        </group>
    );
};

const Maltese = () => <QuadrupedAnimal color="white" ears="FLOPPY" tail="CURLY" />;

const TurtleModel = () => (
    <group>
        <mesh position={[0, 0.15, 0]} scale={[1, 0.6, 1.2]}><sphereGeometry args={[0.3]} /><meshStandardMaterial color="#27ae60" /></mesh>
        <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.5, 0.1, 0.7]} /><meshStandardMaterial color="#e67e22" /></mesh>
        <mesh position={[0, 0.15, 0.4]}><sphereGeometry args={[0.12]} /><meshToonMaterial color="#2ecc71" /></mesh>
        <mesh position={[0.06, 0.18, 0.5]}><sphereGeometry args={[0.015]} /><meshBasicMaterial color="black" /></mesh>
        <mesh position={[-0.06, 0.18, 0.5]}><sphereGeometry args={[0.015]} /><meshBasicMaterial color="black" /></mesh>
        <mesh position={[0.25, 0.05, 0.25]}><sphereGeometry args={[0.08]} /><meshToonMaterial color="#2ecc71" /></mesh>
        <mesh position={[-0.25, 0.05, 0.25]}><sphereGeometry args={[0.08]} /><meshToonMaterial color="#2ecc71" /></mesh>
        <mesh position={[0.25, 0.05, -0.25]}><sphereGeometry args={[0.08]} /><meshToonMaterial color="#2ecc71" /></mesh>
        <mesh position={[-0.25, 0.05, -0.25]}><sphereGeometry args={[0.08]} /><meshToonMaterial color="#2ecc71" /></mesh>
    </group>
);

const BirdModel = () => (
    <group position={[0, 0.3, 0]}>
         <mesh><sphereGeometry args={[0.2]} /><meshToonMaterial color="white" /></mesh>
         <mesh position={[0, 0.1, 0.15]}><sphereGeometry args={[0.12]} /><meshToonMaterial color="white" /></mesh>
         <mesh position={[0, 0.1, 0.25]} rotation={[0.2,0,0]}><coneGeometry args={[0.04, 0.1]} /><meshStandardMaterial color="#f1c40f" /></mesh>
         <mesh position={[0.06, 0.15, 0.22]}><sphereGeometry args={[0.015]} /><meshBasicMaterial color="black" /></mesh>
         <mesh position={[-0.06, 0.15, 0.22]}><sphereGeometry args={[0.015]} /><meshBasicMaterial color="black" /></mesh>
         <mesh position={[0.18, 0, 0]} rotation={[0,0,-0.5]} scale={[0.2, 0.05, 0.1]}><sphereGeometry args={[1, 16, 12]} /><meshToonMaterial color="white" /></mesh>
         <mesh position={[-0.18, 0, 0]} rotation={[0,0,0.5]} scale={[0.2, 0.05, 0.1]}><sphereGeometry args={[1, 16, 12]} /><meshToonMaterial color="white" /></mesh>
         <mesh position={[0.05, -0.2, 0]}><cylinderGeometry args={[0.01, 0.01, 0.15]} /><meshBasicMaterial color="#e67e22" /></mesh>
         <mesh position={[-0.05, -0.2, 0]}><cylinderGeometry args={[0.01, 0.01, 0.15]} /><meshBasicMaterial color="#e67e22" /></mesh>
    </group>
);

const KoalaModel = ({ color = "#95a5a6" }) => (
     <group>
        <mesh position={[0, 0.3, 0]}><capsuleGeometry args={[0.2, 0.4]} /><meshToonMaterial color={color} /></mesh>
        <group position={[0, 0.55, 0.05]}>
             <mesh><sphereGeometry args={[0.22]} /><meshToonMaterial color={color} /></mesh>
             <mesh position={[0.2, 0.15, 0]}><sphereGeometry args={[0.1]} /><meshToonMaterial color={color} /></mesh>
             <mesh position={[-0.2, 0.15, 0]}><sphereGeometry args={[0.1]} /><meshToonMaterial color={color} /></mesh>
             <mesh position={[0, 0, 0.2]} scale={[1, 1.5, 0.8]}><sphereGeometry args={[0.05]} /><meshBasicMaterial color="#2d3436" /></mesh>
             <mesh position={[0.08, 0.05, 0.18]}><sphereGeometry args={[0.02]} /><meshBasicMaterial color="black" /></mesh>
             <mesh position={[-0.08, 0.05, 0.18]}><sphereGeometry args={[0.02]} /><meshBasicMaterial color="black" /></mesh>
        </group>
        <mesh position={[0.15, 0.35, 0.1]} rotation={[0,0,-0.5]}><capsuleGeometry args={[0.05, 0.25]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[-0.15, 0.35, 0.1]} rotation={[0,0,0.5]}><capsuleGeometry args={[0.05, 0.25]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0.1, 0.1, 0.1]}><capsuleGeometry args={[0.06, 0.25]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[-0.1, 0.1, 0.1]}><capsuleGeometry args={[0.06, 0.25]} /><meshToonMaterial color={color} /></mesh>
     </group>
);

const QuokkaModel = () => (
    <group>
        {/* Body */}
        <mesh position={[0, 0.28, 0]}><capsuleGeometry args={[0.22, 0.32]} /><meshToonMaterial color="#b97a4f" /></mesh>
        <mesh position={[0, 0.22, 0.05]} scale={[0.9, 0.7, 0.9]}><sphereGeometry args={[0.16]} /><meshToonMaterial color="#d9a46f" /></mesh>

        {/* Head */}
        <group position={[0, 0.55, 0.08]}>
            <mesh><sphereGeometry args={[0.22]} /><meshToonMaterial color="#b97a4f" /></mesh>
            {/* Ears */}
            <mesh position={[0.14, 0.16, -0.02]}><sphereGeometry args={[0.06]} /><meshToonMaterial color="#b97a4f" /></mesh>
            <mesh position={[-0.14, 0.16, -0.02]}><sphereGeometry args={[0.06]} /><meshToonMaterial color="#b97a4f" /></mesh>
            {/* Muzzle */}
            <mesh position={[0, -0.02, 0.18]} scale={[1, 0.7, 1.1]}>
                <sphereGeometry args={[0.11]} />
                <meshToonMaterial color="#e4b47b" />
            </mesh>
            <mesh position={[0, 0.02, 0.26]}><sphereGeometry args={[0.03]} /><meshBasicMaterial color="#2d3436" /></mesh>
            {/* Eyes */}
            <mesh position={[0.08, 0.05, 0.17]}><sphereGeometry args={[0.02]} /><meshBasicMaterial color="#111" /></mesh>
            <mesh position={[-0.08, 0.05, 0.17]}><sphereGeometry args={[0.02]} /><meshBasicMaterial color="#111" /></mesh>
            {/* Smile */}
            <mesh position={[0, -0.03, 0.2]} rotation={[0, 0, 0]}>
                <torusGeometry args={[0.04, 0.006, 8, 16, Math.PI]} />
                <meshBasicMaterial color="#5d4037" />
            </mesh>
        </group>

        {/* Legs */}
        <mesh position={[0.12, 0.08, 0.12]}><capsuleGeometry args={[0.06, 0.18]} /><meshToonMaterial color="#a8683f" /></mesh>
        <mesh position={[-0.12, 0.08, 0.12]}><capsuleGeometry args={[0.06, 0.18]} /><meshToonMaterial color="#a8683f" /></mesh>
        <mesh position={[0.12, 0.08, -0.08]}><capsuleGeometry args={[0.06, 0.18]} /><meshToonMaterial color="#a8683f" /></mesh>
        <mesh position={[-0.12, 0.08, -0.08]}><capsuleGeometry args={[0.06, 0.18]} /><meshToonMaterial color="#a8683f" /></mesh>

        {/* Tail */}
        <mesh position={[0, 0.2, -0.22]} rotation={[0.6, 0, 0]}>
            <capsuleGeometry args={[0.04, 0.16]} />
            <meshToonMaterial color="#a8683f" />
        </mesh>
    </group>
);

const CatModel = ({ base = "#f1c40f", spot = "#d35400", spots = false }: { base?: string; spot?: string; spots?: boolean }) => (
    <group>
        {/* Body */}
        <mesh position={[0, 0.22, 0]}><capsuleGeometry args={[0.18, 0.38]} /><meshToonMaterial color={base} /></mesh>
        <mesh position={[0, 0.18, 0]} scale={[1.1, 0.6, 1.2]}><sphereGeometry args={[0.18]} /><meshToonMaterial color={base} /></mesh>

        {/* Head */}
        <group position={[0, 0.5, 0.22]}>
            <mesh><sphereGeometry args={[0.2]} /><meshToonMaterial color={base} /></mesh>
            {/* Ears */}
            <mesh position={[0.12, 0.16, -0.02]} rotation={[0, 0, 0.2]}><coneGeometry args={[0.06, 0.16]} /><meshToonMaterial color={base} /></mesh>
            <mesh position={[-0.12, 0.16, -0.02]} rotation={[0, 0, -0.2]}><coneGeometry args={[0.06, 0.16]} /><meshToonMaterial color={base} /></mesh>
            {/* Eyes */}
            <mesh position={[0.07, 0.05, 0.16]}><sphereGeometry args={[0.02]} /><meshBasicMaterial color="#111" /></mesh>
            <mesh position={[-0.07, 0.05, 0.16]}><sphereGeometry args={[0.02]} /><meshBasicMaterial color="#111" /></mesh>
            {/* Nose */}
            <mesh position={[0, 0.02, 0.2]}><sphereGeometry args={[0.02]} /><meshBasicMaterial color="#333" /></mesh>
            {/* Whiskers - horizontal, slightly inward */}
            {[0.03, 0, -0.03].map((y, i) => (
                <mesh key={`wh-r-${i}`} position={[0.12, y, 0.18]} rotation={[0, -0.25, Math.PI / 2]}>
                    <cylinderGeometry args={[0.003, 0.003, 0.16]} />
                    <meshBasicMaterial color="#333" />
                </mesh>
            ))}
            {[0.03, 0, -0.03].map((y, i) => (
                <mesh key={`wh-l-${i}`} position={[-0.12, y, 0.18]} rotation={[0, 0.25, Math.PI / 2]}>
                    <cylinderGeometry args={[0.003, 0.003, 0.16]} />
                    <meshBasicMaterial color="#333" />
                </mesh>
            ))}
        </group>

        {/* Legs - quadruped stance */}
        <mesh position={[0.12, 0.08, 0.18]} rotation={[0.1, 0, 0]}>
            <capsuleGeometry args={[0.045, 0.2]} />
            <meshToonMaterial color={base} />
        </mesh>
        <mesh position={[-0.12, 0.08, 0.18]} rotation={[0.1, 0, 0]}>
            <capsuleGeometry args={[0.045, 0.2]} />
            <meshToonMaterial color={base} />
        </mesh>
        <mesh position={[0.12, 0.08, -0.14]} rotation={[-0.1, 0, 0]}>
            <capsuleGeometry args={[0.045, 0.2]} />
            <meshToonMaterial color={base} />
        </mesh>
        <mesh position={[-0.12, 0.08, -0.14]} rotation={[-0.1, 0, 0]}>
            <capsuleGeometry args={[0.045, 0.2]} />
            <meshToonMaterial color={base} />
        </mesh>

        {/* Tail */}
        <mesh position={[0, 0.28, -0.32]} rotation={[0.9, 0, 0]}>
            <capsuleGeometry args={[0.035, 0.4]} />
            <meshToonMaterial color={base} />
        </mesh>

        {spots && (
            <group>
                <mesh position={[0.12, 0.25, 0.05]}><sphereGeometry args={[0.05]} /><meshToonMaterial color={spot} /></mesh>
                <mesh position={[-0.1, 0.18, -0.08]}><sphereGeometry args={[0.04]} /><meshToonMaterial color={spot} /></mesh>
                <mesh position={[0.02, 0.32, -0.12]}><sphereGeometry args={[0.035]} /><meshToonMaterial color={spot} /></mesh>
            </group>
        )}
    </group>
);


// --- Camera Controller ---
const CameraController = ({ playerRef, controlsRef, isEditMode }: { playerRef: React.RefObject<THREE.Group>, controlsRef: React.RefObject<any>, isEditMode?: boolean }) => {
  const prevPos = useRef(new THREE.Vector3());
  const isInitialized = useRef(false);
  useFrame((state) => {
    if (!playerRef.current || !controlsRef.current) return;
    
    // In edit mode, keep camera still
    if (isEditMode) return;
    
    const currentPos = playerRef.current.position;
    if (!isInitialized.current) {
      prevPos.current.copy(currentPos);
      isInitialized.current = true;
      controlsRef.current.target.set(currentPos.x, currentPos.y + 1, currentPos.z);
      return;
    }
    const delta = new THREE.Vector3().subVectors(currentPos, prevPos.current);
    if (delta.lengthSq() > 0) {
      state.camera.position.add(delta);
      controlsRef.current.target.add(delta);
    }
    prevPos.current.copy(currentPos);
  });
  return null;
};

// --- Avatar Component ---
const Player = ({ avatar, playerRef, isPartner = false, moveTarget, setMoveTarget, obstacles = [], getGroundY, cookingRecipe }: { cookingRecipe?: string; avatar: AvatarState, playerRef: React.RefObject<THREE.Group>, isPartner?: boolean, moveTarget?: [number, number, number] | null, setMoveTarget?: (target: [number, number, number] | null) => void, obstacles?: Array<{ position: [number, number, number]; radius: number }>, getGroundY?: (x: number, z: number) => number }) => {
  const bikeMoving = useRef(false);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);
  const avoidVec = useMemo(() => new THREE.Vector3(), []);
  const steerVec = useMemo(() => new THREE.Vector3(), []);
  const nextPos = useMemo(() => new THREE.Vector3(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const camVec = useMemo(() => new THREE.Vector3(), []);
  
  // Jump State
  const velocityY = useRef(0);
  const isJumping = useRef(false);
  const [isBlinking, setIsBlinking] = useState(false);

  // Blinking Logic
  useEffect(() => {
    const blinkLoop = () => {
        const nextBlink = Math.random() * 3000 + 2000;
        setTimeout(() => {
            setIsBlinking(true);
            setTimeout(() => {
                setIsBlinking(false);
                blinkLoop();
            }, 150);
        }, nextBlink);
    };
    blinkLoop();
  }, []);

  // Combine refs if passed
  useEffect(() => {
      if(playerRef && groupRef.current) {
          (playerRef as React.MutableRefObject<THREE.Group>).current = groupRef.current;
      }
  }, [playerRef]);

  const [, getKeys] = useKeyboardControls();

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    let isMoving = false;
    let wantsJump = false;
    
    // Only main avatar moves with keyboard/mobile
    if (!isPartner && (avatar.pose === 'IDLE' || avatar.pose === 'RIDE')) {
        const { forward, backward, left, right, jump } = getKeys();
        
        // Merge inputs
        const isForward = forward;
        const isBackward = backward;
        const isLeft = left;
        const isRight = right;
        const isJump = jump;
        const hasManualInput = isForward || isBackward || isLeft || isRight || isJump;
        wantsJump = isJump;

        const applySteeredMove = (dir: THREE.Vector3) => {
            if (dir.lengthSq() === 0) return { moved: false, moveVec: tempVec.set(0, 0, 0) };
            const desiredDir = dir.clone().normalize();
            const stepSize = MOVEMENT_SPEED * (avatar.pose === 'RIDE' ? 1.65 : 1) * delta;
            const currentX = groupRef.current!.position.x;
            const currentZ = groupRef.current!.position.z;
            nextPos.set(currentX, 0, currentZ).addScaledVector(desiredDir, stepSize);

            avoidVec.set(0, 0, 0);
            obstacles.forEach(obs => {
                const minDist = obs.radius + 0.35;
                tempVec.set(obs.position[0], 0, obs.position[2]);
                const dist = nextPos.distanceTo(tempVec);
                if (dist < minDist) {
                    const away = nextPos.clone().sub(tempVec);
                    if (away.lengthSq() < 0.0001) {
                        away.set(desiredDir.z, 0, -desiredDir.x);
                    }
                    away.normalize().multiplyScalar((minDist - dist) / minDist);
                    avoidVec.add(away);
                }
            });

            if (avoidVec.lengthSq() > 0) {
                steerVec.copy(desiredDir).addScaledVector(avoidVec, 1.6).normalize();
                nextPos.set(currentX, 0, currentZ).addScaledVector(steerVec, stepSize);
            }

            if (nextPos.length() > ISLAND_RADIUS - 1) nextPos.setLength(ISLAND_RADIUS - 1);

            obstacles.forEach(obs => {
                const minDist = obs.radius + 0.3;
                tempVec.set(obs.position[0], 0, obs.position[2]);
                const dist = nextPos.distanceTo(tempVec);
                if (dist < minDist) {
                    const away = nextPos.clone().sub(tempVec);
                    if (away.lengthSq() < 0.0001) {
                        away.set(desiredDir.z, 0, -desiredDir.x);
                    }
                    away.normalize();
                    nextPos.copy(tempVec).addScaledVector(away, minDist);
                }
            });

            if (nextPos.length() > ISLAND_RADIUS - 1) nextPos.setLength(ISLAND_RADIUS - 1);

            const moveVec = new THREE.Vector3(nextPos.x - currentX, 0, nextPos.z - currentZ);
            if (moveVec.lengthSq() > 0.00001) {
                groupRef.current!.position.x = nextPos.x;
                groupRef.current!.position.z = nextPos.z;
                return { moved: true, moveVec };
            }
            return { moved: false, moveVec };
        };

        if (hasManualInput) {
            if (moveTarget && setMoveTarget) setMoveTarget(null);
            const velocity = new THREE.Vector3();
            if (isForward) velocity.z -= 1;
            if (isBackward) velocity.z += 1;
            if (isLeft) velocity.x -= 1;
            if (isRight) velocity.x += 1;
            
            // Horizontal Movement
            if (velocity.length() > 0) {
                const { moved, moveVec } = applySteeredMove(velocity);
                isMoving = moved;
                if (moved) {
                    const targetRotation = Math.atan2(moveVec.x, moveVec.z);
                    const angleDiff = targetRotation - groupRef.current.rotation.y;
                    let normalizedDiff = ((angleDiff + Math.PI) % (2 * Math.PI)) - Math.PI;
                    groupRef.current.rotation.y += normalizedDiff * 0.15;
                }
            }
        } else if (moveTarget) {
            const target = new THREE.Vector3(moveTarget[0], 0, moveTarget[2]);
            const toTarget = target.clone().sub(groupRef.current.position);
            toTarget.y = 0;
            const dist = toTarget.length();
            if (dist < 0.15) {
                if (setMoveTarget) setMoveTarget(null);
            } else {
                const { moved, moveVec } = applySteeredMove(toTarget);
                isMoving = moved;
                if (moved) {
                    const targetRotation = Math.atan2(moveVec.x, moveVec.z);
                    const angleDiff = targetRotation - groupRef.current.rotation.y;
                    let normalizedDiff = ((angleDiff + Math.PI) % (2 * Math.PI)) - Math.PI;
                    groupRef.current.rotation.y += normalizedDiff * 0.15;
                }
            }
        }

    }

    const groundY = getGroundY ? getGroundY(groupRef.current.position.x, groupRef.current.position.z) : 0;

    // Jump Logic
    if (wantsJump && !isJumping.current && groupRef.current.position.y <= groundY + 0.1) {
        velocityY.current = 5; // Initial jump velocity
        isJumping.current = true;
    }

    // Apply Physics (Gravity)
    if (avatar.pose === 'IDLE' && (isJumping.current || groupRef.current.position.y > groundY)) {
        velocityY.current -= 9.8 * delta; // Gravity
        groupRef.current.position.y += velocityY.current * delta;

        // Ground collision
        if (groupRef.current.position.y <= groundY) {
            groupRef.current.position.y = groundY;
            velocityY.current = 0;
            isJumping.current = false;
        }
    }

    if (avatar.pose !== 'IDLE') {
        velocityY.current = 0;
        isJumping.current = false;
    }

    bikeMoving.current = isMoving;
    if (avatar.pose === 'RIDE') {
        groupRef.current.rotation.x = 0;
        groupRef.current.rotation.z = 0;
        groupRef.current.position.y = groundY + 0.22;
        const pedal = isMoving ? Math.sin(state.clock.elapsedTime * 8) * 0.65 : 0;
        if (leftLeg.current) leftLeg.current.rotation.set(-0.5 + pedal, 0, 0);
        if (rightLeg.current) rightLeg.current.rotation.set(-0.5 - pedal, 0, 0);
        if (leftArm.current) leftArm.current.rotation.set(-1.1, 0, 0.08);
        if (rightArm.current) rightArm.current.rotation.set(-1.1, 0, -0.08);
        return;
    }
    if (avatar.pose === 'YOGA') {
        const breath = (Math.sin(state.clock.elapsedTime * 0.8) + 1) / 2;
        groupRef.current.rotation.set(0, avatar.rotation[1], Math.sin(state.clock.elapsedTime * 0.4) * 0.07);
        groupRef.current.position.y = groundY + 0.035;
        if (leftArm.current) leftArm.current.rotation.set(-0.1, 0, 0.35 + breath * 2.1);
        if (rightArm.current) rightArm.current.rotation.set(-0.1, 0, -0.35 - breath * 2.1);
        if (leftLeg.current) leftLeg.current.rotation.set(0, 0, 0.1);
        if (rightLeg.current) rightLeg.current.rotation.set(0, 0, -0.1);
        return;
    }
    if (leftLeg.current) leftLeg.current.rotation.z = 0;
    if (rightLeg.current) rightLeg.current.rotation.z = 0;
    if (leftArm.current) { leftArm.current.rotation.y = 0; leftArm.current.rotation.z = 0; }
    if (rightArm.current) { rightArm.current.rotation.y = 0; rightArm.current.rotation.z = 0; }
    // Cooking uses the station's facing direction rather than the camera direction.
    if (avatar.pose === 'COOK') {
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY;
        if (leftArm.current) leftArm.current.rotation.set(-0.9 + Math.sin(state.clock.elapsedTime * 4) * 0.12, 0, 0.12);
        if (rightArm.current) rightArm.current.rotation.set(cookingRecipe === 'drip' ? -1.4 + Math.sin(state.clock.elapsedTime * 2) * 0.08 : -1.05 + Math.sin(state.clock.elapsedTime * 6) * 0.22, Math.sin(state.clock.elapsedTime * 3) * 0.15, cookingRecipe === 'riceball' ? -0.45 : -0.12);
        if (leftLeg.current) leftLeg.current.rotation.x = 0;
        if (rightLeg.current) rightLeg.current.rotation.x = 0;
        return;
    }
    // Poses Logic
    if (avatar.pose === 'SIT') {
        if(groupRef.current) {
            groupRef.current.rotation.x = 0;
            groupRef.current.rotation.z = 0;
            camVec.set(
                state.camera.position.x - groupRef.current.position.x,
                0,
                state.camera.position.z - groupRef.current.position.z
            );
            if (camVec.lengthSq() > 0.0001) {
                groupRef.current.rotation.y = Math.atan2(camVec.x, camVec.z);
            }
            groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        }
        if(leftLeg.current) leftLeg.current.rotation.x = -Math.PI / 2;
        if(rightLeg.current) rightLeg.current.rotation.x = -Math.PI / 2;
        return; 
    } else if (avatar.pose === 'LIE') {
        if(groupRef.current) {
            groupRef.current.rotation.x = -Math.PI / 2; 
            groupRef.current.rotation.y = 0;
            groupRef.current.rotation.z = 0;
            groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        }
        if(leftLeg.current) leftLeg.current.rotation.x = 0;
        if(rightLeg.current) rightLeg.current.rotation.x = 0;
        if (leftArm.current) leftArm.current.rotation.set(0.08, 0, 0.12);
        if (rightArm.current) rightArm.current.rotation.set(0.08, 0, -0.12);
        return;
    } else {
        // IDLE / STAND
        if(groupRef.current && !isJumping.current) {
            groupRef.current.rotation.x = 0;
            groupRef.current.rotation.z = 0;
            groupRef.current.position.y = groundY;
        }
    }

    // Walking Animation
    if (isMoving && !isJumping.current && leftLeg.current && rightLeg.current && leftArm.current && rightArm.current) {
        const tLeg = state.clock.elapsedTime * 6;
        const tArm = state.clock.elapsedTime * 2;
        leftLeg.current.rotation.x = Math.sin(tLeg) * 0.6;
        rightLeg.current.rotation.x = Math.sin(tLeg + Math.PI) * 0.6;
        leftArm.current.rotation.x = Math.sin(tArm + Math.PI) * 0.25;
        rightArm.current.rotation.x = Math.sin(tArm) * 0.25;
    } else if (isJumping.current && leftLeg.current && rightLeg.current && leftArm.current && rightArm.current) {
        leftLeg.current.rotation.x = 0.5;
        rightLeg.current.rotation.x = -0.5;
        leftArm.current.rotation.x = -1.6;
        rightArm.current.rotation.x = 1.6;
    } else if (leftLeg.current && rightLeg.current) {
        leftLeg.current.rotation.x = THREE.MathUtils.lerp(leftLeg.current.rotation.x, 0, 0.1);
        rightLeg.current.rotation.x = THREE.MathUtils.lerp(rightLeg.current.rotation.x, 0, 0.1);
        if(leftArm.current) leftArm.current.rotation.x = THREE.MathUtils.lerp(leftArm.current.rotation.x, 0, 0.1);
        if(rightArm.current) rightArm.current.rotation.x = THREE.MathUtils.lerp(rightArm.current.rotation.x, 0, 0.1);
    }
  });

  const skinToneMap: Record<string, string> = {
    TONE1: '#ffdecb',
    TONE2: '#f2c4a4',
    TONE3: '#d79a7a',
    TONE4: '#b87958'
  };
  const skinColor = skinToneMap[avatar.skinTone] ?? '#ffdecb';
  const blushTexture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
  const checkMarkShape = useMemo(() => {
    const shape = new THREE.Shape();
    // V-shaped check: left tail a bit longer, right tail longest
    shape.moveTo(-0.36, 0.12);
    shape.lineTo(-0.22, -0.14);
    shape.lineTo(-0.12, -0.06);
    shape.lineTo(0.34, -0.32);
    shape.lineTo(0.46, -0.22);
    shape.lineTo(-0.04, 0.24);
    shape.lineTo(-0.26, 0.18);
    shape.closePath();
    return shape;
  }, []);

  const purpleGradientSkirtTexture = useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#5b2bd9');
    grad.addColorStop(1, '#7ecbff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const getLegColor = () => {
    switch(avatar.outfit) {
        case 'WHITE_SPA_ROBE': case 'WHITE_TOWEL_WRAP': return skinColor;
        case 'JEANS_BLOUSE': return '#3498db'; 
        case 'YELLOW_SHORTS': return '#333'; 
        case 'GREEN_ONEPIECE': return skinColor;
        case 'BURGUNDY_SWEAT_JEAN_SKIRT': return '#7a1f2b';
        case 'BLACK_CHIC': return '#2c3e50'; 
        case 'BLACK_SUIT': return '#2d3436';
        case 'WHITE_SHIRT_JEANS': return '#3498db';
        case 'NAVY_HOODIE': return '#8d6e63'; 
        case 'GREY_HOODIE': return '#2d3436';
        case 'YELLOW_RAINCOAT': return '#95a5a6';
        case 'PINK_BIKINI': return skinColor;
        case 'SKY_BIKINI_SKIRT': return skinColor;
        case 'PURPLE_BIKINI_GRADIENT_SKIRT': return skinColor;
        case 'BLACK_ONEPIECE': return skinColor;
        case 'BLACK_BOXERS': return skinColor; 
        case 'BLACK_RASHGUARD': return '#2d3436';
        default: return '#333';
    }
  }

  const getBody = () => {
    const shoulderWidth = torsoW;
    const torsoHeight = torsoH;
    const torsoDepth = torsoD;

    switch(avatar.outfit) {
        case 'WHITE_SPA_ROBE':
        case 'WHITE_TOWEL_WRAP':
            return <group position={[0, bodyCenterY, 0]}><SpaOutfit robe={avatar.outfit === 'WHITE_SPA_ROBE'} skin={skinColor} seated={avatar.pose === 'SIT'} /></group>;
        case 'PINK_BIKINI':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Skin Torso */}
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    {/* Bikini Top (continuous wrap) */}
                    <mesh position={[0, 0.1, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.02, 0.15, torsoDepth + 0.04]} />
                        <meshToonMaterial color="#ff69b4" />
                    </mesh>
                    {/* Bikini Bottom */}
                    <mesh position={[0, -0.22, 0]}><SoftBoxGeometry args={[shoulderWidth + 0.01, 0.12, torsoDepth + 0.01]} /><meshToonMaterial color="#ff69b4" /></mesh>
                </group>
            );
        case 'SKY_BIKINI_SKIRT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Skin Torso */}
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    {/* Bikini Top */}
                    <mesh position={[0, 0.1, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.02, 0.15, torsoDepth + 0.04]} />
                        <meshToonMaterial color="#7ecbff" />
                    </mesh>
                    {/* Bikini Bottom */}
                    <mesh position={[0, -0.25, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.01, 0.1, torsoDepth + 0.01]} />
                        <meshToonMaterial color="#7ecbff" />
                    </mesh>
                    {/* Skirt (fitted) */}
                    <mesh position={[0, -0.22, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.02, 0.16, torsoDepth + 0.04]} />
                        <meshToonMaterial color="#7ecbff" />
                    </mesh>
                </group>
            );
        case 'PURPLE_BIKINI_GRADIENT_SKIRT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Skin Torso */}
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    {/* Bikini Top */}
                    <mesh position={[0, 0.1, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.02, 0.15, torsoDepth + 0.04]} />
                        <meshToonMaterial color="#5b2bd9" />
                    </mesh>
                    {/* Bikini Bottom */}
                    <mesh position={[0, -0.25, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.01, 0.1, torsoDepth + 0.01]} />
                        <meshToonMaterial color="#5b2bd9" />
                    </mesh>
                    {/* Gradient Skirt (fitted) */}
                    <mesh position={[0, -0.14, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.02, 0.24, torsoDepth + 0.04]} />
                        <meshToonMaterial map={purpleGradientSkirtTexture} color="white" />
                    </mesh>
                </group>
            );
        case 'BLACK_ONEPIECE':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#2d3436" /></mesh>
                    {/* White check mark */}
                    <mesh position={[0.03, 0.08, 0.12]} rotation={[0, 0, Math.PI - 0.2]} scale={[-0.28, 0.28, 0.28]}>
                        <shapeGeometry args={[checkMarkShape]} />
                        <meshBasicMaterial color="white" side={THREE.DoubleSide} />
                    </mesh>
                    <mesh position={[0, -0.25, 0]}><SoftBoxGeometry args={[shoulderWidth + 0.01, 0.1, torsoDepth + 0.01]} /><meshToonMaterial color="#2d3436" /></mesh>
                </group>
            );
        case 'BLACK_BOXERS':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.25, 0]}><SoftBoxGeometry args={[shoulderWidth + 0.01, 0.15, torsoDepth + 0.01]} /><meshToonMaterial color="#2d3436" /></mesh>
                </group>
            );
        case 'BLACK_RASHGUARD':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#2d3436" /></mesh>
                    <mesh position={[0, -0.25, 0]}><SoftBoxGeometry args={[shoulderWidth + 0.01, 0.1, torsoDepth + 0.01]} /><meshToonMaterial color="#2d3436" /></mesh>
                </group>
            );
        case 'JEANS_BLOUSE': 
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="white" /></mesh>
                    <mesh position={[0, -0.25, 0]}><SoftBoxGeometry args={[shoulderWidth + 0.02, 0.1, torsoDepth + 0.02]} /><meshToonMaterial color="#3498db" /></mesh>
                </group>
            );
        case 'YELLOW_SHORTS':
            return (
                <group position={[0, bodyCenterY, 0]}>
                     <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#f1c40f" /></mesh>
                     <mesh position={[0, -0.25, 0]}><SoftBoxGeometry args={[shoulderWidth + 0.02, 0.1, torsoDepth + 0.02]} /><meshToonMaterial color="#333" /></mesh>
                </group>
            );
        case 'GREEN_ONEPIECE': {
            const skirtHeight = 0.42;
            const skirtTopY = -0.04;
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Base body shape */}
                    <mesh>
                        <SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} />
                        <meshToonMaterial color={skinColor} />
                    </mesh>
                    {/* Dress bodice */}
                    <mesh position={[0, 0.02, 0.01]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.04, torsoHeight * 0.9, torsoDepth + 0.06]} />
                        <meshToonMaterial color="#6fbf4b" />
                    </mesh>
                    {/* Thin straps */}
                    <mesh position={[shoulderWidth / 2 - 0.055, torsoHeight / 2 - 0.035, 0]}>
                        <SoftBoxGeometry args={[0.03, 0.08, torsoDepth + 0.08]} />
                        <meshToonMaterial color="#6fbf4b" />
                    </mesh>
                    <mesh position={[-(shoulderWidth / 2 - 0.055), torsoHeight / 2 - 0.035, 0]}>
                        <SoftBoxGeometry args={[0.03, 0.08, torsoDepth + 0.08]} />
                        <meshToonMaterial color="#6fbf4b" />
                    </mesh>
                    {/* Fitted midi skirt */}
                    <mesh position={[0, skirtTopY - skirtHeight / 2 + 0.02, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.02, skirtHeight, torsoDepth + 0.05]} />
                        <meshToonMaterial color="#5aa63c" />
                    </mesh>
                </group>
            );
        }
        case 'BURGUNDY_SWEAT_JEAN_SKIRT': {
            const skirtHeight = 0.26;
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Base body shape */}
                    <mesh>
                        <SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} />
                        <meshToonMaterial color={skinColor} />
                    </mesh>
                    {/* Burgundy sweatshirt */}
                    <mesh position={[0, 0, 0]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.05, torsoHeight * 0.98, torsoDepth + 0.06]} />
                        <meshToonMaterial color="#7a1f2b" />
                    </mesh>
                    {/* Shoulder covers */}
                    <mesh position={[armX - 0.06, torsoHeight * 0.38, 0.02]}>
                        <SoftBoxGeometry args={[0.12, 0.12, torsoDepth + 0.02]} />
                        <meshToonMaterial color="#7a1f2b" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
                    </mesh>
                    <mesh position={[-(armX - 0.06), torsoHeight * 0.38, 0.02]}>
                        <SoftBoxGeometry args={[0.12, 0.12, torsoDepth + 0.02]} />
                        <meshToonMaterial color="#7a1f2b" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
                    </mesh>
                    {/* Back yoke to fill top view */}
                    <mesh position={[0, torsoHeight * 0.38, -(torsoDepth / 2) - 0.02]}>
                        <SoftBoxGeometry args={[shoulderWidth + 0.02, 0.16, 0.04]} />
                        <meshToonMaterial color="#7a1f2b" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
                    </mesh>
                    {/* White trim on neckline */}
                    <mesh position={[0, torsoHeight * 0.18, torsoDepth / 2 + 0.01]}>
                        <torusGeometry args={[0.11, 0.012, 8, 24, Math.PI]} />
                        <meshStandardMaterial color="#ffffff" roughness={0.6} />
                    </mesh>
                    {/* White star emblem */}
                    <Text
                        position={[0, 0.04, torsoDepth / 2 + 0.07]}
                        fontSize={0.085}
                        color="#ffffff"
                        anchorX="center"
                        anchorY="middle"
                        renderOrder={2}
                    >
                        ★
                    </Text>
                    {/* Denim ankle-length skirt */}
                    <mesh position={[0, -torsoHeight / 2 - skirtHeight / 2 + 0.04, 0]}>
                        <cylinderGeometry args={[shoulderWidth * 0.5, shoulderWidth * 0.68, skirtHeight, 32]} />
                        <meshToonMaterial color="#2f4f7b" />
                    </mesh>
                </group>
            );
        }
        case 'BLACK_CHIC':
             return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#2d3436" /></mesh>
                </group>
             );
        case 'BLACK_SUIT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#2d3436" /></mesh>
                    <mesh position={[0, 0.1, 0.11]}><SoftBoxGeometry args={[0.05, 0.2, 0.01]} /><meshBasicMaterial color="white" /></mesh>
                </group>
            );
        case 'WHITE_SHIRT_JEANS':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="white" /></mesh>
                    <mesh position={[0, -0.25, 0]}><SoftBoxGeometry args={[shoulderWidth + 0.02, 0.1, torsoDepth + 0.02]} /><meshToonMaterial color="#3498db" /></mesh>
                </group>
            );
        case 'NAVY_HOODIE':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#1a237e" /></mesh>
                    <mesh position={[0, 0.2, -0.1]} rotation={[0.5,0,0]}><torusGeometry args={[0.15, 0.05, 8, 16]} /><meshToonMaterial color="#1a237e" /></mesh>
                </group>
            );
        case 'GREY_HOODIE':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><SoftBoxGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#bdc3c7" /></mesh>
                    <mesh position={[0, 0.2, -0.1]} rotation={[0.5,0,0]}><torusGeometry args={[0.15, 0.05, 8, 16]} /><meshToonMaterial color="#bdc3c7" /></mesh>
                </group>
            );
        case 'YELLOW_RAINCOAT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Long raincoat to knee */}
                    <mesh position={[0, -0.14, 0]}>
                        <SoftBoxGeometry args={[0.42, 0.7, 0.28]} />
                        <meshToonMaterial color="#f1c40f" />
                    </mesh>
                    {/* Front placket */}
                    <mesh position={[0, -0.14, 0.15]}>
                        <SoftBoxGeometry args={[0.1, 0.7, 0.02]} />
                        <meshToonMaterial color="#f6c453" />
                    </mesh>
                    {/* Snap buttons */}
                    {[-0.32, -0.12, 0.08, 0.28].map((y, i) => (
                        <mesh key={`rain-btn-${i}`} position={[0, y, 0.165]}>
                            <cylinderGeometry args={[0.018, 0.018, 0.015, 12]} />
                            <meshStandardMaterial color="#dfe6e9" />
                        </mesh>
                    ))}
                    <mesh position={[0, 0.28, -0.05]} rotation={[0.8,0,0]}>
                        <torusGeometry args={[0.16, 0.045, 8, 16]} />
                        <meshToonMaterial color="#f1c40f" />
                    </mesh>
                </group>
            );
        default:
             return (
                <group position={[0, bodyCenterY - 0.05, 0]}>
                    <mesh position={[0, 0.15, 0]}><SoftBoxGeometry args={[0.3, 0.3, 0.2]} /><meshToonMaterial color="#FFB7B2" /></mesh>
                    <mesh position={[0, -0.2, 0]}><coneGeometry args={[0.28, 0.6, 32]} /><meshToonMaterial color="#FFB7B2" /></mesh>
                </group>
            );
    }
  };

  const isShorts = avatar.outfit === 'YELLOW_SHORTS' || avatar.outfit === 'BLACK_BOXERS' || avatar.outfit === 'PINK_BIKINI' || avatar.outfit === 'SKY_BIKINI_SKIRT' || avatar.outfit === 'PURPLE_BIKINI_GRADIENT_SKIRT';
  const torsoW = 0.36;
  const torsoH = 0.5;
  const torsoD = 0.22;
  const legW = 0.12;
  const legH = 0.34;
  const legD = 0.12;
  const armW = 0.08;
  const armH = 0.28;
  const armD = 0.08;
  const taperH = 0.09;
  const shoulderW = armW * 1.25;
  const shoulderD = armD;
  const shoulderInset = (shoulderW - armW) / 2;
  const handW = 0.09;
  const handH = 0.08;
  const handD = 0.09;
  const footW = 0.14;
  const footH = 0.08;
  const footD = 0.18;
  const bootH = 0.14;
  const bareFootH = 0.06;
  const bodyCenterY = legH + torsoH / 2;
  const hipY = bodyCenterY - torsoH / 2;
  const shoulderY = bodyCenterY + torsoH / 2;
  const headY = bodyCenterY + torsoH / 2 + 0.24;
  const legX = 0.1;
  const armX = torsoW / 2 + shoulderW / 2 - 0.018;
  const footY = -legH + footH / 2;
  const bootY = -legH + bootH / 2;
  const bareFootY = -legH + bareFootH / 2;
  const sandalY = -legH + footH / 4;
  const shoeCoverH = avatar.shoes === 'BLACK_BOOTS' ? bootH
      : avatar.shoes === 'BAREFOOT' ? bareFootH
      : avatar.shoes === 'BLACK_SANDALS' ? footH / 2 : footH;
  // End the leg inside the shoe collar; shared sole faces flicker when seated.
  const visibleLegH = legH - shoeCoverH + 0.012;

  // Helper to get arm color
  const getArmColor = () => {
      switch(avatar.outfit) {
        case 'WHITE_SPA_ROBE': return '#fffaf1';
        case 'WHITE_TOWEL_WRAP': return skinColor;
        case 'JEANS_BLOUSE': case 'WHITE_SHIRT_JEANS': return 'white';
        case 'YELLOW_SHORTS': case 'YELLOW_RAINCOAT': return '#f1c40f';
        case 'GREEN_ONEPIECE': return skinColor;
        case 'BURGUNDY_SWEAT_JEAN_SKIRT': return '#7a1f2b';
        case 'BLACK_CHIC': case 'BLACK_SUIT': case 'BLACK_RASHGUARD': return '#2d3436';
        case 'NAVY_HOODIE': return '#1a237e';
        case 'GREY_HOODIE': return '#bdc3c7';
        default: return skinColor;
      }
  };
  const isBob = avatar.hairstyle === 'SHORT';
  const isLongHair = avatar.hairstyle === 'LONG';
  const isPonytail = avatar.hairstyle === 'PONYTAIL' || avatar.hairstyle === 'PONYTAIL_PINK';
  const isPonytailPink = avatar.hairstyle === 'PONYTAIL_PINK';
  const isTopBun = avatar.hairstyle === 'BUN_GREEN';
  const isHippie = avatar.hairstyle === 'HIPPIE';
  const hairColor = isBob ? '#2d3436' : "#5e412f";
  const showRainHood = avatar.outfit === 'YELLOW_RAINCOAT';
  const isBurgundySweat = avatar.outfit === 'BURGUNDY_SWEAT_JEAN_SKIRT';
  const armSleeveExtra = isBurgundySweat ? 0.06 : 0;
  const armHUsed = armH + armSleeveExtra;
  const handHUsed = isBurgundySweat ? handH * 0.7 : handH;

  const necklaceHalfWidth = avatar.outfit === 'WHITE_SPA_ROBE' || avatar.outfit === 'WHITE_TOWEL_WRAP' ? 0.235 : avatar.outfit === 'YELLOW_RAINCOAT' ? 0.24 : (isBurgundySweat ? 0.23 : 0.212);
  const necklaceHalfDepth = avatar.outfit === 'WHITE_SPA_ROBE' ? 0.19 : avatar.outfit === 'WHITE_TOWEL_WRAP' ? 0.165 : avatar.outfit === 'YELLOW_RAINCOAT' ? 0.18 : (isBurgundySweat ? 0.175 : (avatar.outfit === 'GREEN_ONEPIECE' ? 0.165 : 0.148));

  const initialGroundY = getGroundY ? getGroundY(avatar.position[0], avatar.position[2]) : 0;

  return (
    <group ref={groupRef} position={[avatar.position[0], (avatar.position[1] ?? 0) + initialGroundY, avatar.position[2]]}>
      {avatar.pose === 'RIDE' && <group position={[0, -0.22, 0]}><Bicycle movingRef={bikeMoving} /></group>}
      <group position={[0, 0, 0]}>
        <group position={[0, hipY, 0]}>
           <group ref={leftLeg} position={[-legX, 0, 0]}>
              <mesh position={[0, -visibleLegH / 2, 0]}>
                 <SoftBoxGeometry args={[legW, visibleLegH, legD]} />
                 <meshToonMaterial color={isShorts ? skinColor : getLegColor()} />
              </mesh>
              {avatar.shoes === 'RED_CANVAS' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#e74c3c" /></mesh>}
              {avatar.shoes === 'GREEN_SNEAKERS' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#2ecc71" /></mesh>}
              {avatar.shoes === 'BLACK_BOOTS' && <mesh position={[0, bootY, 0.025]}><SoftBoxGeometry args={[footW, bootH, footD]} /><meshToonMaterial color="#2d3436" /></mesh>}
              {avatar.shoes === 'BLACK_SANDALS' && <mesh position={[0, sandalY, 0.025]}><SoftBoxGeometry args={[footW, footH * 0.5, footD]} /><meshStandardMaterial color="#2d3436" /></mesh>}
              {avatar.shoes === 'GREY_SNEAKERS' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#95a5a6" /></mesh>}
              {avatar.shoes === 'BLACK_SNEAKERS_M' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#2d3436" /></mesh>}
              {avatar.shoes === 'BAREFOOT' && (
                  <mesh position={[0, bareFootY, 0.02]}>
                      <SoftBoxGeometry args={[footW * 0.9, bareFootH, footD * 0.9]} />
                      <meshToonMaterial color={skinColor} />
                  </mesh>
              )}
           </group>
           <group ref={rightLeg} position={[legX, 0, 0]}>
               <mesh position={[0, -visibleLegH / 2, 0]}>
                 <SoftBoxGeometry args={[legW, visibleLegH, legD]} />
                 <meshToonMaterial color={isShorts ? skinColor : getLegColor()} />
              </mesh>
              {avatar.shoes === 'RED_CANVAS' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#e74c3c" /></mesh>}
              {avatar.shoes === 'GREEN_SNEAKERS' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#2ecc71" /></mesh>}
              {avatar.shoes === 'BLACK_BOOTS' && <mesh position={[0, bootY, 0.025]}><SoftBoxGeometry args={[footW, bootH, footD]} /><meshToonMaterial color="#2d3436" /></mesh>}
              {avatar.shoes === 'BLACK_SANDALS' && <mesh position={[0, sandalY, 0.025]}><SoftBoxGeometry args={[footW, footH * 0.5, footD]} /><meshStandardMaterial color="#2d3436" /></mesh>}
              {avatar.shoes === 'GREY_SNEAKERS' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#95a5a6" /></mesh>}
              {avatar.shoes === 'BLACK_SNEAKERS_M' && <mesh position={[0, footY, 0.025]}><SoftBoxGeometry args={[footW, footH, footD]} /><meshToonMaterial color="#2d3436" /></mesh>}
              {avatar.shoes === 'BAREFOOT' && (
                  <mesh position={[0, bareFootY, 0.02]}>
                      <SoftBoxGeometry args={[footW * 0.9, bareFootH, footD * 0.9]} />
                      <meshToonMaterial color={skinColor} />
                  </mesh>
              )}
           </group>
        </group>
        {getBody()}
        <mesh position={[0, shoulderY + 0.035, 0]}>
           <capsuleGeometry args={[0.065, 0.065, 6, 16]} />
           <meshToonMaterial color={skinColor} />
        </mesh>
        
        {avatar.accessories.includes('FLOWER_LEI') && <group position={[0, shoulderY, 0]}><FlowerLei halfWidth={necklaceHalfWidth + 0.018} halfDepth={necklaceHalfDepth + 0.018} /></group>}
        {avatar.accessories.includes('SHELL_NECKLACE') && <group position={[0, shoulderY, 0]}><ShellNecklace halfWidth={necklaceHalfWidth} halfDepth={necklaceHalfDepth} /></group>}
        {/* Arms - Blocky and connected */}
        <group position={[0, shoulderY, 0]}> 
           {/* Left Arm Pivot */}
           <group ref={leftArm} position={[-armX, 0, 0]} rotation={[0, 0, 0]}>
              <mesh position={[shoulderInset, -0.025, 0]} scale={[1, 0.95, 0.9]}><sphereGeometry args={[0.052, 16, 12]} /><meshToonMaterial color={getArmColor()} /></mesh>
              <mesh position={[shoulderInset, -taperH / 2, 0]}>
                  <SoftBoxGeometry args={[shoulderW, taperH, shoulderD]} />
                  <meshToonMaterial color={getArmColor()} />
              </mesh>
              <mesh position={[0, -(taperH + armHUsed / 2), 0]}>
                  <SoftBoxGeometry args={[armW, armHUsed, armD]} />
                  <meshToonMaterial color={getArmColor()} />
              </mesh>
              {avatar.outfit === 'BURGUNDY_SWEAT_JEAN_SKIRT' && (
                  <mesh position={[0, -(taperH + armHUsed) + 0.02, 0]}>
                      <SoftBoxGeometry args={[armW + 0.02, 0.05, armD + 0.02]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.6} />
                  </mesh>
              )}
              <mesh position={[0, -(taperH + armHUsed + handHUsed / 2) + 0.012, 0]}>
                  <SoftBoxGeometry args={[handW, handHUsed, handD]} />
                  <meshToonMaterial color={skinColor} />
              </mesh>
              {avatar.accessories.includes('KEYBOARD') && (
                  <group position={[0, -(taperH + armH + handH / 2) + 0.02, 0.15]} rotation={[0, 0, -0.2]}>
                      <SoftBoxGeometry args={[0.2, 0.4, 0.05]} />
                      <meshStandardMaterial color="#2d3436" />
                      <mesh position={[0, 0, 0.03]}>
                          <planeGeometry args={[0.18, 0.38]} />
                          <meshBasicMaterial color="#636e72" />
                      </mesh>
                  </group>
              )}
           </group>

           {/* Right Arm Pivot */}
           <group ref={rightArm} position={[armX, 0, 0]} rotation={[0, 0, 0]}>
              <mesh position={[-shoulderInset, -0.025, 0]} scale={[1, 0.95, 0.9]}><sphereGeometry args={[0.052, 16, 12]} /><meshToonMaterial color={getArmColor()} /></mesh>
              <mesh position={[-shoulderInset, -taperH / 2, 0]}>
                  <SoftBoxGeometry args={[shoulderW, taperH, shoulderD]} />
                  <meshToonMaterial color={getArmColor()} />
              </mesh>
              <mesh position={[0, -(taperH + armHUsed / 2), 0]}>
                  <SoftBoxGeometry args={[armW, armHUsed, armD]} />
                  <meshToonMaterial color={getArmColor()} />
              </mesh>
              {avatar.outfit === 'BURGUNDY_SWEAT_JEAN_SKIRT' && (
                  <mesh position={[0, -(taperH + armHUsed) + 0.02, 0]}>
                      <SoftBoxGeometry args={[armW + 0.02, 0.05, armD + 0.02]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.6} />
                  </mesh>
              )}
              <mesh position={[0, -(taperH + armHUsed + handHUsed / 2) + 0.012, 0]}>
                  <SoftBoxGeometry args={[handW, handHUsed, handD]} />
                  <meshToonMaterial color={skinColor} />
              </mesh>
              {avatar.pose === 'COOK' && cookingRecipe === 'drip' && <mesh position={[0, -(taperH + armHUsed), 0.08]}><cylinderGeometry args={[0.05, 0.07, 0.1, 12]} /><meshStandardMaterial color="#a9b4b0" /></mesh>}
              {avatar.pose === 'COOK' && cookingRecipe === 'riceball' && <mesh position={[0, -(taperH + armHUsed), 0.06]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#fff5da" /></mesh>}
              {avatar.pose === 'COOK' && cookingRecipe !== 'drip' && cookingRecipe !== 'riceball' && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.04]}>
                  <mesh rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.009, 0.009, 0.24, 8]} /><meshStandardMaterial color="#9e7951" /></mesh>
                  <mesh position={[0, -0.11, -0.05]} scale={[0.6, 1, 0.3]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color="#9e7951" /></mesh>
              </group>}
              {avatar.accessories.includes('WATCH') && (
                  <mesh position={[0, -(taperH + armH / 2), 0.06]}>
                      <SoftBoxGeometry args={[armW + 0.02, 0.04, armD + 0.02]} />
                      <meshStandardMaterial color="#2d3436" />
                      <mesh position={[0, 0, 0.04]}>
                          <SoftBoxGeometry args={[0.04, 0.04, 0.02]} />
                          <meshBasicMaterial color="#00ff00" />
                      </mesh>
                  </mesh>
              )}
           </group>
        </group>

        <group position={[0, headY, 0]} rotation={[0, 0, 0]}>
            {/* Hood part of raincoat - visible behind head */}
            {avatar.outfit === 'YELLOW_RAINCOAT' && (
                <group position={[0, -0.1, -0.15]} rotation={[0.2, 0, 0]}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]}><sphereGeometry args={[0.25, 16, 16, 0, Math.PI * 2, 0, 1.5]} /><meshToonMaterial color="#f1c40f" side={THREE.DoubleSide} /></mesh>
                </group>
            )}
            <mesh>
               <sphereGeometry args={[0.22, 32, 32]} />
               <meshToonMaterial color={skinColor} />
            </mesh>
             <mesh position={[0.22, 0, 0.05]} rotation={[0, 0.2, 0]}>
               <sphereGeometry args={[0.05]} />
               <meshToonMaterial color={skinColor} />
            </mesh>
            <mesh position={[-0.22, 0, 0.05]} rotation={[0, -0.2, 0]}>
               <sphereGeometry args={[0.05]} />
               <meshToonMaterial color={skinColor} />
            </mesh>
            <group position={[0, 0, 0.20]}> 
               {/* Eyes with Blinking */}
               <mesh position={[-0.08, 0.02, 0]} scale={[1, isBlinking ? 0.1 : 1, 1]}>
                  <sphereGeometry args={[0.025]} />
                  <meshBasicMaterial color="#111" />
               </mesh>
               <mesh position={[0.08, 0.02, 0]} scale={[1, isBlinking ? 0.1 : 1, 1]}>
                  <sphereGeometry args={[0.025]} />
                  <meshBasicMaterial color="#111" />
               </mesh>
               {avatar.blush !== 'NONE' && (
                 <>
                   <mesh position={[0.12, -0.02, -0.015]} rotation={[0, -0.2, 0]}>
                      <circleGeometry args={[0.04]} />
                      <meshBasicMaterial
                        map={blushTexture}
                        color={avatar.blush === 'HOT_PINK' ? '#ff69b4' : (avatar.blush === 'ORANGE' ? '#ffa502' : '#ffb7b2')}
                        transparent
                        opacity={1}
                        depthWrite={false}
                      />
                   </mesh>
                   <mesh position={[-0.12, -0.02, -0.015]} rotation={[0, 0.2, 0]}>
                      <circleGeometry args={[0.04]} />
                      <meshBasicMaterial
                        map={blushTexture}
                        color={avatar.blush === 'HOT_PINK' ? '#ff69b4' : (avatar.blush === 'ORANGE' ? '#ffa502' : '#ffb7b2')}
                        transparent
                        opacity={1}
                        depthWrite={false}
                      />
                   </mesh>
                 </>
               )}
               {avatar.accessories.includes('GLASSES') && (
                   <group position={[0, 0.03, 0.05]}>
                       <mesh position={[-0.08, 0, 0]}>
                           <ringGeometry args={[0.045, 0.06, 32]} />
                           <meshBasicMaterial color="black" side={THREE.DoubleSide} />
                       </mesh>
                       <mesh position={[0.08, 0, 0]}>
                           <ringGeometry args={[0.045, 0.06, 32]} />
                           <meshBasicMaterial color="black" side={THREE.DoubleSide} />
                       </mesh>
                       <mesh position={[0, 0, 0]}>
                           <SoftBoxGeometry args={[0.06, 0.005, 0.01]} />
                           <meshBasicMaterial color="black" />
                       </mesh>
                   </group>
               )}
            </group>
            {!showRainHood && (
                <group>
                    <mesh position={[0, 0.05, -0.05]}>
                        <sphereGeometry args={[0.235]} />
                        <meshToonMaterial color={hairColor} />
                    </mesh>
                    <group>
                        <mesh position={[-0.03, 0.08, 0.18]} rotation={[0.1, 0, 0.08]}>
                            <cylinderGeometry args={[0.012, 0.016, 0.16, 8]} />
                            <meshToonMaterial color={hairColor} />
                        </mesh>
                        <mesh position={[0.03, 0.08, 0.18]} rotation={[0.1, 0, -0.08]}>
                            <cylinderGeometry args={[0.012, 0.016, 0.16, 8]} />
                            <meshToonMaterial color={hairColor} />
                        </mesh>
                    </group>
                    {isPonytail && (
                        <group>
                            <mesh position={[0, 0.1, -0.28]} rotation={[0.4, 0, 0]}>
                                <capsuleGeometry args={[0.08, 0.36, 8, 16]} />
                                <meshToonMaterial color={hairColor} />
                            </mesh>
                            {isPonytailPink && (
                                <mesh position={[0, 0.14, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
                                    <torusGeometry args={[0.06, 0.02, 10, 20]} />
                                    <meshStandardMaterial color="#ff7eb9" emissive="#ff9fd4" emissiveIntensity={0.4} />
                                </mesh>
                            )}
                        </group>
                    )}
                    {isTopBun && (
                        <group>
                            <mesh position={[0, 0.29, -0.08]}>
                                <sphereGeometry args={[0.16, 18, 18]} />
                                <meshToonMaterial color={hairColor} />
                            </mesh>
                            <mesh position={[0, 0.23, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
                                <torusGeometry args={[0.075, 0.008, 12, 24]} />
                                <meshStandardMaterial color="#2ecc71" roughness={0.6} metalness={0} />
                            </mesh>
                        </group>
                    )}
                    {isHippie && (
                        <group>
                            {/* Back volume */}
                            <mesh position={[0, -0.18, -0.1]}>
                                <capsuleGeometry args={[0.24, 0.6, 8, 16]} />
                                <meshToonMaterial color={hairColor} />
                            </mesh>
                            {/* Curly strands */}
                            {[-0.18, 0.18].map((x, idx) => (
                                <group key={`curl-${idx}`} position={[x, 0.05, 0.12]} rotation={[0, idx === 0 ? -0.25 : 0.25, 0]}>
                                    {[0, 1, 2, 3, 4].map(i => (
                                        <mesh key={`curl-${idx}-${i}`} position={[Math.sin(i * 0.6) * 0.02, -0.08 * i, 0]}>
                                            <torusGeometry args={[0.035, 0.012, 8, 16]} />
                                            <meshToonMaterial color={hairColor} />
                                        </mesh>
                                    ))}
                                </group>
                            ))}
                            <group position={[0, 0.03, 0.13]}>
                                {[0, 1, 2].map(i => (
                                    <mesh key={`curl-front-${i}`} position={[0, -0.07 * i, 0]}>
                                        <torusGeometry args={[0.03, 0.01, 8, 16]} />
                                        <meshToonMaterial color={hairColor} />
                                    </mesh>
                                ))}
                            </group>
                        </group>
                    )}
                    {isLongHair && (
                        <mesh position={[0, -0.2, -0.1]}>
                            <SoftBoxGeometry args={[0.46, 0.5, 0.15]} />
                            <meshToonMaterial color={hairColor} />
                        </mesh>
                    )}
                    {isBob && (
                        <mesh position={[0, -0.05, -0.1]}>
                            <SoftBoxGeometry args={[0.49, 0.3, 0.2]} />
                            <meshToonMaterial color={hairColor} />
                        </mesh>
                    )}
                </group>
            )}
            <group position={[0, 0.05, 0]}>
              {!showRainHood && avatar.accessories.includes('RIBBON') && <mesh position={[0, 0.23, 0.1]} rotation={[0,0, -0.2]}><SoftBoxGeometry args={[0.3, 0.15, 0.05]} /><meshToonMaterial color="#ff7675" /></mesh>}
              {showRainHood && (
                 <group position={[0, 0.1, 0.05]}>
                   {/* Hood shell (front + back) */}
                   <mesh>
                     <sphereGeometry args={[0.27, 32, 32, 0, Math.PI * 2, 0, 1.7]} />
                     <meshToonMaterial color="#f1c40f" />
                   </mesh>
                   <mesh position={[0, -0.03, -0.12]} rotation={[0.15, 0, 0]}>
                     <sphereGeometry args={[0.24, 24, 18, 0, Math.PI * 2, 0.3, 1.8]} />
                     <meshToonMaterial color="#f1c40f" />
                   </mesh>
                   <mesh position={[0, 0, 0.2]} rotation={[0.2, 0, 0]}><SoftBoxGeometry args={[0.32, 0.03, 0.22]} /><meshToonMaterial color="#f1c40f" /></mesh>
                 </group>
              )}
              {!showRainHood && avatar.accessories.includes('HAT') && (
                 <group position={[0, 0.005, -0.025]}>
                   <mesh><sphereGeometry args={[0.235, 32, 32, 0, Math.PI*2, 0, 1.5]} /><meshToonMaterial color="#74b9ff" /></mesh>
                   <mesh position={[0, -0.02, 0.18]} rotation={[0.2, 0, 0]}><SoftBoxGeometry args={[0.28, 0.02, 0.18]} /><meshToonMaterial color="#74b9ff" /></mesh>
                 </group>
              )}
              {(avatar.accessories.includes('HEADSET') || avatar.accessories.includes('HEADSET_WHITE')) && (
                 <group position={[0, -0.05, 0.05]}>
                    {[-1, 1].map(side => <group key={side} position={[side * 0.26, -0.015, 0]}>
                        <mesh><SoftBoxGeometry args={[0.07, 0.18, 0.14]} /><meshStandardMaterial color="white" /></mesh>
                        <mesh position={[-side * 0.025, 0, 0]}><SoftBoxGeometry args={[0.025, 0.14, 0.11]} /><meshStandardMaterial color="#d5d9dc" /></mesh>
                    </group>)}
                    <mesh position={[0, 0.025, -0.025]} scale={[1, 0.92, 1]}><torusGeometry args={[0.26, 0.022, 10, 32, Math.PI]} /><meshStandardMaterial color="white" /></mesh>
                 </group>
              )}
              {avatar.accessories.includes('FLOWER_PIN') && (
                  <group position={[0.17, 0.1, 0.08]} rotation={[0, 0.3, 0]}>
                      {[0, 1, 2, 3, 4].map((i) => (
                          <mesh key={`flower-petal-${i}`} position={[Math.cos(i * 1.25) * 0.055, Math.sin(i * 1.25) * 0.035, 0]}>
                              <sphereGeometry args={[0.028, 12, 12]} />
                              <meshStandardMaterial color="#ff7aa2" roughness={0.6} />
                          </mesh>
                      ))}
                      <mesh position={[0, 0, 0.01]}>
                          <sphereGeometry args={[0.02, 12, 12]} />
                          <meshStandardMaterial color="#ffd24a" roughness={0.4} />
                      </mesh>
                  </group>
              )}
               {avatar.accessories.includes('EARRINGS') && (
                 <group>
                    <mesh position={[0.225, -0.11, 0.08]}>
                        <sphereGeometry args={[0.02, 12, 12]} />
                        <meshStandardMaterial color="#fff1a6" metalness={0.7} roughness={0.25} />
                    </mesh>
                    <mesh position={[-0.225, -0.11, 0.08]}>
                        <sphereGeometry args={[0.02, 12, 12]} />
                        <meshStandardMaterial color="#fff1a6" metalness={0.7} roughness={0.25} />
                    </mesh>
                 </group>
              )}
              {avatar.accessories.includes('EARRINGS_HOOP') && (
                 <group>
                    <mesh position={[0.225, -0.11, 0.08]} rotation={[0.05, Math.PI / 2, 0]}>
                        <torusGeometry args={[0.03, 0.006, 10, 20]} />
                        <meshStandardMaterial color="#fff1a6" metalness={0.65} roughness={0.3} />
                    </mesh>
                    <mesh position={[-0.225, -0.11, 0.08]} rotation={[0.05, Math.PI / 2, 0]}>
                        <torusGeometry args={[0.03, 0.006, 10, 20]} />
                        <meshStandardMaterial color="#fff1a6" metalness={0.65} roughness={0.3} />
                    </mesh>
                 </group>
              )}
              {avatar.accessories.includes('FLORAL_CAP') && (
                  <group position={[0, -0.005, -0.04]}>
                      <mesh><sphereGeometry args={[0.24, 32, 32, 0, Math.PI*2, 0, 1.5]} /><meshStandardMaterial color="white" /></mesh>
                      {[...Array(10)].map((_, i) => (
                          <mesh key={i} position={[Math.sin(i * 2.4) * 0.18, Math.sqrt(0.24 ** 2 - 0.18 ** 2), Math.cos(i * 2.4) * 0.18]}>
                              <sphereGeometry args={[0.05]} />
                              <meshStandardMaterial color={['#ff9ff3', '#feca57', '#54a0ff'][i%3]} />
                          </mesh>
                      ))}
                  </group>
              )}
            </group>
        </group>
      </group>
    </group>
  );
};

const TentMesh = ({ tent }: { tent: TentState }) => {
    const texture = useMemo(() => createPatternTexture(tent.pattern), [tent.pattern]);
    return <LivingTent tent={tent} texture={texture} color={getPatternBaseColor(tent.pattern)} />;
};

const DraggableObject = ({ id, position, rotation, isSelected, onSelect, onMove, onInteract, isEditMode, greetingText, onCloseGreeting, children }: any) => {
    const [hovered, setHover] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
    const intersect = new THREE.Vector3();
    const dragCaptureRef = useRef<{ pointerId: number; target: any } | null>(null);
    const downRef = useRef<{ x: number; y: number } | null>(null);
    const movedRef = useRef(false);

    useCursor(hovered, isEditMode ? 'move' : 'pointer', 'auto');

    const handlePointerDown = (e: any) => {
        if (!isEditMode) {
            e.stopPropagation();
            if (onInteract) onInteract(id);
            return;
        }
        e.stopPropagation();
        if (onSelect) onSelect(id);
        downRef.current = { x: e.clientX ?? 0, y: e.clientY ?? 0 };
        movedRef.current = false;
        setIsDragging(true);
        // @ts-ignore
        e.target.setPointerCapture(e.pointerId);
        dragCaptureRef.current = { pointerId: e.pointerId, target: e.target };
    };

    const handlePointerUp = (e: any) => {
        if (!isEditMode) return;
        e.stopPropagation();
        setIsDragging(false);
        // @ts-ignore
        e.target.releasePointerCapture(e.pointerId);
        dragCaptureRef.current = null;
        if (onInteract && !movedRef.current) {
            onInteract(id);
        }
    };

    useEffect(() => {
        if (!isEditMode) {
            setIsDragging(false);
            dragCaptureRef.current = null;
            return;
        }
        const handleGlobalPointerUp = () => {
            if (!dragCaptureRef.current) return;
            const { pointerId, target } = dragCaptureRef.current;
            try {
                // @ts-ignore
                target?.releasePointerCapture(pointerId);
            } catch {}
            dragCaptureRef.current = null;
            setIsDragging(false);
        };
        window.addEventListener('pointerup', handleGlobalPointerUp);
        window.addEventListener('pointercancel', handleGlobalPointerUp);
        return () => {
            window.removeEventListener('pointerup', handleGlobalPointerUp);
            window.removeEventListener('pointercancel', handleGlobalPointerUp);
        };
    }, [isEditMode]);

    const handlePointerMove = (e: any) => {
        if (isEditMode && isDragging) {
            e.stopPropagation();
            if (downRef.current) {
                const dx = (e.clientX ?? 0) - downRef.current.x;
                const dy = (e.clientY ?? 0) - downRef.current.y;
                if (Math.hypot(dx, dy) > 6) movedRef.current = true;
            }
            e.ray.intersectPlane(plane, intersect);
            const x = Math.round(intersect.x * 2) / 2;
            const z = Math.round(intersect.z * 2) / 2;
            if (x * x + z * z < ISLAND_RADIUS * ISLAND_RADIUS) {
                onMove(id, [x, 0, z]);
            }
        }
    };

    return (
        <group
            position={position}
            rotation={rotation || [0,0,0]}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerMove={handlePointerMove}
            onPointerOver={() => setHover(true)}
            onPointerOut={() => setHover(false)}
        >
            {children}
            {greetingText && (
                <SpeechBubble
                    text={greetingText}
                    width={2.0}
                    fontSize={0.18}
                    maxLines={2}
                    onClose={onCloseGreeting}
                />
            )}
            {isEditMode && isSelected && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
                    <ringGeometry args={[0.6, 0.7, 32]} />
                    <meshBasicMaterial color="#f1c40f" opacity={0.8} transparent side={THREE.DoubleSide} />
                </mesh>
            )}
             <mesh>
                 <boxGeometry args={[1.4, 1.6, 1.4]} />
                 <meshBasicMaterial transparent opacity={0} depthWrite={false} />
             </mesh>
        </group>
    );
};

const Pet = ({ pet, position, isSelected, onSelect, onMove, isEditMode, onInteract, greetingText, onCloseGreeting }: any) => {
    return (
        <DraggableObject
            id={pet.id}
            position={position ?? pet.position}
            rotation={pet.rotation}
            isSelected={isSelected}
            onSelect={onSelect}
            onMove={onMove}
            isEditMode={isEditMode}
            onInteract={onInteract}
            greetingText={greetingText}
            onCloseGreeting={onCloseGreeting}
        >
            {pet.type === 'Maltese' && <Maltese />}
            {pet.type === 'Poodle' && <QuadrupedAnimal color="white" ears="POINTY" tail="SHORT" />}
            {pet.type === 'Bichon' && <QuadrupedAnimal color="white" ears="ROUND" tail="CURLY" />}
            {pet.type === 'Shiba' && <QuadrupedAnimal color="#e67e22" ears="POINTY" tail="CURLY" />}
            {pet.type === 'CheeseCat' && <CatModel base="#f1c40f" spot="#e67e22" spots={false} />}
            {pet.type === 'SpottedCat' && <CatModel base="#bdc3c7" spot="#7f8c8d" spots />}
            {pet.type === 'Koala' && <KoalaModel />}
            {pet.type === 'Quokka' && <QuokkaModel />}
            {pet.type === 'Turtle' && <TurtleModel />}
            {pet.type === 'WhiteBird' && <BirdModel />}
        </DraggableObject>
    );
};

const MoveMarker = ({ position }: { position: [number, number, number] }) => {
    const ringRef = useRef<THREE.Mesh>(null);
    useFrame(({ clock }) => {
        if (!ringRef.current) return;
        const t = clock.elapsedTime;
        const scale = 1 + Math.sin(t * 4) * 0.15;
        ringRef.current.scale.set(scale, scale, scale);
        const mat = ringRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.35 + Math.sin(t * 4) * 0.1;
    });

    return (
        <mesh ref={ringRef} position={[position[0], position[1] + 0.02, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.2, 0.35, 32]} />
            <meshBasicMaterial color="white" transparent opacity={0.4} />
        </mesh>
    );
};

const SpeechBubble = ({ text, width = 2.2, fontSize = 0.18, maxLines = 2, onClose, maxScale = 1.2 }: { text: string; width?: number; fontSize?: number; maxLines?: number; onClose?: () => void; maxScale?: number }) => {
    const charsPerLine = Math.max(8, Math.floor(width / (fontSize * 0.6)));
    const maxChars = charsPerLine * maxLines;
    const displayText = text.length > maxChars ? `${text.slice(0, Math.max(0, maxChars - 1))}…` : text;
    const lineCount = Math.min(maxLines, Math.ceil(displayText.length / charsPerLine));
    const height = 0.28 + lineCount * (fontSize * 1.4);
    const groupRef = useRef<THREE.Group>(null);
    const baseDistanceRef = useRef<number | null>(null);
    const tempVec = useMemo(() => new THREE.Vector3(), []);
    const { camera } = useThree();

    useFrame(() => {
        if (!groupRef.current) return;
        const dist = camera.position.distanceTo(groupRef.current.getWorldPosition(tempVec));
        if (!baseDistanceRef.current) baseDistanceRef.current = dist;
        const scale = Math.min(maxScale, baseDistanceRef.current / Math.max(0.001, dist));
        groupRef.current.scale.setScalar(scale);
    });

    const handleClose = (e: any) => {
        e.stopPropagation();
        if (onClose) onClose();
    };

    return (
        <Billboard position={[0, 1.2, 0]}>
            <group ref={groupRef} onPointerDown={handleClose}>
                <RoundedBox args={[width, height, 0.04]} radius={0.15} smoothness={6}>
                    <meshBasicMaterial color="white" transparent opacity={0.9} />
                </RoundedBox>
                <group position={[0, -height / 2 - 0.08, 0]}>
                    <mesh position={[0, 0.02, 0]}>
                        <sphereGeometry args={[0.055, 16, 16]} />
                        <meshBasicMaterial color="white" transparent opacity={0.9} />
                    </mesh>
                    <mesh position={[0, -0.08, 0]}>
                        <sphereGeometry args={[0.035, 16, 16]} />
                        <meshBasicMaterial color="white" transparent opacity={0.9} />
                    </mesh>
                </group>
                <Text
                    position={[0, 0, 0.03]}
                    fontSize={fontSize}
                    color="#333"
                    maxWidth={width - 0.2}
                    lineHeight={1.2}
                    overflowWrap="break-word"
                    textAlign="center"
                    anchorX="center"
                    anchorY="middle"
                >
                    {displayText}
                </Text>
            </group>
        </Billboard>
    );
};

const ActionMenuButton = ({ label, width, height, onSelect }: { label: string; width: number; height: number; onSelect: () => void }) => {
    const [hovered, setHovered] = useState(false);
    useCursor(hovered, 'pointer', 'auto');

    return (
        <group
            onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
            onPointerOut={() => setHovered(false)}
            onPointerDown={(e) => { e.stopPropagation(); }}
            onPointerUp={(e) => { e.stopPropagation(); onSelect(); }}
        >
            <RoundedBox args={[width, height, 0.02]} radius={0.08} smoothness={4}>
                <meshBasicMaterial color={hovered ? '#ffeaa7' : '#f3f4f6'} />
            </RoundedBox>
            <Text
                position={[0, 0, 0.03]}
                fontSize={0.16}
                color="#333"
                anchorX="center"
                anchorY="middle"
            >
                {label}
            </Text>
        </group>
    );
};

const ActionMenu = ({ position, options, yOffset = 0.8, maxScale = 1.2 }: { position: [number, number, number]; options: Array<{ label: string; onSelect: () => void }>; yOffset?: number; maxScale?: number }) => {
    const groupRef = useRef<THREE.Group>(null);
    const baseDistanceRef = useRef<number | null>(null);
    const tempVec = useMemo(() => new THREE.Vector3(), []);
    const { camera } = useThree();
    const rowHeight = 0.3;
    const padding = 0.12;
    const width = 1.8;
    const height = options.length * rowHeight + padding * 2;

    useFrame(() => {
        if (!groupRef.current) return;
        const dist = camera.position.distanceTo(groupRef.current.getWorldPosition(tempVec));
        if (!baseDistanceRef.current) baseDistanceRef.current = dist;
        const scale = Math.min(maxScale, baseDistanceRef.current / Math.max(0.001, dist));
        groupRef.current.scale.setScalar(scale);
    });

    return (
        <Billboard position={[position[0], position[1] + yOffset, position[2]]}>
            <group
                ref={groupRef}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
            >
                <RoundedBox args={[width, height, 0.04]} radius={0.12} smoothness={6}>
                    <meshBasicMaterial color="white" transparent opacity={0.95} />
                </RoundedBox>
                {options.map((option, index) => {
                    const y = height / 2 - padding - rowHeight / 2 - index * rowHeight;
                    return (
                        <group key={option.label} position={[0, y, 0.03]}>
                            <ActionMenuButton
                                label={option.label}
                                width={width - 0.2}
                                height={rowHeight - 0.06}
                                onSelect={option.onSelect}
                            />
                        </group>
                    );
                })}
            </group>
        </Billboard>
    );
};

const GameCanvas = ({ 
    gameState, 
    setGameState, 
    onRemoveItem, 
    onMoveItem, 
    onMovePet, 
    onMovePartner,
    onMoveTent,
    onRotateItem, 
    selectedItemId, 
    setSelectedItemId,
    isEditMode,
    boatReady = false,
    onActivityInteract = () => {},
    onTentMusic = () => {},
    onDockInteract = () => {}
}: any) => {
    
    // REMOVED showTentMenu logic (deleted state and UI)
    
    const playerRef = useRef<THREE.Group>(null);
    const controlsRef = useRef<any>(null);
    useEffect(() => {
        if (gameState.cameraMode !== 'TENT_INTERIOR' || gameState.avatar.pose !== 'LIE') return;
        const tent = gameState.tents.find((t: TentState) => t.id === gameState.restingTentId)
            ?? [...gameState.tents].sort((a: TentState, b: TentState) =>
                Math.hypot(a.position[0] - gameState.avatar.position[0], a.position[2] - gameState.avatar.position[2])
                - Math.hypot(b.position[0] - gameState.avatar.position[0], b.position[2] - gameState.avatar.position[2]))[0];
        if (!tent) return;
        const desired: [number, number, number] = [tent.position[0], 0.4, tent.position[2] + 0.72];
        if (gameState.restingTentId === tent.id && desired.every((n, i) => Math.abs(n - gameState.avatar.position[i]) < 0.001)) return;
        setGameState((prev: GameState) => ({ ...prev, restingTentId: tent.id, avatar: { ...prev.avatar, position: desired } }));
    }, [gameState.cameraMode, gameState.avatar.pose, gameState.avatar.position, gameState.tents, gameState.restingTentId, setGameState]);

    const waterTheme = gameState.waterTheme ?? WaterTheme.BLUE;
    const waterTextures = useMemo(() => createWaterTextures(waterTheme), [waterTheme]);
    const sandTextures = useMemo(() => createSandTextures(), []);
    const pinkSkyTexture = useMemo(() => createPinkSkyTexture(), []);
    const cloudSeeds = useMemo(() => [11, 23, 37, 59], []);

    const [bubble, setBubble] = useState<{ id: string; text: string; source: 'auto' | 'click' } | null>(null);
    const [actionMenu, setActionMenu] = useState<{
        id: string;
        type: 'sunbed' | 'picnic' | 'tent' | 'shelter';
        position: [number, number, number];
        rotation?: [number, number, number];
    } | null>(null);
    const bubbleTimeoutRef = useRef<number | null>(null);
    const bubbleRef = useRef<{ id: string; text: string; source: 'auto' | 'click' } | null>(null);
    const [moveTarget, setMoveTarget] = useState<[number, number, number] | null>(null);
    const lastUserInteractRef = useRef(0);
    const lastAutoCategoryRef = useRef<'pet' | 'partner' | null>(null);
    const autoCandidatesRef = useRef<{ pets: PetState[]; partners: AvatarState[] }>({ pets: [], partners: [] });
    const petHomePositionsRef = useRef<Record<string, [number, number, number]>>({});
    const [isMobile, setIsMobile] = useState(() => {
        if (typeof window === 'undefined') return false;
        return window.innerWidth < 768;
    });
    const groundTapRef = useRef<{ x: number; y: number; moved: boolean; pointerId: number } | null>(null);
    const actionMenuOffsets = useMemo(() => ({
        nordic_sauna: 1.6,
            japanese_onsen: 1.5,
            outdoor_kitchen: 0.9,
            vegetable_patch: 0.9,
            rain_shelter: 1.8,
            sunbed: 0.9,
        picnic: 0.6,
        tent: 1.8
    }), []);
    const tableSurfaceDefs = useMemo(() => ({
        camping_table: { width: 1.2, depth: 0.8, topY: 0.54, padding: 0.12 },
        picnic_table_small: { width: 2.0, depth: 1.2, topY: 0.56, padding: 0.2 }
    }), []);

    const handleBackgroundClick = (e: any) => {
        setSelectedItemId(null);
        setActionMenu(null);
    };

    const clearBubble = useCallback(() => {
        setBubble(null);
        if (bubbleTimeoutRef.current) {
            window.clearTimeout(bubbleTimeoutRef.current);
            bubbleTimeoutRef.current = null;
        }
    }, []);

    const showBubble = useCallback((id: string, text: string, duration = 4000, source: 'auto' | 'click' = 'auto') => {
        setBubble({ id, text, source });
        if (bubbleTimeoutRef.current) {
            window.clearTimeout(bubbleTimeoutRef.current);
        }
        bubbleTimeoutRef.current = window.setTimeout(() => {
            setBubble(prev => (prev?.id === id ? null : prev));
        }, duration);
    }, []);

    useEffect(() => {
        bubbleRef.current = bubble;
    }, [bubble]);

    useEffect(() => {
        autoCandidatesRef.current = {
            pets: gameState.pets,
            partners: gameState.partners
        };
    }, [gameState.pets, gameState.partners]);

    useEffect(() => {
        const nextHomes = { ...petHomePositionsRef.current };
        gameState.pets.forEach(pet => {
            if (!nextHomes[pet.id] || isEditMode) {
                nextHomes[pet.id] = [pet.position[0], pet.position[1], pet.position[2]];
            }
        });
        petHomePositionsRef.current = nextHomes;
    }, [gameState.pets, isEditMode]);

    useEffect(() => {
        return () => {
            if (bubbleTimeoutRef.current) {
                window.clearTimeout(bubbleTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (isEditMode && moveTarget) {
            setMoveTarget(null);
        }
        if (isEditMode && bubbleRef.current) {
            clearBubble();
        }
        if (isEditMode && actionMenu) {
            setActionMenu(null);
        }
    }, [isEditMode, moveTarget, clearBubble]);

    const handlePartnerInteract = useCallback((partnerId: string) => {
        lastUserInteractRef.current = Date.now();
        setActionMenu(null);
        const text = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
        showBubble(partnerId, text, 3000, 'click');
    }, [showBubble]);

    const handlePetInteract = useCallback(async (pet: PetState) => {
        lastUserInteractRef.current = Date.now();
        setActionMenu(null);
        showBubble(pet.id, "…", 4000, 'click');
        try {
            const text = await generatePetThought(pet, gameState.weather, gameState.time);
            showBubble(pet.id, text || GREETINGS[Math.floor(Math.random() * GREETINGS.length)], 4000, 'click');
        } catch {
            showBubble(pet.id, GREETINGS[Math.floor(Math.random() * GREETINGS.length)], 4000, 'click');
        }
    }, [gameState.weather, gameState.time, showBubble]);

    useEffect(() => {
        if (isEditMode) return;
        let timeoutId: number | null = null;

        const schedule = () => {
            timeoutId = window.setTimeout(() => {
                if (isEditMode) {
                    schedule();
                    return;
                }
                if (bubbleRef.current) {
                    schedule();
                    return;
                }
                if (Date.now() - lastUserInteractRef.current < 5000) {
                    schedule();
                    return;
                }

                const { pets, partners } = autoCandidatesRef.current;
                const categories: Array<'pet' | 'partner'> = [];
                if (pets.length > 0) categories.push('pet');
                if (partners.length > 0) categories.push('partner');
                if (categories.length === 0) {
                    schedule();
                    return;
                }

                let selectable = categories.filter(c => c !== lastAutoCategoryRef.current);
                if (selectable.length === 0) selectable = categories;
                const category = selectable[Math.floor(Math.random() * selectable.length)];
                lastAutoCategoryRef.current = category;

                const targetList = category === 'pet' ? pets : partners;
                const target = targetList[Math.floor(Math.random() * targetList.length)];
                const text = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
                showBubble(target.id, text, 3000, 'auto');

                schedule();
            }, 120000);
        };

        schedule();

        return () => {
            if (timeoutId) window.clearTimeout(timeoutId);
        };
    }, [isEditMode, showBubble]);

    // Pet auto movement handled by PetAutoMover (smooth + frequent)

    const handleGroundTap = (e: any) => {
        if (isEditMode || gameState.cookingJob) return;
        e.stopPropagation();
        const point = e.point as THREE.Vector3;
        const target = new THREE.Vector3(point.x, 0, point.z);
        if (target.length() > ISLAND_RADIUS - 1) target.setLength(ISLAND_RADIUS - 1);
        const x = Math.round(target.x * 2) / 2;
        const z = Math.round(target.z * 2) / 2;
        setSelectedItemId(null);
        setActionMenu(null);
        if ((gameState.avatar.pose !== 'IDLE' && gameState.avatar.pose !== 'RIDE') || gameState.cameraMode === 'TENT_INTERIOR') {
            setGameState((prev: GameState) => ({
                ...prev,
                cameraMode: 'ISLAND',
                avatar: { ...prev.avatar, pose: 'IDLE' }
            }));
        }
        setMoveTarget([x, 0, z]);
    };

    const handleGroundPointerDown = (e: any) => {
        if (isEditMode) return;
        if (e.intersections && e.intersections[0] && e.intersections[0].object !== e.eventObject) {
            return;
        }
        groundTapRef.current = {
            x: e.clientX ?? 0,
            y: e.clientY ?? 0,
            moved: false,
            pointerId: e.pointerId ?? -1
        };
    };

    const handleGroundPointerMove = (e: any) => {
        const data = groundTapRef.current;
        if (!data || (e.pointerId ?? -1) !== data.pointerId) return;
        const dx = (e.clientX ?? 0) - data.x;
        const dy = (e.clientY ?? 0) - data.y;
        const threshold = e.pointerType === 'touch' ? 12 : 6;
        if (Math.hypot(dx, dy) > threshold) {
            data.moved = true;
        }
    };

    const handleGroundPointerUp = (e: any) => {
        if (isEditMode) return;
        const data = groundTapRef.current;
        groundTapRef.current = null;
        if (!data || data.moved) return;
        if (e.intersections && e.intersections[0] && e.intersections[0].object !== e.eventObject) {
            return;
        }
        handleGroundTap(e);
    };

    const getFoodSnapY = useCallback((x: number, z: number) => {
        for (const item of gameState.placedItems) {
            const def = (tableSurfaceDefs as any)[item.itemId];
            if (!def) continue;
            const dx = x - item.position[0];
            const dz = z - item.position[2];
            const angle = -((item.rotation && item.rotation[1]) || 0);
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const lx = dx * cos - dz * sin;
            const lz = dx * sin + dz * cos;
            if (Math.abs(lx) <= def.width / 2 + def.padding && Math.abs(lz) <= def.depth / 2 + def.padding) {
                return def.topY + 0.02;
            }
        }
        return 0;
    }, [gameState.placedItems, tableSurfaceDefs]);

    const handleItemDrag = useCallback((id: string, position: [number, number, number]) => {
        const item = gameState.placedItems.find(i => i.id === id);
        if (!item) return;
        if (item.category === ItemCategory.FOOD || TABLETOP_ITEM_IDS.has(item.itemId)) {
            const y = getFoodSnapY(position[0], position[2]);
            onMoveItem(id, [position[0], y, position[2]]);
            return;
        }
        onMoveItem(id, [position[0], 0, position[2]]);
    }, [gameState.placedItems, getFoodSnapY, onMoveItem]);

    const toggleItemState = (id: string) => {
        setGameState((prev: GameState) => ({
            ...prev,
            placedItems: prev.placedItems.map(item => 
                item.id === id ? { ...item, itemState: { ...item.itemState, isOpen: !item.itemState?.isOpen } } : item
            )
        }));
    };

    const openActionMenu = useCallback((payload: { id: string; type: 'sunbed' | 'picnic' | 'tent' | 'shelter'; position: [number, number, number]; rotation?: [number, number, number] }) => {
        lastUserInteractRef.current = Date.now();
        setMoveTarget(null);
        setSelectedItemId(null);
        clearBubble();
        setActionMenu(payload);
    }, [clearBubble, setSelectedItemId]);

    const stopMovementActivity = useCallback(() => {
        setMoveTarget(null);
        // Snapshot the live transform before React updates the riding pose.
        const pos = playerRef.current?.position.clone();
        const angle = playerRef.current?.rotation.y ?? 0;
        setGameState((prev: GameState) => {
            if (!prev.activeBikeId && prev.avatar.pose !== 'RIDE' && prev.avatar.pose !== 'YOGA') return prev;
            const x = pos?.x ?? prev.avatar.position[0];
            const z = pos?.z ?? prev.avatar.position[2];
            const park = new THREE.Vector2(x + Math.cos(angle) * 0.85, z - Math.sin(angle) * 0.85);
            park.clampLength(0, ISLAND_RADIUS - 1);
            return {
                ...prev, activeBikeId: null,
                avatar: { ...prev.avatar, pose: 'IDLE', position: [x, 0, z], rotation: [0, angle, 0] },
                placedItems: prev.placedItems.map(item => item.id === prev.activeBikeId
                    ? { ...item, position: [park.x, 0, park.y], rotation: [0, angle, 0] } : item)
            };
        });
    }, [setGameState]);

    useEffect(() => {
        const handleStop = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && (gameState.avatar.pose === 'RIDE' || gameState.avatar.pose === 'YOGA')) {
                event.preventDefault();
                stopMovementActivity();
            }
        };
        window.addEventListener('keydown', handleStop);
        return () => window.removeEventListener('keydown', handleStop);
    }, [gameState.avatar.pose, stopMovementActivity]);

    const handleItemInteract = useCallback((item: GameItem) => {
        stopMovementActivity();
        if (ACTIVITY_ITEMS.includes(item.itemId)) {
            setMoveTarget(null); setActionMenu(null); onActivityInteract(item.id); return;
        }
        if (ISLAND_LIGHT_IDS.includes(item.itemId)) {
            setGameState((prev: GameState) => ({ ...prev, placedItems: prev.placedItems.map(current => current.id === item.id ? { ...current, itemState: { ...current.itemState, isLit: current.itemState?.isLit === false } } : current) }));
            return;
        }
        if (item.itemId === 'rain_shelter') {
            openActionMenu({ id: item.id, type: 'shelter', position: item.position, rotation: item.rotation });
            return;
        }
        if (item.itemId === 'sunbed') {
            openActionMenu({ id: item.id, type: 'sunbed', position: item.position, rotation: item.rotation });
            return;
        }
        if (item.itemId === 'picnic_mat' || item.itemId === 'orange_mat') {
            openActionMenu({ id: item.id, type: 'picnic', position: item.position, rotation: item.rotation });
            return;
        }
        if (item.itemId === 'mailbox') {
            toggleItemState(item.id);
        }
    }, [openActionMenu, toggleItemState, setGameState, onActivityInteract, stopMovementActivity]);

    const handleTentInteract = useCallback((tent: TentState) => {
        if (gameState.cookingJob) return;
        stopMovementActivity();
        openActionMenu({ id: tent.id, type: 'tent', position: tent.position });
    }, [openActionMenu, gameState.cookingJob, stopMovementActivity]);

    const applyActionPose = useCallback((pose: 'IDLE' | 'SIT' | 'LIE', position: [number, number, number], opts?: { openTent?: boolean; tentId?: string }) => {
        if (gameState.cookingJob) return;
        lastUserInteractRef.current = Date.now();
        setMoveTarget(null);
        setActionMenu(null);
        setSelectedItemId(null);
        setGameState((prev: GameState) => {
            const targetTent = opts?.tentId ? prev.tents.find(tent => tent.id === opts.tentId) : null;
            const nextTents = opts?.openTent && targetTent
                ? prev.tents.map(tent => tent.id === targetTent.id ? { ...tent, isDoorOpen: true } : tent)
                : prev.tents;
            const nextCameraMode = opts?.openTent ? 'TENT_INTERIOR' : 'ISLAND';
            // Lying rotates the head toward -Z, so the feet pivot belongs in
            // the front half of the tent, not beyond its rear wall.
            const interiorOffset = pose === 'LIE' ? 0.72 : 0.2;
            const targetPosition: [number, number, number] = opts?.openTent
                ? [targetTent?.position[0] ?? position[0], pose === 'LIE' ? 0.4 : 0, (targetTent?.position[2] ?? position[2]) + interiorOffset]
                : [position[0], 0, position[2]];
            return {
                ...prev,
                tents: nextTents,
                cameraMode: nextCameraMode,
                restingTentId: opts?.openTent ? targetTent?.id ?? null : null,
                avatar: {
                    ...prev.avatar,
                    position: targetPosition,
                    pose
                }
            };
        });
    }, [setGameState, setSelectedItemId, gameState.cookingJob]);

    const map = useMemo(()=>[
        { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
        { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
        { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
        { name: 'right', keys: ['ArrowRight', 'KeyD'] },
        { name: 'jump', keys: ['Space'] }, 
    ], [])

    const isNight = gameState.time === TimeOfDay.NIGHT;
    const isSunset = gameState.time === TimeOfDay.SUNSET;
    const isDawn = gameState.time === TimeOfDay.DAWN;
    const isSunrise = gameState.time === TimeOfDay.SUNRISE;
    const isPink = gameState.time === TimeOfDay.PINK;
    
    const getSkyColor = () => {
        if (isNight) return "#101f3a";
        if (isSunset) return gameState.weather === WeatherType.RAINY ? "#d35400" : "#ff7e5f";
        if (isPink) return "#df91b5";
        const skies = {
            [WeatherType.SUNNY]: isDawn ? "#829fc9" : isSunrise ? "#f0b99a" : "#56b5dd",
            [WeatherType.CLOUDY]: isDawn ? "#8294b0" : isSunrise ? "#c9aaa0" : "#91b3c9",
            [WeatherType.RAINY]: isDawn ? "#637b9a" : isSunrise ? "#9d949e" : "#63889f",
            [WeatherType.SNOWY]: isDawn ? "#9caecb" : isSunrise ? "#d6bdba" : "#aac9df"
        };
        return skies[gameState.weather];
    };

    // Keep the selected surface's pigment; lighting supplies the time-of-day tint.
    const getGroundColor = () => {
        switch (gameState.floor) {
            case FloorType.GRASS: return isSunset || isPink ? "#eccc68" : "#57a95d";
            case FloorType.SNOW: return "#e5edf2";
            case FloorType.SAND: return "#edcc91";
            case FloorType.DIRT: return "#b87650";
            default: return "#57a95d";
        }
    };

    const bgColor = getSkyColor();
    const groundColor = getGroundColor();
    const isSand = gameState.floor === FloorType.SAND;
    const waterStyle = useMemo(() => {
        if (waterTheme === WaterTheme.EMERALD) {
            return {
                color: '#45d1bf',
                roughness: 0.35,
                metalness: 0.06,
                bumpScale: 0.085,
                displacementScale: 0.03,
                opacity: 0.94
            };
        }
        return {
            color: '#3a9ed6',
            roughness: 0.35,
            metalness: 0.1,
            bumpScale: 0.1,
            displacementScale: 0.04,
            opacity: 0.96
        };
    }, [waterTheme]);
    const obstacleData = useMemo(() => {
        const radiusMap: Record<string, number> = {
            tree_pine: 1.1,
            tree_round: 1.0,
            tree_zelkova: 1.1,
            tree_birch: 1.0,
            tree_palm: 0.9,
            tree_lemon: 0.9,
            tree_baobab: 1.2,
            mini_tree: 0.6,
            ev_car: 1.5,
            nordic_sauna: 1.6,
            japanese_onsen: 1.5,
            outdoor_kitchen: 0.9,
            vegetable_patch: 0.9,
            rain_shelter: 1.8,
            sunbed: 0.9,
            picnic_mat: 1.0,
            orange_mat: 0.9,
            camping_chair: 0.7,
            camping_table: 0.9,
            picnic_table_small: 1.6,
            campfire: 0.6,
            lantern: 0.4,
            wood_lamp: 0.6,
            candle: 0.3,
            flashlight: 0.3,
            pond: 1.1,
            teddy_bear: 0.4,
            books: 0.4,
            radio: 0.4,
            game_console: 0.4,
            laptop: 0.4,
            suitcase: 0.55,
            first_aid: 0.4,
            tangerine: 0.25,
            camping_box: 0.7,
            snowman: 0.7,
            snow_pile: 0.7,
            duck_float: 0.9,
            duck_feet: 0.6,
            sandcastle: 0.35,
            surfboard: 0.9,
            mailbox: 0.35,
            coffee_cup: 0.3,
            marshmallow: 0.3,
            pot: 0.4,
            coffee_pot: 0.4
        };
        const items = gameState.placedItems
            .filter(item => item.category !== ItemCategory.FOOD && item.id !== gameState.activeBikeId)
            .map(item => ({
                position: item.position,
                radius: radiusMap[item.itemId] ?? 0.6
            }));
        const tents = gameState.tents.map(tent => ({
            position: tent.position,
            radius: getTentRadius(tent.size)
        }));
        return [
            ...items,
            ...tents
        ];
    }, [gameState.placedItems, gameState.tents, gameState.activeBikeId]);
    const islandSideColor = useMemo(() => {
        const base = new THREE.Color(groundColor);
        const factor = isNight ? 0.88 : 0.75;
        base.multiplyScalar(factor);
        return `#${base.getHexString()}`;
    }, [groundColor, isNight]);
    const islandGeometry = useMemo(() => {
        const geometry = new THREE.CircleGeometry(ISLAND_RADIUS, 96);
        geometry.rotateX(-Math.PI / 2);
        const pos = geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);
            const r = Math.sqrt(x * x + z * z);
            const t = Math.min(r / ISLAND_RADIUS, 1);
            const blend = THREE.MathUtils.smoothstep(t, ISLAND_CENTER_RADIUS, ISLAND_EDGE_RADIUS);
            const y = ISLAND_EDGE_Y_OFFSET * blend;
            pos.setY(i, y);
        }
        pos.needsUpdate = true;
        geometry.computeVertexNormals();
        return geometry;
    }, []);

    const getLighting = () => {
        let ambInt = 0.36;
        let dirInt = 1.35;
        let dirColor = "#fff5df";
        let skyFill = "#b4d9f2";
        let fillInt = 0.48;

        if (isNight) {
            ambInt = 0.25; dirInt = 0.38; dirColor = "#b7cef4";
            skyFill = "#7398c8"; fillInt = 0.32;
        } else if (isDawn) {
            ambInt = 0.34; dirInt = 0.85; dirColor = "#e0e8ff";
            skyFill = "#b0c7e7"; fillInt = 0.42;
        } else if (isSunrise) {
            ambInt = 0.36; dirInt = 1.05; dirColor = "#ffdab0";
            skyFill = "#b9d1e5"; fillInt = 0.38;
        } else if (isSunset) {
            // Preserve the established sunset look.
            ambInt = 0.5; dirInt = 1.0; dirColor = "#ff7675"; fillInt = 0;
        } else if (isPink) {
            ambInt = 0.36; dirInt = 0.95; dirColor = "#ffd6e5";
            skyFill = "#c8c9eb"; fillInt = 0.36;
        }

        if (gameState.weather === WeatherType.RAINY) {
            ambInt *= isSunset ? 0.7 : 0.95;
            dirInt *= isSunset ? 0.6 : 0.65;
        } else if (gameState.weather === WeatherType.CLOUDY) {
            dirInt *= 0.75;
        } else if (gameState.weather === WeatherType.SNOWY) {
            dirInt *= 0.8;
        }
        return { ambInt, dirInt, dirColor, skyFill, fillInt };
    };

    const { ambInt, dirInt, dirColor, skyFill, fillInt } = getLighting();
    const getOffsetPosition = useCallback((
        position: [number, number, number],
        rotation: [number, number, number] | undefined,
        offset: [number, number]
    ): [number, number, number] => {
        const angle = rotation?.[1] ?? 0;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const dx = offset[0] * cos - offset[1] * sin;
        const dz = offset[0] * sin + offset[1] * cos;
        return [position[0] + dx, position[1], position[2] + dz];
    }, []);
    const actionMenuConfig = useMemo(() => {
        if (!actionMenu) return null;
        if (actionMenu.type === 'shelter') {
            const shelter = gameState.placedItems.find((item: GameItem) => item.id === actionMenu.id);
            const lit = !!shelter?.itemState?.isLit;
            return { options: [
                { label: '비를 피해 쉬기', onSelect: () => applyActionPose('SIT', actionMenu.position) },
                { label: lit ? '오두막 불 끄기' : '오두막 불 켜기', onSelect: () => {
                    setGameState((prev: GameState) => ({ ...prev, placedItems: prev.placedItems.map(item => item.id === actionMenu.id ? { ...item, itemState: { ...item.itemState, isLit: !lit } } : item) }));
                    setActionMenu(null);
                } }
            ], yOffset: 2 } ;
        }
        if (actionMenu.type === 'sunbed') {
            return {
                options: [
                    { label: '눕기', onSelect: () => applyActionPose('LIE', actionMenu.position) }
                ],
                yOffset: actionMenuOffsets.sunbed
            };
        }
        if (actionMenu.type === 'picnic') {
            const liePosition = getOffsetPosition(actionMenu.position, actionMenu.rotation, [0, -0.4]);
            return {
                options: [
                    { label: '앉기', onSelect: () => applyActionPose('SIT', actionMenu.position) },
                    { label: '눕기', onSelect: () => applyActionPose('LIE', liePosition) }
                ],
                yOffset: actionMenuOffsets.picnic
            };
        }
        return {
            options: [
                { label: '앉아서 쉬기', onSelect: () => applyActionPose('SIT', actionMenu.position, { openTent: true, tentId: actionMenu.id }) },
                { label: '누워서 쉬기', onSelect: () => applyActionPose('LIE', actionMenu.position, { openTent: true, tentId: actionMenu.id }) },
                { label: gameState.tents.find((tent: TentState) => tent.id === actionMenu.id)?.isLit ? '랜턴 끄기' : '랜턴 켜기', onSelect: () => {
                    setGameState((prev: GameState) => ({ ...prev, tents: prev.tents.map(tent => tent.id === actionMenu.id ? { ...tent, isLit: !tent.isLit } : tent) }));
                    setActionMenu(null);
                } },
                { label: '음악 들으며 쉬기', onSelect: () => {
                    applyActionPose('SIT', actionMenu.position, { openTent: true, tentId: actionMenu.id });
                    onTentMusic();
                } },
                ...(gameState.cameraMode === 'TENT_INTERIOR' ? [{ label: '밖으로 나가기', onSelect: () => {
                    const tent = gameState.tents.find((t: TentState) => t.id === actionMenu.id);
                    applyActionPose('IDLE', [actionMenu.position[0], 0, actionMenu.position[2] + 2.2 * getTentScale(tent?.size ?? 'MEDIUM')]);
                } }] : []),
                { label: gameState.tents.find((tent: TentState) => tent.id === actionMenu.id)?.isDoorOpen ? '텐트 문 닫기' : '텐트 문 열기', onSelect: () => {
                    setGameState((prev: GameState) => ({ ...prev, tents: prev.tents.map(tent => tent.id === actionMenu.id ? { ...tent, isDoorOpen: !tent.isDoorOpen } : tent) }));
                    setActionMenu(null);
                } }
            ],
            yOffset: actionMenuOffsets.tent
        };
    }, [actionMenu, actionMenuOffsets, applyActionPose, getOffsetPosition, gameState.placedItems, gameState.tents, gameState.cameraMode, onTentMusic, setGameState]);

    return (
        <div className="w-full h-full relative">
            <KeyboardControls map={map}>
                <Canvas shadows camera={{ position: [0, 8, 12], fov: 45 }} onPointerMissed={handleBackgroundClick}>
                    <color attach="background" args={[bgColor]} />
                    {isPink && (
                        <mesh>
                            <sphereGeometry args={[120, 32, 16]} />
                            <meshBasicMaterial map={pinkSkyTexture} side={THREE.BackSide} />
                        </mesh>
                    )}
                    {isSunrise && (
                        <group position={[0, 2.2, -ISLAND_RADIUS * 2.1]}>
                            <mesh>
                                <sphereGeometry args={[6, 32, 32]} />
                                <meshBasicMaterial color="#ffd27f" />
                            </mesh>
                            <mesh>
                                <sphereGeometry args={[8.5, 32, 32]} />
                                <meshBasicMaterial color="#ff9e6d" transparent opacity={0.28} />
                            </mesh>
                        </group>
                    )}
                    
                    <ambientLight intensity={ambInt} />
                    <hemisphereLight args={[skyFill, "#70664e", fillInt]} />
                    <directionalLight 
                        position={isSunset ? [10, 20, 10] : isNight ? [-12, 22, -8] : [12, 24, 8]}
                        intensity={dirInt} 
                        color={dirColor}
                        castShadow 
                        shadow-mapSize={[2048, 2048]}
                        shadow-bias={-0.0001}
                    >
                        <orthographicCamera attach="shadow-camera" args={[-20, 20, 20, -20]} />
                    </directionalLight>

                    {isNight && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}
                    
                    {!isNight && gameState.weather !== WeatherType.RAINY && gameState.weather !== WeatherType.SUNNY && gameState.weather !== WeatherType.SNOWY && (
                       <>
                        <Cloud opacity={0.22} speed={0.1} bounds={[30, 2, 5]} segments={15} position={[10, 20, -18]} color="white" seed={cloudSeeds[0]} />
                        <Cloud opacity={0.18} speed={0.1} bounds={[30, 2, 5]} segments={15} position={[-10, 22, -15]} color="white" seed={cloudSeeds[1]} />
                        <Cloud opacity={0.18} speed={0.1} bounds={[20, 2, 5]} segments={10} position={[0, 24, -20]} color="white" seed={cloudSeeds[2]} />
                       </>
                    )}

                    {gameState.weather === WeatherType.RAINY && <Rain shelters={gameState.placedItems.filter((item: GameItem) => item.itemId === 'rain_shelter')} />}
                    {gameState.weather === WeatherType.SNOWY && <Snow />}

                    <PetAutoMover
                        pets={gameState.pets}
                        isEditMode={isEditMode}
                        homeRef={petHomePositionsRef}
                        setGameState={setGameState}
                    />

                    <mesh
                        position={[0, ISLAND_TOP_Y + ISLAND_EDGE_Y_OFFSET - ISLAND_HEIGHT / 2, 0]}
                        castShadow
                        receiveShadow
                    >
                        <cylinderGeometry args={[ISLAND_RADIUS * 1.01, ISLAND_RADIUS * 0.86, ISLAND_HEIGHT, 72, 1, true]} />
                        <meshStandardMaterial
                            color={islandSideColor}
                            roughness={0.9}
                            metalness={0.05}
                        />
                    </mesh>
                    <mesh 
                        receiveShadow 
                        position={[0, ISLAND_TOP_Y, 0]} 
                        onPointerDown={handleGroundPointerDown}
                        onPointerMove={handleGroundPointerMove}
                        onPointerUp={handleGroundPointerUp}
                    >
                        <primitive object={islandGeometry} attach="geometry" />
                        <meshStandardMaterial
                            color={groundColor}
                            map={isSand ? sandTextures.map : undefined}
                            bumpMap={isSand ? sandTextures.bump : undefined}
                            bumpScale={isSand ? 0.12 : 0}
                            roughness={isSand ? 0.9 : 0.6}
                            metalness={isSand ? 0 : 0.05}
                        />
                    </mesh>
                    <WaterPlane
                        textures={waterTextures}
                        color={waterStyle.color}
                        roughness={waterStyle.roughness}
                        metalness={waterStyle.metalness}
                        bumpScale={waterStyle.bumpScale}
                        displacementScale={waterStyle.displacementScale}
                        opacity={waterStyle.opacity}
                    />
                    {!isNight && <WaterGlitter />}

                    {/* Grid only in edit mode */}
                    {isEditMode && (
                        <Grid position={[0, 0.01, 0]} args={[40, 40]} cellColor={isNight ? "#444" : "white"} sectionColor={isNight ? "#666" : "white"} fadeDistance={25} />
                    )}

                    <IslandDock boat={boatReady} onClick={onDockInteract} />
                    {gameState.tents.map(tent => (
                        <DraggableObject
                            key={tent.id}
                            id={tent.id}
                            position={getGroundedPosition(tent.position)}
                            rotation={[0, 0, 0]}
                            isSelected={selectedItemId === tent.id}
                            onSelect={setSelectedItemId}
                            onMove={(id, pos) => onMoveTent(id, pos)}
                            onInteract={() => handleTentInteract(tent)}
                            isEditMode={isEditMode}
                        >
                            <TentMesh tent={tent} />
                        </DraggableObject>
                    ))}

                    {gameState.cookingJob && <CookingBubble job={gameState.cookingJob} playerRef={playerRef} setGame={setGameState} />}
                    <Player 
                        cookingRecipe={gameState.cookingJob?.recipeId}
                        avatar={gameState.avatar} 
                        playerRef={playerRef}
                        moveTarget={isEditMode ? null : moveTarget}
                        setMoveTarget={setMoveTarget}
                        obstacles={obstacleData}
                        getGroundY={getIslandSurfaceY}
                    />

                    {gameState.partners.map(partner => (
                        <DraggableObject 
                            key={partner.id}
                            id={partner.id} 
                            position={getGroundedPosition(partner.position)} 
                            rotation={partner.rotation}
                            isSelected={selectedItemId === partner.id} 
                            onSelect={setSelectedItemId} 
                            onMove={(id, pos) => onMovePartner(id, pos)}
                            onInteract={() => handlePartnerInteract(partner.id)}
                            isEditMode={isEditMode}
                            greetingText={bubble?.id === partner.id ? bubble.text : null}
                            onCloseGreeting={clearBubble}
                        >
                            <Player 
                                avatar={partner} 
                                playerRef={{ current: null } as any} 
                                isPartner={true} 
                                getGroundY={getIslandSurfaceY}
                            />
                        </DraggableObject>
                    ))}

                    {gameState.placedItems.filter((item: GameItem) => item.id !== gameState.activeBikeId).map(item => (
                        <DraggableObject 
                            key={item.id} 
                            id={item.id} 
                            position={getGroundedPosition(item.position, getItemGroundOffset(item.itemId))} 
                            rotation={item.rotation}
                            isSelected={selectedItemId === item.id} 
                            onSelect={setSelectedItemId} 
                            onMove={handleItemDrag}
                            onInteract={
                                ACTIVITY_ITEMS.includes(item.itemId) || ISLAND_LIGHT_IDS.includes(item.itemId) || item.itemId === 'rain_shelter' || item.itemId === 'sunbed' || item.itemId === 'picnic_mat' || item.itemId === 'orange_mat' || item.itemId === 'mailbox'
                                    ? () => handleItemInteract(item)
                                    : undefined
                            }
                            isEditMode={isEditMode}
                        >
                            {item.itemId === 'tree_pine' && <Tree type={0} />}
                            {item.itemId === 'tree_zelkova' && <Tree type={1} />}
                            {item.itemId === 'tree_round' && <Tree type={2} />}
                            {item.itemId === 'tree_birch' && <Tree type={3} />}
                            {item.itemId === 'tree_palm' && <Tree type={4} />}
                            {item.itemId === 'tree_lemon' && <Tree type={5} />}
                            {item.itemId === 'tree_baobab' && <Tree type={6} />}
                            {item.itemId === 'mini_tree' && <MiniTree />}

                            {/* Interactive EV */}
                            {item.itemId === 'ev_car' && (
                                <ElectricCar 
                                    isOpen={item.itemState?.isOpen || false} 
                                    onToggle={() => toggleItemState(item.id)} 
                                />
                            )}

                            {/* Interactive Radio */}
                            {item.itemId === 'radio' && <Radio />}

                            {/* New Decor */}
                            {ACTIVITY_ITEMS.includes(item.itemId) && <RetreatModel item={item} cooking={gameState.cookingJob?.stationId === item.id} />}
                            {COASTAL_ITEM_IDS.includes(item.itemId) && <CoastalItem kind={item.itemId} lit={item.itemState?.isLit !== false} />}
                            {BALI_ITEM_IDS.includes(item.itemId) && <BaliItem kind={item.itemId} lit={item.itemState?.isLit !== false} />}
                            {item.itemId === 'rain_shelter' && <RainShelter lit={!!item.itemState?.isLit} />}
                            {item.itemId === 'sunbed' && <Sunbed />}
                            {item.itemId === 'picnic_mat' && <PicnicMat />}
                            {item.itemId === 'orange_mat' && <OrangeMat />}
                            {item.itemId === 'snowman' && <Snowman />}
                            {item.itemId === 'snow_pile' && <SnowPile />}
                            {item.itemId === 'coffee_cup' && <CoffeeCup />}

                            {item.itemId === 'campfire' && <Campfire />}
                            {item.itemId === 'lantern' && <CampingLantern />}
                            {item.itemId === 'wood_lamp' && <WoodenStreetLamp />}
                            {item.itemId === 'candle' && <Candle />}
                            {item.itemId === 'flashlight' && <Flashlight />}
                            {item.itemId === 'camping_chair' && <CampingChair />}
                            {item.itemId === 'camping_table' && <CampingTable />}
                            {item.itemId === 'picnic_table_small' && <SmallPicnicTable />}
                            {item.itemId === 'teddy_bear' && <TeddyBear />}
                            {item.itemId === 'duck_float' && <DuckFloat />}
                            {item.itemId === 'duck_feet' && <DuckFeet />}
                            {item.itemId === 'pond' && <Pond />}
                            {item.itemId === 'sandcastle' && <Sandcastle />}
                            {item.itemId === 'surfboard' && <Surfboard />}
                            {item.itemId === 'mailbox' && <Mailbox isOpen={!!item.itemState?.isOpen} />}
                            {item.itemId === 'pot' && <CookingPot />}
                            {item.itemId === 'coffee_pot' && <CoffeePot />}
                            {item.itemId === 'camping_burner' && <CampingBurner />}
                            {item.itemId === 'ramen_pot' && <RamenPot />}
                            {item.itemId === 'spoon_chopsticks' && <SpoonChopsticksSet />}
                            {item.itemId === 'choco_cookie' && <ChocoCookie />}
                            {item.itemId === 'marshmallow' && <Marshmallow />}
                            {item.itemId === 'tteokbokki' && <Tteokbokki />}
                            {item.itemId === 'pineapple_skewer' && <PineappleSkewer />}
                            {item.itemId === 'asparagus_skewer' && <AsparagusSkewer />}
                            {item.itemId === 'coconut_juice' && <CoconutJuice />}
                            {item.itemId === 'camping_box' && <BoxItem />}
                            {item.itemId === 'laptop' && <Laptop />}
                            {item.itemId === 'suitcase' && <Suitcase />}
                            {item.itemId === 'first_aid' && <FirstAid />}
                            {item.itemId === 'tangerine' && <Tangerine />}
                            {item.itemId === 'books' && <BookStack />}
                            {item.itemId === 'game_console' && <GameConsole />}
                        </DraggableObject>
                    ))}

                    {gameState.pets.map(pet => (
                        <Pet 
                            key={pet.id} 
                            pet={pet} 
                            position={getGroundedPosition([pet.position[0], 0, pet.position[2]], PET_GROUND_OFFSET)}
                            isSelected={selectedItemId === pet.id} 
                            onSelect={setSelectedItemId} 
                            onMove={onMovePet} 
                            isEditMode={isEditMode}
                            onInteract={() => handlePetInteract(pet)}
                            greetingText={bubble?.id === pet.id ? bubble.text : null}
                            onCloseGreeting={clearBubble}
                        />
                    ))}

                    {actionMenu && actionMenuConfig && (
                        <ActionMenu
                            position={getGroundedPosition(actionMenu.position)}
                            options={actionMenuConfig.options}
                            yOffset={actionMenuConfig.yOffset}
                        />
                    )}

                    {!isEditMode && moveTarget && <MoveMarker position={getGroundedPosition(moveTarget)} />}

                    <CameraController playerRef={playerRef} controlsRef={controlsRef} isEditMode={isEditMode} />
                    <OrbitControls 
                        ref={controlsRef} 
                        enablePan={false} 
                        enableRotate={!isEditMode}
                        enableZoom={true}
                        autoRotate={false}
                        rotateSpeed={isEditMode ? 0 : 1}
                        zoomSpeed={isEditMode ? 0.3 : 1}
                        maxPolarAngle={Math.PI / 2 - 0.1} 
                        minDistance={5} 
                        maxDistance={isMobile ? 30 : 24} 
                    />
                </Canvas>
            </KeyboardControls>
            <MovementControls game={gameState} onStop={stopMovementActivity} />
        </div>
    );
};

export default GameCanvas;
