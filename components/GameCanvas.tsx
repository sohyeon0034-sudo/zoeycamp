import { Bicycle, MovementControls } from './MovementActivities';
import DecorLight from './DecorLight';
import CoastalItem, { COASTAL_ITEM_IDS } from './CoastalItems';
import LivingTent, { TENT_BED } from './LivingTent';
import SpaOutfit from './character/SpaOutfit';
import SaunaHats from './character/SaunaHats';
import CookingBubble from './CookingBubble';
import ActivityBubble from './ActivityBubble';
import KaikouraScenery from './KaikouraScenery';
import PalmTree from './PalmTree';
import { OnsenVariant, ONSEN_VARIANT_IDS } from './OnsenVariants';
import { SaunaVariant, SAUNA_VARIANT_IDS } from './SaunaVariants';
import { HealingDecorItem, HEALING_DECOR_IDS, SmallLight, SMALL_LIGHT_IDS } from './HealingDecor';
import { TropicalPlant, TROPICAL_PLANT_IDS } from './TropicalPlants';
import { ChristmasItem, CHRISTMAS_ITEM_IDS } from './ChristmasItems';
import { UpgradedProp, UPGRADED_PROP_IDS } from './PropUpgrades';
import { BirdModel, ChickenModel } from './PetModels';
import { ToyPet, ToyTurtle, TOY_PET_TYPES } from './ToyPets';
import { BoraBoraScenery, GiliScenery, GreekScenery, AntalyaScenery, MaldivesScenery, HawaiiScenery, IcelandScenery, PhuketScenery, RedSeaScenery, ScenicItem, SCENIC_ITEM_IDS } from './ScenicIslands';
import { BORA_THEME, GILI_THEME, GREEK_THEME, HAWAII_THEME, MALDIVES_THEME, ICELAND_THEME, isFriendIslandTheme, KAIKOURA_THEME, OLUDENIZ_THEME, PHUKET_THEME, REDSEA_THEME } from '../services/friendIslands';
import { BeachSlope, SeabedCaustics, WATERLINE_R } from './PastelNature';
import { DistantIslets, GradientSky, PuffyClouds, ShoreWater, StarSparkles } from './PastelNature';
import { BeachCrabs, SwimTube, ToyFish, ToyFishVariant } from './SeaToys';
import { PINE_COLORS, SmoothPine, SmoothRoundTree } from './SmoothNature';
import { HappyEyes, HappyMouth, HeadEmotes, OutfitPoof, SaunaFlush, type EmoteKind, type FaceMood } from './FaceFX';
import { tannedSkin } from '../services/sun';
import { findMyAlbum, findMyBook, mediaNow } from '../services/myMedia';
import { CDPlayer, CoverBookshelf, MemoryBoard, MusicDesk, Turntable, useCoverTexture } from './MyTasteModels';
import { ThumbBaker } from './ItemThumbs';
import { paintTentPattern } from './TentLooks';
import { PICNIC_TABLE_VARIANTS, PicnicTableVariant } from './PicnicTables';
import { SodaBottle, sodaColor } from './SodaCooler';
import IslandDecor, { ISLAND_DECOR_IDS } from './IslandDecor';
import TravelProp, { TRAVEL_PROP_IDS } from './TravelProps';
import RegionalPlant, { REGIONAL_PLANT_IDS } from './RegionalPlants';
import { BLUSH_COLORS } from '../constants';
import { PICNIC_MAT_IDS } from './PropUpgrades';
import { setLampDarkness } from './DecorLight';
import { cancelActivity, addRest, COCKTAILS, TABLE_ITEM_IDS, currentRest, getStats, isBusy, MAX_PHOTOS, QUICK_ACTIONS, SLIDE_LOOP_MS, CRAFT_GOODS, SELFCARE_KINDS, PADDLE_LOOP, SWIM_LANE, UKE_SONGS, VOLUNTEER_TASKS, startActivity, seaStationId } from '../services/timedActivities';
import { TableCookSet } from './TableCookSet';
import { CuteUmbrellaCanopy, CuteUmbrellaHandle, CozyItem, COZY_ITEM_IDS, LivelyFire, PrettyMailbox, GooseDelivery, birthdayToday } from './CozyExtras';
import { GIFT_ITEMS } from '../constants';
import { saunaScale } from '../services/retreatActivities';
import { CUP_RECIPES, TEA_COLORS } from '../services/retreatActivities';
import { COOKWARE, cookwareFor, FishBread, FoodModel, GradientGlass, RetreatModel, UkuleleModel } from './RetreatModels';
import { slidePoint, SLIDE_TOP } from './SeaSlide';
import { SELFCARE_COLORS } from './SelfCareBath';
import { CraftGoodModel } from './CraftTable';
import { BoatCompanions, BoatHull, CANOE_LOOP, FlyingKite, JetSki, KayakHull, PedalBoat, WakeSpray, PaddleBoard, PaddleProp, PlanktonGlow, VOLLEY_CYCLE } from './OceanPlay';
import { applyToonStyle } from './toonStyle';

// Candy-pastel toon look for every standard material (see toonStyle.ts).
applyToonStyle();
import { ACTIVITY_ITEMS } from '../services/retreatActivities';
import { SoftBoxGeometry, ShellNecklace, Hem, legModeFor, FancyBoot, RoundTorsoGeometry, BAND_ROUND, TUBE_ROUND, CurvedPrintGeometry, BodyShellGeometry, ShoulderStraps } from './character/CharacterFit';
import { SWIM_OUTFITS } from '../services/wardrobe';
import { SCurlHair, HairShell, LONG_SHELL, BOB_SHELL, SHORT_SHELL, PIXIE_SHELL, Ponytail, TopBun } from './character/HairSCurl';
import WindLeaves from './WindLeaves';
import Bangs from './character/Bangs';
import ReefLife, { DiveWorld, dive, DIVE_Y, DIVE_DEPTH, DIVE_RADIUS, SNORKEL_Y, DEEP_Y } from './ReefLife';
import { KaikouraCritters, RedSeaFish, SantoriniNightLights, WhiteLounger, CoconutStall, VintageStall } from './IslandFeatures';
import { FACE_SHAPES, type FaceSettings } from '../services/face';
import { CrabApron, mixArmColor, mixLegColor, MixOutfit, mixSleeve, MoonBackpack, ShoulderBag } from './character/Wardrobe3D';
import OutfitDetails from './character/OutfitDetails';
import { RainShelter, FlowerLei, IslandDock, BaliItem, BALI_ITEM_IDS, ISLAND_LIGHT_IDS } from './IslandExtras';
import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls, KeyboardControls, Cloud, Stars, OrbitControls, useCursor, Billboard, Grid, Text, RoundedBox, MeshDistortMaterial, Html } from '@react-three/drei';
import * as THREE from 'three';
import { GameState, WeatherType, TimeOfDay, GameItem, PetState, AvatarState, ItemCategory, FloorType, WaterTheme, TentState, TentSize } from '../types';
import { generatePetThought } from '../services/geminiService';
import { DoorOpen } from 'lucide-react';

// --- Constants ---
const MOVEMENT_SPEED = 5.2;
import { runSession, sampleRun } from '../services/running';
import { teaProgress, teaSession, teaStage } from '../services/tea';
import TeaSet from './TeaSet';
const ISLAND_RADIUS = 22;
// Walk all the way down the beach to the wet sand, just short of the waterline (ISLAND_RADIUS + 1.9).
const WALK_LIMIT = ISLAND_RADIUS + 1.4;
/** Last sea tap while free-swimming (snorkel / sea swim): the swimmer heads there. */
const swimTap = { x: 0, z: 0, at: 0 };
const SWIM_SPEED = 1.6;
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
        if (target.length() > WALK_LIMIT) target.setLength(WALK_LIMIT);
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
                if ((PET_HOLD[pet.id] ?? 0) > Date.now()) { targetsRef.current[pet.id] = pet.position; nextAtRef.current[pet.id] = now + 4 + Math.random() * 4; return pet; }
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
                    nextAtRef.current[pet.id] = now + 6.0 + Math.random() * 6 + phase;
                }

                const dx = target[0] - pet.position[0];
                const dz = target[2] - pet.position[2];
                const dist = Math.hypot(dx, dz);
                if (dist < 0.02) return pet;

                const smooth = 1.6;
                const alpha = (1 - Math.exp(-smooth * dt)) * 0.4;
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
/** Pets stay where they are until this time (ms) — set while the player is playing with them. */
const PET_HOLD: Record<string, number> = {};
const holdPet = (id: string, ms: number) => { PET_HOLD[id] = Math.max(PET_HOLD[id] ?? 0, Date.now() + ms); };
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
    
    if (paintTentPattern(ctx, type)) {
        const t = new THREE.CanvasTexture(canvas);
        t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
        return t;
    }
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
        ? { base: '#5fe3d6', wave: 'rgba(240,255,252,0.2)' }
        : { base: '#5fd0e6', wave: 'rgba(255,255,255,0.18)' };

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

/**
 * Crystal-clear lagoon (style concept 21): the water is almost glass-clear near the beach so the sandy
 * floor, light ripples and fish show through, then deepens to turquoise and soft blue further out.
 */
/** Clear lagoon water; `near` is how opaque it is at the shore (travel islands use more, for vivid turquoise shallows). */
const makeLagoonShader = (near: number) => (shader: THREE.WebGLProgramParametersWithUniforms) => {
    shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vLagoonR;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLagoonR = length(position.xy);');
    shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vLagoonR;')
        .replace('#include <color_fragment>', `#include <color_fragment>
            float deep = smoothstep(${(WATERLINE_R + 1.5).toFixed(2)}, ${(WATERLINE_R + 32).toFixed(2)}, vLagoonR);
            float far = smoothstep(${(WATERLINE_R + 18).toFixed(2)}, 70.0, vLagoonR);
            diffuseColor.rgb = mix(vec3(0.1, 0.88, 0.92), diffuseColor.rgb, 0.25 + 0.75 * deep);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.25, 0.7, 0.95), far * 0.6);
            diffuseColor.a *= (mix(${near.toFixed(2)}, 0.6, deep) + 0.3 * far) * smoothstep(${(WATERLINE_R - 0.6).toFixed(2)}, ${(WATERLINE_R + 0.8).toFixed(2)}, vLagoonR);`);
};
const clearLagoonShader = makeLagoonShader(0.3);
const vividLagoonShader = makeLagoonShader(0.62);

const WaterPlane = ({ textures, color, roughness, metalness, bumpScale, displacementScale, opacity, onTap, vivid = false }: { vivid?: boolean; onTap?: (e: any) => void; textures: { map: THREE.Texture; bump: THREE.Texture }; color: string; roughness: number; metalness: number; bumpScale: number; displacementScale: number; opacity: number }) => {
    useFrame((_, delta) => {
        textures.map.offset.x += delta * 0.01;
        textures.map.offset.y += delta * 0.006;
        textures.bump.offset.x -= delta * 0.008;
        textures.bump.offset.y += delta * 0.004;
    });

    // Open sea beyond the lagoon: an opaque ring out to the horizon so the seabed sand never shows at the edge.
    const deep = useMemo(() => new THREE.Color(color).lerp(new THREE.Color('#1f8fb0'), 0.35), [color]);
    return (
        <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.56, 0]}>
            <ringGeometry args={[62, 950, 96, 8]} />
            <meshStandardMaterial color={deep} roughness={roughness} metalness={metalness} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} onClick={onTap}>
            <ringGeometry args={[0, 80, 96, 24]} />
            <meshStandardMaterial
                onBeforeCompile={vivid ? vividLagoonShader : clearLagoonShader}
                customProgramCacheKey={() => vivid ? 'vivid-lagoon' : 'clear-lagoon'}
                color={color}
                map={textures.map}
                bumpMap={textures.bump}
                bumpScale={bumpScale}
                displacementMap={textures.bump}
                displacementScale={displacementScale}
                displacementBias={-displacementScale * 0.5}
                transparent
                depthWrite={false}
                opacity={opacity}
                roughness={roughness}
                metalness={metalness}
            />
        </mesh>
        </group>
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
      // Soft drizzle: slow, similar speeds so the streaks don't strobe.
      const speed = 0.8 + Math.random() * 0.25;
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
      particle.y -= particle.speed * 7.5 * delta;
      particle.x += 0.6 * delta; // a light breeze, same for every drop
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
      dummy.rotation.z = 0.08;
      dummy.scale.set(covered ? 0 : 0.018, covered ? 0 : 0.42, covered ? 0 : 0.018);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#e8f0f6" transparent opacity={0.32} depthWrite={false} />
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
    if (type === 4) return <PalmTree height={3.1} lean={0.32} />;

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
                    <mesh><sphereGeometry args={[0.85, 18, 16]} /><meshStandardMaterial color="#74cf69" roughness={0.8} /></mesh>
                    <mesh position={[0.5, -0.1, 0]}><sphereGeometry args={[0.55, 16, 16]} /><meshStandardMaterial color="#8ddc7c" roughness={0.8} /></mesh>
                    <mesh position={[-0.45, -0.1, 0]}><sphereGeometry args={[0.55, 16, 16]} /><meshStandardMaterial color="#8ddc7c" roughness={0.8} /></mesh>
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

    return <CandyTree type={type} />;
}

const CandyTree = ({ type }: { type: number }) => {
    // Smooth clay-toy trees (components/SmoothNature.tsx): 0 = tiered pine, 1 = tall egg tree,
    // 2 = round lollipop tree, 3 = small butter-yellow egg tree.
    if (type === 0) return <SmoothPine color={PINE_COLORS[1]} />;
    if (type === 1) return <SmoothRoundTree shape="egg" color="#7fcf5a" />;
    if (type === 3) return <SmoothRoundTree shape="egg" color="#f1d36a" size={0.85} />;
    return <SmoothRoundTree shape="round" color="#9ad85a" />;
};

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
            <group position={[0, 0.08, 0]}><LivelyFire size={1.05} /></group>
        </group>
    );
};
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
            <DecorLight position={[0, 0, 0]} intensity={3.0} distance={8} color="#ffe7b3" decay={2} />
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
        <DecorLight position={[0, 0.18, 0]} intensity={0.9} distance={3} color="#ffd9a6" decay={2} />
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
        <DecorLight position={[0, 0.06, 0.26]} intensity={1.4} distance={4} color="#fff3c4" decay={2} />
    </group>
);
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
/** A modern smartphone standing on a little stand (generic: no logo, rounded slab, square camera bump). */
const Smartphone = () => {
  const screen = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 128, 256); grad.addColorStop(0, '#8ad7ff'); grad.addColorStop(0.55, '#c49bff'); grad.addColorStop(1, '#ff9ec7');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 256);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('9:41', 64, 70);
    [[22, 150], [64, 150], [106, 150], [22, 196], [64, 196], [106, 196]].forEach(([x, y], i) => { g.fillStyle = ['#ffd36e', '#7fe0b0', '#ff8a8a', '#8ab8ff', '#ffffff', '#ffb3e0'][i]; g.beginPath(); g.roundRect(x - 14, y - 14, 28, 28, 8); g.fill(); });
    g.fillStyle = '#111'; g.beginPath(); g.roundRect(44, 10, 40, 12, 6); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  return <group scale={1.5}>
    {/* Stand */}
    <mesh position={[0, 0.02, 0.02]} castShadow><boxGeometry args={[0.2, 0.04, 0.16]} /><meshStandardMaterial color="#f2efe9" /></mesh>
    <group position={[0, 0.2, 0]} rotation={[-0.22, 0, 0]}>
      <RoundedBox args={[0.18, 0.36, 0.022]} radius={0.03} smoothness={4} castShadow><meshStandardMaterial color="#d9d4ce" metalness={0.6} roughness={0.3} /></RoundedBox>
      <mesh position={[0, 0, 0.0115]}><planeGeometry args={[0.162, 0.342]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
      {/* Square camera bump with three lenses on the back */}
      <RoundedBox args={[0.075, 0.075, 0.012]} radius={0.015} smoothness={3} position={[-0.04, 0.12, -0.015]}><meshStandardMaterial color="#cfc9c2" metalness={0.5} roughness={0.35} /></RoundedBox>
      {[[-0.055, 0.135], [-0.025, 0.135], [-0.04, 0.105]].map(([x, y], i) => <mesh key={i} position={[x, y, -0.022]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.006, 16]} /><meshStandardMaterial color="#1b1d22" metalness={0.8} roughness={0.2} /></mesh>)}
    </group>
  </group>;
};

/** Phone jail: a little wooden box with metal bars and a padlock; the phone sits inside while a detox runs. */
const PhoneJail = ({ locked }: { locked: boolean }) => {
  const lockRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (lockRef.current) lockRef.current.rotation.z = locked ? Math.sin(clock.elapsedTime * 2) * 0.08 : 0; });
  return <group scale={1.3}>
    <mesh position={[0, 0.05, 0]} castShadow><boxGeometry args={[0.5, 0.1, 0.34]} /><meshStandardMaterial color="#b98552" /></mesh>
    <mesh position={[0, 0.46, 0]} castShadow><boxGeometry args={[0.52, 0.06, 0.36]} /><meshStandardMaterial color="#a8743f" /></mesh>
    {[-0.2, -0.1, 0, 0.1, 0.2].flatMap(x => [0.15, -0.15].map(z => <mesh key={`${x}${z}`} position={[x, 0.26, z]}><cylinderGeometry args={[0.012, 0.012, 0.32, 8]} /><meshStandardMaterial color="#6f7782" metalness={0.7} roughness={0.35} /></mesh>))}
    {[-0.08, 0.08].flatMap(z => [0.23, -0.23].map(x => <mesh key={`s${x}${z}`} position={[x, 0.26, z]}><cylinderGeometry args={[0.012, 0.012, 0.32, 8]} /><meshStandardMaterial color="#6f7782" metalness={0.7} roughness={0.35} /></mesh>))}
    {locked && <group position={[0, 0.24, 0]} rotation={[-0.15, 0.3, 0]}>
      <RoundedBox args={[0.13, 0.26, 0.02]} radius={0.02} smoothness={3}><meshStandardMaterial color="#d9d4ce" metalness={0.6} roughness={0.3} /></RoundedBox>
      <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.115, 0.245]} /><meshBasicMaterial color="#20242c" /></mesh>
    </group>}
    {/* Padlock on the front */}
    <group ref={lockRef} position={[0, 0.2, 0.19]}>
      <mesh><boxGeometry args={[0.1, 0.08, 0.03]} /><meshStandardMaterial color={locked ? '#f2c14e' : '#c9ccd2'} metalness={0.6} roughness={0.3} emissive={locked ? '#7a5200' : '#000'} emissiveIntensity={locked ? 0.3 : 0} /></mesh>
      <mesh position={[0, locked ? 0.06 : 0.08, 0]}><torusGeometry args={[0.032, 0.009, 8, 16, Math.PI]} /><meshStandardMaterial color="#9aa1aa" metalness={0.8} roughness={0.25} /></mesh>
    </group>
  </group>;
};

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

// --- New Items ---
/** Teak resort sun lounger: slatted frame on little wheels, a plump cream cushion, a gently raised back,
 *  a striped beach towel and a rolled neck pillow. Seat height stays ≈0.27 so lying lines up as before. */
/** Small white plumeria (5 rounded petals, yellow fading heart) used by hair accessories. Faces +z. */
/**
 * Where a hair pin sits: on the hair surface (a dome around (0, 0.05, -0.05) in head space), facing outward.
 * az = angle from the face toward +x (radians), el = height above ear level; twist spins it in place.
 */
const HAIR_C = new THREE.Vector3(0, 0.05, -0.05);
const hairPin = (az: number, el: number, twist = 0, r = 0.262) => {
    const d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d)
        .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), twist));
    return { position: HAIR_C.clone().addScaledVector(d, r).toArray() as [number, number, number], quaternion: q };
};

const WhitePlumeria = ({ size = 1 }: { size?: number }) => (
    <group scale={size}>
        {[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 + Math.PI / 2; return (
            <mesh key={i} position={[Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0]} rotation={[0, 0, a - Math.PI / 2]} scale={[0.75, 1.15, 0.35]}>
                <sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color="#fffdf7" roughness={0.6} />
            </mesh>); })}
        <mesh position={[0, 0, 0.008]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.019, 12, 10]} /><meshStandardMaterial color="#ffd95a" emissive="#ffcf40" emissiveIntensity={0.15} roughness={0.5} /></mesh>
        <mesh position={[0, 0, 0.006]} scale={[1, 1, 0.3]}><sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color="#fff2b8" transparent opacity={0.8} roughness={0.6} /></mesh>
    </group>
);

const Sunbed = () => {
    const teak = '#c58f5c', teakDark = '#9a6a3f', cushion = '#fff8ee';
    const seatY = 0.2, backAngle = 0.5, pivotZ = -0.35, backLen = 0.75;
    return (
        <group>
            {/* Side rails and slats */}
            {[-0.36, 0.36].map(x => <mesh key={x} position={[x, seatY, 0.2]} castShadow><boxGeometry args={[0.06, 0.08, 1.15]} /><meshStandardMaterial color={teakDark} roughness={0.8} /></mesh>)}
            {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, seatY + 0.03, -0.3 + i * 0.13]}><boxGeometry args={[0.7, 0.03, 0.09]} /><meshStandardMaterial color={teak} roughness={0.8} /></mesh>)}
            {/* Legs: wheels at the head end, square feet at the foot end */}
            {[-0.36, 0.36].map(x => <group key={x}>
                <mesh position={[x, 0.08, 0.72]}><boxGeometry args={[0.06, 0.16, 0.06]} /><meshStandardMaterial color={teakDark} /></mesh>
                <mesh position={[x * 1.08, 0.08, -0.32]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.04, 16]} /><meshStandardMaterial color="#4a4038" roughness={0.9} /></mesh>
            </group>)}
            {/* Seat cushion */}
            <RoundedBox args={[0.68, 0.08, 1.05]} radius={0.035} smoothness={3} position={[0, seatY + 0.08, 0.23]}><meshStandardMaterial color={cushion} roughness={0.95} /></RoundedBox>
            {/* Back: frame + cushion + pillow, hinged at the head end */}
            <group position={[0, seatY + 0.04, pivotZ]} rotation={[backAngle, 0, 0]}>
                {[-0.36, 0.36].map(x => <mesh key={x} position={[x, 0, -backLen / 2]}><boxGeometry args={[0.06, 0.06, backLen]} /><meshStandardMaterial color={teakDark} /></mesh>)}
                <RoundedBox args={[0.68, 0.08, backLen]} radius={0.035} smoothness={3} position={[0, 0.05, -backLen / 2]}><meshStandardMaterial color={cushion} roughness={0.95} /></RoundedBox>
                <mesh position={[0, 0.14, -backLen + 0.16]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.56, 16]} /><meshStandardMaterial color="#9fd8cf" roughness={0.9} /></mesh>
            </group>
            {/* Striped towel folded over the foot end */}
            {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[-0.21 + i * 0.105, seatY + 0.13, 0.55]}><boxGeometry args={[0.105, 0.012, 0.5]} /><meshStandardMaterial color={i % 2 ? '#ffffff' : '#ffb3a7'} roughness={1} /></mesh>)}
            {[0, 1, 2, 3, 4].map(i => <mesh key={`d${i}`} position={[-0.21 + i * 0.105, seatY + 0.06, 0.805]}><boxGeometry args={[0.105, 0.14, 0.012]} /><meshStandardMaterial color={i % 2 ? '#ffffff' : '#ffb3a7'} roughness={1} /></mesh>)}
        </group>
    );
};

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

// Original Maltese model (kept as the user prefers it).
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

/** Cat: long horizontal body, slim legs, white chest/muzzle, tabby stripes, S-curved tail that sways. */
const CatModel = ({ base = "#f2a54a", spot = "#d9822b", spots = false }: { base?: string; spot?: string; spots?: boolean }) => {
    const tail = useRef<THREE.Group[]>([]);
    const ears = useRef<THREE.Group[]>([]);
    const body = useRef<THREE.Group>(null);
    const eyes = useRef<THREE.Group[]>([]);
    const phase = useMemo(() => Math.random() * 10, []);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime + phase;
        tail.current.forEach((g, i) => { if (g) g.rotation.z = Math.sin(t * 1.6 - i * 0.6) * 0.18; });
        if (body.current) body.current.scale.y = 1 + Math.sin(t * 2) * 0.015;
        const twitch = Math.sin(t * 0.7) > 0.96 ? 0.35 : 0;
        ears.current.forEach((e, i) => { if (e) e.rotation.z = (i ? -1 : 1) * (0.18 + (i === 0 ? twitch : 0)); });
        const blink = (t % 4.2) < 0.12 ? 0.15 : 1;
        eyes.current.forEach(e => { if (e) e.scale.y = blink; });
    });
    const white = '#fff8ef';
    const stripe = spots ? spot : '#cf7a2a';
    const seg = (i: number): React.ReactNode => i >= 4 ? null : <group ref={el => { if (el) tail.current[i] = el; }} rotation={[i === 0 ? 0 : -0.35 + i * 0.25, 0, 0]}>
        <mesh position={[0, -0.06, 0]}><capsuleGeometry args={[0.028 - i * 0.002, 0.09, 6, 8]} /><meshToonMaterial color={i === 3 && !spots ? stripe : base} /></mesh>
        <group position={[0, -0.12, 0]}>{seg(i + 1)}</group>
    </group>;
    return <group>
        <group ref={body}>
            {/* Body: a horizontal capsule (axis along z) */}
            <mesh position={[0, 0.27, -0.02]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.13, 0.32, 8, 16]} /><meshToonMaterial color={base} /></mesh>
            {/* Chest and belly */}
            <mesh position={[0, 0.25, 0.16]} scale={[0.85, 0.95, 0.7]}><sphereGeometry args={[0.13, 14, 12]} /><meshToonMaterial color={white} /></mesh>
            <mesh position={[0, 0.17, 0]} scale={[0.75, 0.4, 1.6]}><sphereGeometry args={[0.12, 12, 10]} /><meshToonMaterial color={white} /></mesh>
            {/* Tabby stripes (or patches) across the back */}
            {!spots && [-0.16, -0.06, 0.04, 0.13].map(z => <mesh key={z} position={[0, 0.375, z]} scale={[1, 0.25, 0.22]}><sphereGeometry args={[0.105, 12, 8]} /><meshToonMaterial color={stripe} /></mesh>)}
            {spots && [[0.08, 0.33, 0.02, 0.06], [-0.07, 0.3, -0.12, 0.05], [0.02, 0.38, -0.2, 0.045]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]} scale={[1, 0.6, 1]}><sphereGeometry args={[r, 10, 8]} /><meshToonMaterial color={spot} /></mesh>)}
        </group>
        {/* Head */}
        <group position={[0, 0.46, 0.27]}>
            <mesh scale={[1.1, 0.95, 1]}><sphereGeometry args={[0.135, 18, 14]} /><meshToonMaterial color={base} /></mesh>
            {!spots && <mesh position={[0, 0.1, 0.02]} scale={[0.5, 0.2, 0.9]}><sphereGeometry args={[0.1, 10, 8]} /><meshToonMaterial color={stripe} /></mesh>}
            <mesh position={[0, -0.04, 0.1]} scale={[1.15, 0.75, 0.7]}><sphereGeometry args={[0.065, 12, 10]} /><meshToonMaterial color={white} /></mesh>
            <mesh position={[0, -0.005, 0.145]} rotation={[0.3, 0, 0]} scale={[1.2, 0.8, 0.8]}><sphereGeometry args={[0.016, 8, 6]} /><meshBasicMaterial color="#f08a9a" /></mesh>
            {[-1, 1].map((side, i) => <group key={side} ref={el => { if (el) eyes.current[i] = el; }} position={[side * 0.055, 0.025, 0.118]} rotation={[0, side * 0.35, side * -0.15]}>
                <mesh scale={[1.25, 0.8, 0.5]}><sphereGeometry args={[0.024, 10, 8]} /><meshBasicMaterial color="#2a2a22" /></mesh>
                <mesh position={[side * 0.006, 0.008, 0.009]}><sphereGeometry args={[0.007, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>
            </group>)}
            {[-1, 1].map((side, i) => <group key={side} ref={el => { if (el) ears.current[i] = el; }} position={[side * 0.075, 0.105, -0.01]}>
                <mesh rotation={[-0.15, 0, 0]}><coneGeometry args={[0.05, 0.1, 4]} /><meshToonMaterial color={base} /></mesh>
                <mesh position={[0, -0.005, 0.016]} rotation={[-0.15, 0, 0]}><coneGeometry args={[0.03, 0.07, 4]} /><meshBasicMaterial color="#f6b8c2" /></mesh>
            </group>)}
            {[-1, 1].flatMap(side => [0.012, -0.008].map((y, i) => <mesh key={`${side}${i}`} position={[side * 0.1, -0.03 + y, 0.11]} rotation={[0, side * -0.2, Math.PI / 2 + side * (i ? -0.08 : 0.08)]}>
                <cylinderGeometry args={[0.0025, 0.0025, 0.13, 4]} /><meshBasicMaterial color="#f5efe6" />
            </mesh>))}
        </group>
        {/* Slim legs with white paws */}
        {[[0.07, 0.15], [-0.07, 0.15], [0.075, -0.17], [-0.075, -0.17]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.11, 0]}><capsuleGeometry args={[0.038, 0.14, 6, 10]} /><meshToonMaterial color={base} /></mesh>
            <mesh position={[0, 0.025, 0.012]} scale={[1, 0.6, 1.25]}><sphereGeometry args={[0.042, 10, 8]} /><meshToonMaterial color={white} /></mesh>
        </group>)}
        {/* Tail: chained segments curving up into an S, swaying */}
        <group position={[0, 0.31, -0.27]} rotation={[2.3, 0, 0]}>{seg(0)}</group>
    </group>;
};


// --- Camera Controller ---
/** What the camera should close in on: a point (e.g. the pan on the stove) or the player, at a distance. */
export type CameraFocus = { point?: [number, number, number]; dist: number; elev?: number } | null;

const GLIDE_TIME = 1.4;
/** Camera comfort settings (settings window): look sensitivity 0.2–1 and a "reduce motion" mode. */
type Comfort = { sens: number; comfort: boolean };
let comfortCache: Comfort | null = null;
export const readComfort = (): Comfort => {
    if (comfortCache) return comfortCache;
    try { const v = JSON.parse(localStorage.getItem('zoey-comfort') ?? 'null'); comfortCache = { sens: v?.sens ?? 0.5, comfort: !!v?.comfort }; }
    catch { comfortCache = { sens: 0.5, comfort: false }; }
    return comfortCache;
};
if (typeof window !== 'undefined') window.addEventListener('zc-comfort', () => { comfortCache = null; });
const useComfort = () => {
    const [c, setC] = useState(readComfort);
    useEffect(() => { const on = () => setC(readComfort()); window.addEventListener('zc-comfort', on); return () => window.removeEventListener('zc-comfort', on); }, []);
    return c;
};
const CameraController = ({ playerRef, controlsRef, isEditMode, focus = null, editFocus = null, dressFocus = false, interior = null }: { interior?: { x: number; z: number; s: number; fromBack?: boolean } | null, dressFocus?: boolean,  playerRef: React.RefObject<THREE.Group>, controlsRef: React.RefObject<any>, isEditMode?: boolean, focus?: CameraFocus, editFocus?: [number, number, number] | null }) => {
  const editGoal = useRef<THREE.Vector3 | null>(null);
  const editKey = editFocus ? editFocus.join(',') : '';
  useEffect(() => { editGoal.current = editFocus ? new THREE.Vector3(editFocus[0], 0.6, editFocus[2]) : null; }, [editKey]);
  // Dressing the character: glide in close to them once, sitting them in the visible top part of the screen.
  const dressGlide = useRef(false);
  useEffect(() => { dressGlide.current = dressFocus; }, [dressFocus]);
  const prevPos = useRef(new THREE.Vector3());
  const isInitialized = useRef(false);
  // A close-up glides in once when a focus starts (or changes), then leaves the camera alone:
  // it never snaps back, and the player can zoom or orbit freely from there.
  const glide = useRef(0);
  const glideTotal = useRef(GLIDE_TIME);
  const lastDrag = useRef(0);
  const underMin = useRef(0);
  // Resting in a tent: the view slips inside (just in from the door, looking at the bed), then glides back out.
  const inside = useRef<{ off: THREE.Vector3; fov: number; minD: number; maxD: number; settled: boolean; at: number } | null>(null);
  const leaving = useRef<{ off: THREE.Vector3; fov: number; minD: number; maxD: number } | null>(null);
  const focusKey = focus ? `${focus.point?.join(',') ?? 'p'}:${focus.dist}:${focus.elev ?? ''}` : '';
  const lastKey = useRef('');
  const hooked = useRef<any>(null);
  const catchUp = useRef(false);
  const savedHook = useRef<any>(null);
  // "시점 초기화" in settings: forget the saved zoom and snap back to the default view.
  useEffect(() => { const reset = () => { isInitialized.current = false; }; window.addEventListener('zc-camera-reset', reset); return () => window.removeEventListener('zc-camera-reset', reset); }, []);
  const plan = useRef<{ t0: THREE.Vector3; t1: THREE.Vector3; r0: number; r1: number; yaw0: number; yaw1: number; e0: number; e1: number } | null>(null);
  const tmpT = useMemo(() => new THREE.Vector3(), []);
  const tmpC = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, rawDt) => {
    // A slow frame (new models compiling when cooking starts, a phone hiccup) must not make the camera jump:
    // cap the step so the move just carries on smoothly afterwards.
    const dt = Math.min(rawDt, 1 / 30);
    if (!playerRef.current || !controlsRef.current) return;
    
    // In edit mode the player moves the view themselves; picking an item glides it into view,
    // a little above the screen centre so the catalog panel at the bottom doesn't cover it.
    // Wardrobe panel (outside decorate mode): hold the character facing us in the upper part of the screen,
    // above the panel, for as long as it is open.
    if (!isEditMode && dressFocus && controlsRef.current && playerRef.current) {
        const c = controlsRef.current;
        const narrow = state.size.width < 800;
        const p = playerRef.current.position;
        const ry = playerRef.current.rotation.y;
        const want = narrow ? 9.5 : 6.5;
        const goalT = tmpT.set(p.x, p.y + (narrow ? -0.55 : 0.4), p.z);
        const k = 1 - Math.exp(-dt * 3);
        c.target.lerp(goalT, k);
        const off = tmpC.copy(state.camera.position).sub(c.target).normalize();
        const front = new THREE.Vector3(Math.sin(ry), 0.42, Math.cos(ry)).normalize();
        off.lerp(front, k).normalize();
        const dist = THREE.MathUtils.lerp(state.camera.position.distanceTo(c.target), want, k);
        state.camera.position.copy(c.target).add(off.multiplyScalar(dist));
        return;
    }
    if (isEditMode) {
        const c = controlsRef.current;
        if (c && dressGlide.current && playerRef.current) {
            const narrow = state.size.width < 800;
            const p = playerRef.current.position;
            const want = narrow ? 8.2 : 5.8;
            const off = tmpC.copy(state.camera.position).sub(c.target);
            const dist = off.length();
            const fwd = off.clone().multiplyScalar(-1); fwd.y = 0; fwd.normalize();
            // Target a little below the character's chest so they appear above the bottom panel.
            const goalT = tmpT.set(p.x, p.y + (narrow ? -0.75 : 0.3), p.z).sub(fwd.multiplyScalar(narrow ? want * 0.05 : 0));
            const k = 1 - Math.exp(-dt * 3.5);
            c.target.lerp(goalT, k);
            const nd = THREE.MathUtils.lerp(dist, want, k);
            off.normalize();
            if (off.y < 0.42) { off.y = THREE.MathUtils.lerp(off.y, 0.45, k); off.normalize(); }
            state.camera.position.copy(c.target).add(off.multiplyScalar(nd));
            if (Math.abs(nd - want) < 0.05 && c.target.distanceTo(goalT) < 0.03) dressGlide.current = false;
            return;
        }
        const goal = editGoal.current;
        if (c && goal) {
            const fwd = tmpC.copy(c.target).sub(state.camera.position); fwd.y = 0;
            const dist = state.camera.position.distanceTo(c.target);
            const lift = state.size.width < 800 ? dist * 0.28 : dist * 0.08;
            tmpT.copy(goal).sub(fwd.normalize().multiplyScalar(lift));
            const k = 1 - Math.exp(-dt * 4);
            const step = tmpT.sub(c.target).multiplyScalar(k);
            c.target.add(step); state.camera.position.add(step);
            if (step.lengthSq() < 1e-6) editGoal.current = null;
        }
        return;
    }
    
    const controls = controlsRef.current;
    const currentPos = playerRef.current.position;
    if (import.meta.env.DEV) (window as any).__zcCam = { camera: state.camera, controls, scene: state.scene, three: THREE, gl: state.gl };
    if (!isInitialized.current) {
      prevPos.current.copy(currentPos);
      isInitialized.current = true;
      controls.target.set(currentPos.x, currentPos.y + 1, currentPos.z);
      // Start at the player's last zoom/tilt (saved whenever they finish a pinch or drag), default = 17 away, low angle.
      let saved = { d: 17, e: 0.33 };
      try { const v = JSON.parse(localStorage.getItem('zoey-cam') ?? 'null'); if (v && v.d > 0) saved = v; } catch { /* keep default */ }
      const d = THREE.MathUtils.clamp(saved.d, controls.minDistance ?? 5, controls.maxDistance ?? 30);
      state.camera.position.set(controls.target.x, controls.target.y + Math.sin(saved.e) * d, controls.target.z + Math.cos(saved.e) * d);
      if (savedHook.current !== controls) {
        savedHook.current = controls;
        controls.addEventListener('end', () => {
          const off = state.camera.position.clone().sub(controls.target), len = off.length();
          if (len > 4) localStorage.setItem('zoey-cam', JSON.stringify({ d: +len.toFixed(2), e: +Math.asin(off.y / len).toFixed(3) }));
        });
      }
      controls.update?.();
      return;
    }
    const cam = state.camera as THREE.PerspectiveCamera;
    if (interior) {
        if (!inside.current) { inside.current = { off: cam.position.clone().sub(controls.target), fov: cam.fov, minD: controls.minDistance, maxD: controls.maxDistance, settled: false, at: performance.now() }; leaving.current = null; }
        const k = 1 - Math.exp(-dt * 2.2), sc = interior.s;
        // Once the view has slipped in, hand it back: drag to look around, pinch to move closer or back,
        // kept inside the tent by a short distance range around the bed.
        if (inside.current.settled) {
            controls.enabled = true;
            controls.minDistance = 0.3 * sc;
            controls.maxDistance = 2.7 * sc;
            if (Math.abs(cam.fov - 74) > 0.05) { cam.fov = THREE.MathUtils.lerp(cam.fov, 74, k); cam.updateProjectionMatrix(); }
            prevPos.current.copy(currentPos);
            return;
        }
        controls.enabled = false;
        controls.minDistance = 0.05;
        // Sitting faces the door, so look from the back wall (her face, with the view out the door behind);
        // lying or asleep, look in from just inside the door toward the bed.
        if (interior.fromBack) { tmpC.set(interior.x - 0.35 * sc, 1.1 * sc, interior.z - 1.2 * sc); tmpT.set(interior.x + 0.05 * sc, 0.6 * sc, interior.z + 0.7 * sc); }
        else { tmpC.set(interior.x - 0.15 * sc, 1.15 * sc, interior.z + 1.45 * sc); tmpT.set(interior.x + 0.3 * sc, 0.5 * sc, interior.z - 0.55 * sc); }
        cam.position.lerp(tmpC, k); controls.target.lerp(tmpT, k);
        // Controls are off while gliding in, so they no longer aim the camera: aim it ourselves.
        cam.lookAt(controls.target);
        if (cam.position.distanceTo(tmpC) < 0.08 && controls.target.distanceTo(tmpT) < 0.08) inside.current.settled = true;
        if (Math.abs(cam.fov - 74) > 0.05) { cam.fov = THREE.MathUtils.lerp(cam.fov, 74, k); cam.updateProjectionMatrix(); }
        prevPos.current.copy(currentPos);
        return;
    }
    if (inside.current) {
        leaving.current = inside.current; inside.current = null;
        controls.enabled = true;
        controls.maxDistance = leaving.current.maxD;
        controls.target.set(currentPos.x, currentPos.y + 1, currentPos.z);
        prevPos.current.copy(currentPos);
    }
    if (leaving.current) {
        const L = leaving.current, k = 1 - Math.exp(-dt * 2.5);
        tmpC.copy(controls.target).add(L.off);
        cam.position.lerp(tmpC, k);
        cam.fov = THREE.MathUtils.lerp(cam.fov, L.fov, k); cam.updateProjectionMatrix();
        if (cam.position.distanceTo(tmpC) < 0.05) { cam.position.copy(tmpC); cam.fov = L.fov; cam.updateProjectionMatrix(); controls.minDistance = L.minD; leaving.current = null; }
    }
    // Any drag/pinch/wheel by the player cancels the glide right away.
    if (hooked.current !== controls) { hooked.current = controls; controls.addEventListener('start', () => { glide.current = 0; lastDrag.current = performance.now(); }); }
    if (focusKey !== lastKey.current) {
      lastKey.current = focusKey;
      glide.current = 0;
      if (focus && playerRef.current && !readComfort().comfort) {
        // Plan one short, eased move in spherical terms (no straight-line swoop through the scene).
        const p = playerRef.current;
        const endT = new THREE.Vector3(currentPos.x, currentPos.y + 0.95, currentPos.z);
        if (focus.point) endT.lerp(new THREE.Vector3(...focus.point), 0.5);
        const off = state.camera.position.clone().sub(controls.target);
        const r0 = off.length(), yaw0 = Math.atan2(off.x, off.z), e0 = Math.asin(THREE.MathUtils.clamp(off.y / (r0 || 1), -1, 1));
        // Swing round to the character's front (a little to one side, so whatever they hold — a pan, a plate —
        // stays in view), in one slow eased move. The longer the turn, the longer the glide, so it never whips.
        const front = p.rotation.y;
        const side = Math.atan2(Math.sin(yaw0 - front), Math.cos(yaw0 - front)) >= 0 ? 0.5 : -0.5;
        const want = front + side;
        const yaw1 = yaw0 + Math.atan2(Math.sin(want - yaw0), Math.cos(want - yaw0));
        const r1 = Math.max(focus.dist, r0 * 0.55);
        const e1 = THREE.MathUtils.lerp(e0, focus.elev ?? 0.32, 0.3);
        plan.current = { t0: controls.target.clone(), t1: endT, r0, r1, yaw0, yaw1, e0, e1 };
        glide.current = GLIDE_TIME + Math.abs(yaw1 - yaw0) * 0.9;
        glideTotal.current = glide.current;
      }
    }
    if (focus && glide.current > 0 && plan.current) {
      glide.current = Math.max(0, glide.current - dt);
      controls.minDistance = 1.2;
      const pl = plan.current, x = 1 - glide.current / (glideTotal.current || GLIDE_TIME);
      const k = x * x * x * (x * (x * 6 - 15) + 10); // smootherstep: gentle start and stop
      tmpT.lerpVectors(pl.t0, pl.t1, k);
      const r = THREE.MathUtils.lerp(pl.r0, pl.r1, k), yaw = THREE.MathUtils.lerp(pl.yaw0, pl.yaw1, k), e = THREE.MathUtils.lerp(pl.e0, pl.e1, k);
      controls.target.copy(tmpT);
      state.camera.position.set(Math.sin(yaw) * Math.cos(e), Math.sin(e), Math.cos(yaw) * Math.cos(e)).multiplyScalar(r).add(tmpT);
      prevPos.current.copy(currentPos);
      return;
    }
    // Comfort follow (accessibility guidance: no camera bob, no rigid snapping):
    // - horizontally the view trails the player slightly and eases in/out of walking instead of
    //   starting and stopping dead;
    // - vertically it only drifts slowly toward the player's height, so jumps, dance bounces and
    //   sways don't shake the whole screen.
    const comfort = readComfort();
    tmpT.set(currentPos.x, currentPos.y + 1, currentPos.z);
    // Diving down to (or coming up from) the deep: jump the view with the player (a fade covers it),
    // and keep the camera close under water so it stays inside the sea dome.
    if (Math.abs(tmpT.y - controls.target.y) > 8) {
        tmpC.copy(state.camera.position).sub(controls.target);
        const under = tmpT.y < -10;
        if (under) { const yaw = playerRef.current.rotation.y; tmpC.set(-Math.sin(yaw), 0, -Math.cos(yaw)).multiplyScalar(2.8); tmpC.y = -0.6; }
        else { tmpC.y = 0; tmpC.setLength(12); tmpC.y = 4.2; }
        controls.target.copy(tmpT); state.camera.position.copy(tmpT).add(tmpC);
        if (under) keepUnderwater(state.camera.position);
        prevPos.current.copy(currentPos);
        return;
    }
    const under = currentPos.y < -10;
    controls.maxDistance = under ? 6 : (state.size.width < 800 ? 44 : 32);
    // Under water the view may look up at the swimmer from below; on the island it stays above the ground.
    controls.maxPolarAngle = under ? Math.PI / 2 + 0.35 : Math.PI / 2 - 0.1;
    // Snorkelling / diving: an underwater action-cam that rides just behind the swimmer, easing (never snapping)
    // round to their heading. A drag by the player pauses it for a few seconds.
    if (under) { if (!underMin.current) underMin.current = controls.minDistance; controls.minDistance = 1.2; }
    else if (underMin.current) { controls.minDistance = underMin.current; underMin.current = 0; }
    if (under && performance.now() - lastDrag.current > 3500) {
        const yaw = playerRef.current.rotation.y;
        const fx = Math.sin(yaw), fz = Math.cos(yaw);
        const k = 1 - Math.exp(-dt * 1.6);
        // 0 = down by the reef (diving), 1 = floating at the surface (snorkelling).
        const s = THREE.MathUtils.clamp((currentPos.y - DEEP_Y) / (SNORKEL_Y - DEEP_Y), 0, 1);
        // Snorkelling: the camera sits a little below the swimmer, so you see them against the bright
        // surface with the reef spread out ahead. Diving: just behind and above the diver.
        const ahead = THREE.MathUtils.lerp(0.6, 1.4, s), back = THREE.MathUtils.lerp(2.6, 2.9, s);
        tmpT.set(currentPos.x + fx * ahead, currentPos.y + THREE.MathUtils.lerp(0.55, -0.45, s), currentPos.z + fz * ahead);
        controls.target.lerp(tmpT, k);
        tmpC.set(currentPos.x - fx * back, currentPos.y + THREE.MathUtils.lerp(1.0, -0.55, s), currentPos.z - fz * back);
        state.camera.position.lerp(tmpC, k);
        keepUnderwater(state.camera.position);
        prevPos.current.copy(currentPos);
        return;
    }
    const gap = Math.hypot(tmpT.x - controls.target.x, tmpT.z - controls.target.z);
    const lambda = gap > 6 ? 2.5 : comfort.comfort ? 4.5 : 7;
    const kxz = 1 - Math.exp(-dt * lambda);
    const ky = 1 - Math.exp(-dt * (comfort.comfort ? 0.6 : 1.2));
    const nx = controls.target.x + (tmpT.x - controls.target.x) * kxz;
    const nz = controls.target.z + (tmpT.z - controls.target.z) * kxz;
    const ny = controls.target.y + (tmpT.y - controls.target.y) * ky;
    tmpC.set(nx - controls.target.x, ny - controls.target.y, nz - controls.target.z);
    if (tmpC.lengthSq() > 1e-10) { controls.target.add(tmpC); state.camera.position.add(tmpC); }
    if (under) keepUnderwater(state.camera.position);
    prevPos.current.copy(currentPos);
  });
  return null;
};

/** Under water the camera never pokes up through the surface, however the player zooms or orbits. */
const UNDER_CAM_MAX_Y = DIVE_Y + DIVE_DEPTH - 0.2;
const keepUnderwater = (p: THREE.Vector3) => { if (p.y > UNDER_CAM_MAX_Y) p.y = UNDER_CAM_MAX_Y; };

// --- Avatar Component ---
/** An otter floating on its back near the shore, bobbing and paddling its paws. */
const OTTER_LINES = ['꺄르르! 🦦', '조개 깨는 중이야 🐚', '같이 둥둥 떠다닐래?', '오늘 물 온도 딱 좋아~', '손 꼭 잡고 자면 안 떠내려가!'];
const SeaOtter = ({ angle }: { angle: number }) => {
    const root = useRef<THREE.Group>(null);
    const paws = useRef<THREE.Mesh[]>([]);
    const [say, setSay] = useState<string | null>(null);
    const reactUntil = useRef(0);
    useEffect(() => { if (!say) return; const t = window.setTimeout(() => setSay(null), 2600); return () => window.clearTimeout(t); }, [say]);
    useFrame(({ clock }) => {
        if (!root.current) return;
        const t = clock.elapsedTime;
        const reacting = performance.now() < reactUntil.current;
        const a = angle + Math.sin(t * 0.05) * 0.12;
        const r = ISLAND_RADIUS + 2.6;
        root.current.position.set(Math.cos(a) * r, -0.5 + Math.sin(t * 1.3) * 0.04 + (reacting ? Math.abs(Math.sin(t * 8)) * 0.12 : 0), Math.sin(a) * r);
        // Tapped: a happy spin in the water while clapping its paws.
        root.current.rotation.set(0, -a + Math.sin(t * 0.3) * 0.4 + (reacting ? (t * 6) % (Math.PI * 2) : 0), Math.sin(t * 1.3) * 0.08);
        paws.current.forEach((p, i) => { p.position.y = 0.12 + Math.abs(Math.sin(t * (reacting ? 14 : 3) + i)) * (reacting ? 0.08 : 0.04); p.position.x = (i ? 0.08 : -0.08) * (reacting ? 0.5 + Math.abs(Math.sin(t * 14)) * 0.5 : 1); });
    });
    const onTap = (e: any) => {
        e.stopPropagation();
        reactUntil.current = performance.now() + 1800;
        setSay(OTTER_LINES[Math.floor(Math.random() * OTTER_LINES.length)]);
    };
    return <group ref={root} onClick={onTap} onPointerDown={(e: any) => e.stopPropagation()}>
        {/* Generous invisible hit area so the small otter is easy to tap */}
        <mesh visible={false}><sphereGeometry args={[0.6, 8, 6]} /></mesh>
        <mesh scale={[0.18, 0.12, 0.38]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#7a5638" /></mesh>
        <mesh position={[0, 0.06, 0.05]} scale={[0.13, 0.06, 0.22]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#c9a581" /></mesh>
        <mesh position={[0, 0.06, 0.42]}><sphereGeometry args={[0.13, 14, 10]} /><meshStandardMaterial color="#8a6646" /></mesh>
        <mesh position={[0, 0.12, 0.48]} scale={[1, 0.7, 0.8]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#e3cdb0" /></mesh>
        {[-0.05, 0.05].map(x => <mesh key={x} position={[x, 0.17, 0.44]}><sphereGeometry args={[0.016, 6, 4]} /><meshBasicMaterial color="#1b1410" /></mesh>)}
        <mesh position={[0, 0.16, 0.53]}><sphereGeometry args={[0.018, 6, 4]} /><meshBasicMaterial color="#2b1d15" /></mesh>
        {[-0.08, 0.08].map((x, i) => <mesh key={x} ref={el => { if (el) paws.current[i] = el; }} position={[x, 0.12, 0.24]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color="#6a4a30" /></mesh>)}
        <mesh position={[0, 0.15, 0.2]} rotation={[-0.4, 0, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.06, 10, 6]} /><meshStandardMaterial color="#f2c9c0" /></mesh>
        <mesh position={[0, 0, -0.45]} scale={[0.06, 0.04, 0.2]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#6a4a30" /></mesh>
        {say && <Html center position={[0, 0.75, 0]} zIndexRange={[25, 20]}><div className="otter-bubble">{say}</div></Html>}
    </group>;
};

/** Two dolphins leaping in long arcs far offshore. */
const Dolphins = () => {
    const pods = useRef<THREE.Group[]>([]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        pods.current.forEach((d, i) => {
            const cycle = 6 + i * 1.5;
            const local = (t + i * 0.6) % cycle;
            const leap = local < 1.6 ? local / 1.6 : -1;
            d.visible = leap >= 0;
            if (leap < 0) return;
            const base = 2.2 + Math.floor((t + i * 0.6) / cycle) * 0.5 + i * 0.25;
            const a = base + leap * 0.08;
            const r = 38 + i * 1.5;
            d.position.set(Math.cos(a) * r, -0.6 + Math.sin(leap * Math.PI) * 2.2, Math.sin(a) * r);
            d.rotation.set(0, -a, 0);
            d.rotateZ((0.5 - leap) * 2.2);
        });
    });
    return <group>{[0, 1].map(i => <group key={i} ref={el => { if (el) pods.current[i] = el; }} scale={1.6}>
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[0.22, 0.75, 0.22]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#6f8fa6" /></mesh>
        <mesh position={[0, -0.08, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.17, 0.6, 0.18]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#dfe8ee" /></mesh>
        <mesh position={[0.78, -0.02, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.07, 0.22, 8]} /><meshStandardMaterial color="#6f8fa6" /></mesh>
        <mesh position={[0.05, 0.27, 0]} rotation={[0, 0, -0.5]}><coneGeometry args={[0.09, 0.3, 4]} /><meshStandardMaterial color="#5f7f96" /></mesh>
        <mesh position={[-0.78, 0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.12, 0.35, 0.04]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#5f7f96" /></mesh>
    </group>)}</group>;
};

let swimExitAt = 0;
const SHELL_RESPAWN_MS = 90_000;
const BEACH_SHELL_SLOTS = Array.from({ length: 7 }, (_, i) => {
    const a = i * 0.9 + 0.3;
    const r = ISLAND_RADIUS - 1.6 - (i % 3) * 0.5;
    return { id: `s${i}`, kind: i % 3, position: [Math.cos(a) * r, 0.03, Math.sin(a) * r] as [number, number, number], rot: i * 1.3 };
});

/** Conches, scallops and spiral shells on the sand; tap one to pick up a 🐚 shell piece. */
const BeachShells = ({ taken, disabled, onCollect }: { taken?: Record<string, number>; disabled: boolean; onCollect: (slot: string) => void }) => {
    const [now, setNow] = useState(Date.now());
    useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 5000); return () => window.clearInterval(timer); }, []);
    return <group>{BEACH_SHELL_SLOTS.filter(s => !taken?.[s.id] || now - taken[s.id] > SHELL_RESPAWN_MS).map(s => <group key={s.id} position={getGroundedPosition(s.position)} rotation={[0, s.rot, 0]}
        onClick={e => { if (disabled) return; e.stopPropagation(); onCollect(s.id); }}
        onPointerOver={() => { if (!disabled) document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
        {/* Generous invisible hit area so small shells are easy to tap. */}
        <mesh visible={false}><sphereGeometry args={[0.45, 8, 6]} /></mesh>
        {s.kind === 0 && <group rotation={[0, 0, Math.PI / 2.4]}>
            <mesh><coneGeometry args={[0.1, 0.3, 10]} /><meshStandardMaterial color="#f6c9a8" /></mesh>
            <mesh position={[0, -0.14, 0]}><sphereGeometry args={[0.1, 10, 8]} /><meshStandardMaterial color="#f9e0cc" /></mesh>
        </group>}
        {s.kind === 1 && <mesh rotation={[-Math.PI / 2 + 0.2, 0, 0]} scale={[1, 1, 0.35]}><sphereGeometry args={[0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ffb7b0" side={THREE.DoubleSide} /></mesh>}
        {s.kind === 2 && <group>
            <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.08, 0.04, 8, 16]} /><meshStandardMaterial color="#e9d6f0" /></mesh>
            <mesh position={[0, 0.06, 0]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#f4e8f7" /></mesh>
        </group>}
    </group>)}</group>;
};

type FishSpecies = 'clown' | 'tang' | 'yellow';
/** Small stylised reef fish built from primitives. Faces +x. */
const ReefFish = ({ species }: { species: FishSpecies }) => {
    if (species === 'clown') return <group>
        <mesh scale={[0.2, 0.11, 0.07]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#ff7a1a" /></mesh>
        {[0.1, -0.02, -0.13].map(x => <mesh key={x} position={[x, 0, 0]} scale={[0.025, 0.105, 0.072]}><sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
        <mesh position={[-0.21, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.08, 0.1, 4]} /><meshStandardMaterial color="#ff7a1a" /></mesh>
        <mesh position={[0.15, 0.03, 0.05]}><sphereGeometry args={[0.014, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>
    </group>;
    if (species === 'tang') return <group>
        <mesh scale={[0.22, 0.14, 0.06]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#2f6fe0" /></mesh>
        <mesh position={[0.02, 0.03, 0]} scale={[0.15, 0.05, 0.062]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color="#14295e" /></mesh>
        <mesh position={[-0.24, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.09, 0.1, 4]} /><meshStandardMaterial color="#ffd23f" /></mesh>
        <mesh position={[0.17, 0.03, 0.045]}><sphereGeometry args={[0.014, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>
    </group>;
    return <group>
        <mesh scale={[0.14, 0.12, 0.05]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#ffe14d" /></mesh>
        <mesh position={[-0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.07, 0.08, 4]} /><meshStandardMaterial color="#ffe14d" /></mesh>
        <mesh position={[0.1, 0.03, 0.04]}><sphereGeometry args={[0.012, 6, 4]} /><meshBasicMaterial color="#111" /></mesh>
    </group>;
};

/** Schools of reef fish circling the island just under the clear lagoon surface. */
const TropicalFishSchools = () => {
    const schools = useMemo(() => [
        // Toy-style reef fish (components/SeaToys.tsx)
        { species: 'stripe' as ToyFishVariant, radius: 27.2, speed: 0.06, phase: 0.2, depth: -0.85, count: 4 },
        { species: 'discus' as ToyFishVariant, radius: 28.6, speed: -0.05, phase: 2.1, depth: -0.95, count: 3 },
        { species: 'butterfly' as ToyFishVariant, radius: 30, speed: 0.04, phase: 4, depth: -0.9, count: 4 },
        { species: 'heart' as ToyFishVariant, radius: 29.2, speed: -0.07, phase: 5.2, depth: -0.8, count: 5 },
        { species: 'needle' as ToyFishVariant, radius: 31.4, speed: 0.08, phase: 1.3, depth: -0.75, count: 2 },
        { species: 'puffer' as ToyFishVariant, radius: 27.6, speed: -0.03, phase: 3.3, depth: -0.95, count: 2 },
    ], []);
    const fish = useRef<THREE.Group[][]>([]);
    useFrame(({ clock }) => {
        const t = clock.elapsedTime;
        schools.forEach((sc, si) => {
            (fish.current[si] ?? []).forEach((g, i) => {
                if (!g) return;
                const a = t * sc.speed + sc.phase - Math.sign(sc.speed) * i * 0.035;
                const r = sc.radius + Math.sin(t * 0.5 + i * 1.7) * 0.5 + (i % 2 ? 0.35 : -0.25);
                g.position.set(Math.cos(a) * r, sc.depth + Math.sin(t * 1.1 + i) * 0.06 + (i % 3) * 0.05, Math.sin(a) * r);
                // Point the +x nose along the travel tangent and wiggle the tail.
                g.rotation.set(0, -a + (sc.speed > 0 ? -Math.PI / 2 : Math.PI / 2), 0);
                g.rotateY(Math.sin(t * 9 + i) * 0.15);
            });
        });
    });
    return <group>{schools.map((sc, si) => Array.from({ length: sc.count }, (_, i) => <group key={`${si}-${i}`} scale={1.6} ref={el => { if (!fish.current[si]) fish.current[si] = []; if (el) fish.current[si][i] = el; }}>
        <ToyFish variant={sc.species} />
    </group>))}</group>;
};

/** Sandy lagoon floor so the clearer water shows a shallow, emerald shelf around the island. */
const Seabed = ({ topColor, map, bump }: { topColor: string; map?: THREE.Texture; bump?: THREE.Texture }) => (
    <group>
        <BeachSlope topColor={topColor} map={map} bump={bump} />
        <SeabedCaustics />
    </group>
);

/** A sea turtle gliding just under the surface. Orbits the island, or follows `followRef` when given. */
const SeaTurtle = ({ orbit, followRef, scale = 1 }: { orbit: { radius: number; speed: number; phase: number }; followRef?: React.RefObject<THREE.Group>; scale?: number }) => {
    const root = useRef<THREE.Group>(null);
    const flippers = useRef<THREE.Mesh[]>([]);
    useFrame(({ clock }) => {
        if (!root.current) return;
        const t = clock.elapsedTime;
        const a = t * orbit.speed + orbit.phase;
        const cx = followRef?.current?.position.x ?? 0;
        const cz = followRef?.current?.position.z ?? 0;
        root.current.position.set(cx + Math.cos(a) * orbit.radius, -0.82 + Math.sin(t * 0.7) * 0.06, cz + Math.sin(a) * orbit.radius);
        // Face along the direction of travel (counter-clockwise tangent).
        root.current.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)) + (orbit.speed > 0 ? 0 : Math.PI), Math.sin(t * 0.7) * 0.06);
        const stroke = Math.sin(t * 2.2);
        flippers.current.forEach((f, i) => {
            const front = i < 2;
            const side = i % 2 ? -1 : 1;
            f.rotation.set(0, side * (front ? 0.5 + stroke * 0.45 : 0.3 - stroke * 0.25), side * stroke * 0.25);
        });
    });
    const flipperDefs: Array<[number, number, number, number[]]> = [
        [0.3, 0, 0.22, [0.32, 0.04, 0.13]], [-0.3, 0, 0.22, [0.32, 0.04, 0.13]],
        [0.2, 0, -0.28, [0.16, 0.04, 0.1]], [-0.2, 0, -0.28, [0.16, 0.04, 0.1]],
    ];
    return <group ref={root} scale={scale}>
        <mesh scale={[0.38, 0.13, 0.48]}><sphereGeometry args={[1, 18, 12]} /><meshStandardMaterial color="#5d7a3a" roughness={0.7} /></mesh>
        {[[0, 0.1, 0.12], [0.15, 0.08, -0.05], [-0.15, 0.08, -0.05], [0, 0.1, -0.2]].map((p, i) => <mesh key={i} position={p as [number, number, number]} scale={[0.12, 0.04, 0.12]}><sphereGeometry args={[1, 6, 4]} /><meshStandardMaterial color="#8b9e4f" /></mesh>)}
        <mesh position={[0, -0.02, 0.56]} scale={[0.12, 0.1, 0.14]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#a3b47a" /></mesh>
        {[-0.05, 0.05].map(x => <mesh key={x} position={[x, 0.03, 0.66]}><sphereGeometry args={[0.018, 6, 4]} /><meshBasicMaterial color="#1d241b" /></mesh>)}
        {flipperDefs.map(([x, y, z, size], i) => <mesh key={i} ref={el => { if (el) flippers.current[i] = el; }} position={[x, y, z]}>
            <boxGeometry args={[size[0], size[1], size[2]]} /><meshStandardMaterial color="#a3b47a" />
        </mesh>)}
    </group>;
};

/** Ripples, snorkel bubbles and a few leaping fish around the snorkelling avatar. */
const SnorkelEffects = ({ playerRef, snorkel = true }: { playerRef: React.RefObject<THREE.Group>; snorkel?: boolean }) => {
    const root = useRef<THREE.Group>(null);
    const ripples = useRef<THREE.Mesh[]>([]);
    const bubbles = useRef<THREE.Mesh[]>([]);
    const fish = useRef<THREE.Group[]>([]);
    useFrame(({ clock }) => {
        if (!root.current || !playerRef.current) return;
        const p = playerRef.current.position;
        root.current.position.set(p.x, -0.48, p.z);
        const t = clock.elapsedTime;
        ripples.current.forEach((m, i) => {
            const phase = (t * 0.45 + i / 3) % 1;
            m.scale.setScalar(0.5 + phase * 1.6);
            (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.55;
        });
        // Snorkel tip sits behind the head, which points along the swimming direction.
        const yaw = playerRef.current.rotation.y;
        const tipX = Math.sin(yaw) * 0.55, tipZ = Math.cos(yaw) * 0.55;
        bubbles.current.forEach((m, i) => {
            const phase = (t * 0.8 + i / 5) % 1;
            m.position.set(tipX + Math.sin(i * 3 + t) * 0.05, 0.2 + phase * 0.5, tipZ + Math.cos(i * 2 + t) * 0.05);
            m.scale.setScalar(0.03 + phase * 0.03);
            (m.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.8;
        });
        fish.current.forEach((g, i) => {
            const cycle = 3.2 + i * 0.7;
            const phase = ((t + i * 1.3) % cycle) / cycle;
            const leap = phase < 0.35 ? phase / 0.35 : -1;
            const angle = i * 2.1 + Math.floor((t + i * 1.3) / cycle) * 1.7;
            const r = 1.4 + i * 0.35;
            g.visible = leap >= 0;
            if (leap < 0) return;
            g.position.set(Math.cos(angle) * r + leap * 0.6 * Math.cos(angle + 1.57), Math.sin(leap * Math.PI) * 0.45, Math.sin(angle) * r + leap * 0.6 * Math.sin(angle + 1.57));
            g.rotation.set(0, -angle, (0.5 - leap) * 1.6);
        });
    });
    const fishColors = ['#ff8f4a', '#ffd84a', '#5ec8e0'];
    return <group ref={root}>
        {[0, 1, 2].map(i => <mesh key={`r${i}`} ref={el => { if (el) ripples.current[i] = el; }} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.55, 0.62, 32]} /><meshBasicMaterial color="#ffffff" transparent depthWrite={false} /></mesh>)}
        {snorkel && [0, 1, 2, 3, 4].map(i => <mesh key={`b${i}`} ref={el => { if (el) bubbles.current[i] = el; }}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#e8fbff" transparent depthWrite={false} /></mesh>)}
        {fishColors.map((c, i) => <group key={`f${i}`} ref={el => { if (el) fish.current[i] = el; }}>
            <mesh scale={[0.16, 0.09, 0.05]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={c} /></mesh>
            <mesh position={[-0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.07, 0.1, 4]} /><meshStandardMaterial color={c} /></mesh>
        </group>)}
    </group>;
};

/** Thin scarf wrapped once around the neck, tied at the front-left with two tails hanging down. */
const ThinScarf = ({ color }: { color: string }) => (
    <group>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.18, 0.95, 1]}><torusGeometry args={[0.125, 0.026, 10, 28]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0.06, -0.01, 0.13]} scale={[1.1, 0.9, 0.8]}><sphereGeometry args={[0.03, 10, 8]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0.075, -0.16, 0.135]} rotation={[0.08, 0, 0.12]}><boxGeometry args={[0.05, 0.27, 0.012]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0.025, -0.12, 0.145]} rotation={[0.1, 0, -0.1]}><boxGeometry args={[0.045, 0.2, 0.012]} /><meshToonMaterial color={color} /></mesh>
        {[0.06, 0.075, 0.09].map(x => <mesh key={x} position={[x + 0.02, -0.3, 0.147]}><boxGeometry args={[0.006, 0.025, 0.004]} /><meshToonMaterial color={color} /></mesh>)}
    </group>
);

/**
 * Campfire skewer: 4 marshmallows, 3 garaetteok pieces, a foil-wrapped sweet potato, or salmon chunks.
 * While roasting the food slowly browns (raw → done); `done` draws it already cooked for eating.
 * Drawn hanging down from the hand (stick along -y).
 */
const ROAST_FOODS: Record<string, { raw: string; done: string }> = {
    marshmallow: { raw: '#fffaf0', done: '#c98a3d' },
    tteok: { raw: '#fbf7ee', done: '#e0b060' },
    sweet_potato: { raw: '#c9ced2', done: '#a9adb1' },
    salmon: { raw: '#ff9f80', done: '#e9874f' },
};
const RoastSkewer = ({ food, done = false }: { food: string; done?: boolean }) => {
    const mats = useRef<THREE.MeshStandardMaterial[]>([]);
    const start = useRef(performance.now());
    const spec = ROAST_FOODS[food] ?? ROAST_FOODS.marshmallow;
    const raw = useMemo(() => new THREE.Color(spec.raw), [spec]);
    const cooked = useMemo(() => new THREE.Color(spec.done), [spec]);
    useEffect(() => { start.current = performance.now(); }, [food]);
    useFrame(() => {
        const k = done ? 1 : Math.min(1, (performance.now() - start.current) / 9000);
        mats.current.forEach(m => m?.color.copy(raw).lerp(cooked, k));
    });
    const mat = (i: number, rough = 0.6) => <meshStandardMaterial ref={(el: THREE.MeshStandardMaterial | null) => { if (el) mats.current[i] = el; }} color={done ? spec.done : spec.raw} roughness={rough} />;
    const len = done ? 0.36 : 0.62;
    return <group>
        <mesh position={[0, -len / 2, 0]}><cylinderGeometry args={[0.007, 0.009, len, 6]} /><meshStandardMaterial color="#a77b4f" /></mesh>
        {food === 'marshmallow' && [0, 1, 2, 3].map(i => <mesh key={i} position={[0, -len + 0.03 + i * 0.065, 0]}><cylinderGeometry args={[0.03, 0.03, 0.055, 12]} />{mat(i)}</mesh>)}
        {food === 'tteok' && [0, 1, 2].map(i => <mesh key={i} position={[0, -len + 0.05 + i * 0.09, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.026, 0.026, 0.12, 12]} />{mat(i, 0.4)}</mesh>)}
        {food === 'sweet_potato' && <group position={[0, -len + 0.08, 0]}>
            {/* Foil wrap, peeled open at the top to show the golden inside */}
            <mesh scale={[1, 1.6, 1]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial ref={(el: THREE.MeshStandardMaterial | null) => { if (el) mats.current[0] = el; }} color={spec.raw} metalness={0.7} roughness={0.35} /></mesh>
            {done && <mesh position={[0, 0.07, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.045, 12, 8]} /><meshStandardMaterial color="#f2b33d" /></mesh>}
            {done && <mesh position={[0, 0.05, 0]}><torusGeometry args={[0.045, 0.01, 6, 14]} /><meshStandardMaterial color="#8a3a5a" /></mesh>}
        </group>}
        {food === 'salmon' && <>
            {[0, 1, 2].map(i => <mesh key={i} position={[0, -len + 0.04 + i * 0.075, 0]} rotation={[0, i * 0.5, 0]}><boxGeometry args={[0.06, 0.055, 0.05]} />{mat(i, 0.5)}</mesh>)}
            {[0, 1, 2].map(i => <mesh key={`s${i}`} position={[0.031, -len + 0.04 + i * 0.075, 0]}><boxGeometry args={[0.002, 0.05, 0.045]} /><meshStandardMaterial color="#fff3e6" /></mesh>)}
            <mesh position={[0, -len + 0.25, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.012, 12]} /><meshStandardMaterial color="#f7e04a" /></mesh>
        </>}
    </group>;
};

/** "z z Z" drifting up from a sleeping head. */
const SleepyZs = () => {
    const zs = useRef<THREE.Group[]>([]);
    useFrame(({ clock }) => {
        zs.current.forEach((g, i) => {
            if (!g) return;
            const phase = (clock.elapsedTime * 0.35 + i / 3) % 1;
            g.position.set(0.18 + phase * 0.15, 0.3 + phase * 0.45, 0);
            g.scale.setScalar(0.6 + phase * 0.6);
            g.visible = phase < 0.9;
        });
    });
    return <group>{[0, 1, 2].map(i => <group key={i} ref={el => { if (el) zs.current[i] = el; }}><Billboard><Text fontSize={0.13} color="#ffffff" fontWeight={800}>Z</Text></Billboard></group>)}</group>;
};

/**
 * Takes a real photo at the photo zone: just before the job ends, renders the scene once from the
 * booth's tripod camera, crops it to a 4:5 polaroid with a caption, and hands back a small JPEG.
 * Rendering and reading the canvas happen in the same frame, so the player's view never flickers.
 */
const PhotoCapture = ({ job, booth, onCapture, onFlash }: { job: { startedAt: number; finishAt: number }; booth: GameItem; onCapture: (src: string) => void; onFlash: () => void }) => {
    const { gl, scene, size } = useThree();
    const done = useRef<number | null>(null);
    const cam = useMemo(() => new THREE.PerspectiveCamera(38, 1, 0.1, 200), []);
    useFrame(() => {
        if (done.current === job.startedAt || Date.now() < job.finishAt - 450) return;
        done.current = job.startedAt;
        const a = booth.rotation[1];
        const fx = Math.sin(a), fz = Math.cos(a);
        const ground = getIslandSurfaceY(booth.position[0], booth.position[2]);
        cam.aspect = size.width / size.height;
        cam.position.set(booth.position[0] + fx * 3, ground + 1.15, booth.position[2] + fz * 3);
        cam.lookAt(booth.position[0] + fx * 0.35, ground + 0.95, booth.position[2] + fz * 0.35);
        cam.updateProjectionMatrix();
        gl.render(scene, cam);
        try {
            const src = gl.domElement;
            const W = 360, H = 450, pad = 18, bottom = 70;
            const out = document.createElement('canvas');
            out.width = W; out.height = H;
            const ctx = out.getContext('2d')!;
            ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, W, H);
            // Centre-crop the render into the polaroid window.
            const winW = W - pad * 2, winH = H - pad - bottom;
            const scale = Math.max(winW / src.width, winH / src.height);
            const sw = winW / scale, sh = winH / scale;
            ctx.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, pad, pad, winW, winH);
            ctx.fillStyle = '#c0392b'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText(booth.itemId === 'photo_zone' ? 'Merry Christmas' : '마이마이섬', W / 2, H - 38);
            ctx.fillStyle = '#7f8c8d'; ctx.font = '13px sans-serif';
            ctx.fillText(`마이마이섬 · ${new Date().toLocaleDateString('ko-KR')}`, W / 2, H - 16);
            onCapture(out.toDataURL('image/jpeg', 0.82));
        } catch (error) { console.error('Photo capture failed', error); }
        onFlash();
    });
    return null;
};

/** Water falling over the player from the shower head. */
const ShowerDrops = ({ playerRef }: { playerRef: React.RefObject<THREE.Group> }) => {
    const root = useRef<THREE.Group>(null);
    const drops = useRef<THREE.Mesh[]>([]);
    const seeds = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: Math.cos(i * 2.4) * 0.22 * ((i % 5) / 5 + 0.2), z: Math.sin(i * 2.4) * 0.22 * ((i % 5) / 5 + 0.2), s: 1.6 + (i % 3) * 0.3, o: i / 26 })), []);
    useFrame(({ clock }) => {
        if (!root.current || !playerRef.current) return;
        root.current.position.copy(playerRef.current.position);
        drops.current.forEach((m, i) => { if (!m) return; const d = seeds[i]; const p = (clock.elapsedTime * d.s + d.o) % 1; m.position.set(d.x, 2.1 - p * 2.1, d.z); });
    });
    return <group ref={root}>{seeds.map((_, i) => <mesh key={i} ref={el => { if (el) drops.current[i] = el; }}><cylinderGeometry args={[0.006, 0.006, 0.09, 4]} /><meshBasicMaterial color="#bfe9ff" transparent opacity={0.8} /></mesh>)}</group>;
};

/** Three hatchlings crawling from the player's feet toward the sea, over and over. */
/** Foam on the head (hair wash), sugar sparkles (scrub) or coloured gel bubbles (shower) around the player. */
const SelfCareSuds = ({ playerRef, course }: { playerRef: React.RefObject<THREE.Group>; course: string }) => {
    const root = useRef<THREE.Group>(null);
    const bits = useRef<THREE.Mesh[]>([]);
    const color = SELFCARE_COLORS[course] ?? '#ffffff';
    const seeds = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ a: i * 2.4, r: 0.12 + (i % 4) * 0.05, s: 0.3 + (i % 5) * 0.1, o: i / 16 })), []);
    useFrame(({ clock }) => {
        if (!root.current || !playerRef.current) return;
        root.current.position.copy(playerRef.current.position);
        const t = clock.elapsedTime;
        bits.current.forEach((m, i) => {
            if (!m) return;
            const d = seeds[i];
            if (course === 'hair') {
                // Foam cap on the head, wobbling while scrubbing.
                const ang = d.a + Math.sin(t * 6 + i) * 0.1;
                m.position.set(Math.cos(ang) * 0.14, 1.3 + (i % 3) * 0.05 + Math.sin(t * 9 + i) * 0.01, Math.sin(ang) * 0.14);
                m.scale.setScalar(i < 11 ? 1 : 0.5 + ((t * d.s + d.o) % 1));
            } else {
                // Bubbles drift up and away around the body.
                const p = (t * d.s + d.o) % 1;
                m.position.set(Math.cos(d.a + t * 0.5) * (0.25 + p * 0.2), 0.4 + p * 1.1, Math.sin(d.a + t * 0.5) * (0.25 + p * 0.2));
                m.scale.setScalar(course === 'scrub' ? 0.35 : (1 - p) * 0.8 + 0.3);
            }
        });
    });
    return <group ref={root}>{seeds.map((_, i) => <mesh key={i} ref={el => { if (el) bits.current[i] = el; }}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color={course === 'hair' ? '#ffffff' : color} transparent opacity={course === 'hair' ? 0.95 : 0.6} roughness={course === 'scrub' ? 0.2 : 0.9} emissive={course === 'scrub' ? '#ffffff' : '#000000'} emissiveIntensity={course === 'scrub' ? 0.4 : 0} />
    </mesh>)}</group>;
};

const BabyTurtles = ({ playerRef }: { playerRef: React.RefObject<THREE.Group> }) => {
    const babies = useRef<THREE.Group[]>([]);
    useFrame(({ clock }) => {
        const p = playerRef.current;
        if (!p) return;
        const len = Math.hypot(p.position.x, p.position.z) || 1;
        const ox = p.position.x / len, oz = p.position.z / len;
        babies.current.forEach((g, i) => {
            if (!g) return;
            const t = ((clock.elapsedTime * 0.18) + i / 3) % 1;
            const side = (i - 1) * 0.35;
            g.position.set(p.position.x + ox * (0.4 + t * 3) - oz * side, getIslandSurfaceY(p.position.x, p.position.z) + 0.03 - Math.max(0, t - 0.8) * 2, p.position.z + oz * (0.4 + t * 3) + ox * side);
            g.rotation.y = Math.atan2(ox, oz);
            g.children.forEach((c, k) => { if (k > 1) c.rotation.y = Math.sin(clock.elapsedTime * 10 + k) * 0.5; });
            g.visible = t < 0.95;
        });
    });
    return <group>{[0, 1, 2].map(i => <group key={i} ref={el => { if (el) babies.current[i] = el; }} scale={0.35}>
        <mesh position={[0, 0.08, 0]} scale={[1, 0.5, 1.2]}><sphereGeometry args={[0.18, 12, 8]} /><meshStandardMaterial color="#5f7a3e" /></mesh>
        <mesh position={[0, 0.07, 0.25]}><sphereGeometry args={[0.07, 10, 8]} /><meshStandardMaterial color="#8a9a5a" /></mesh>
        {[[0.16, 0.12], [-0.16, 0.12], [0.13, -0.15], [-0.13, -0.15]].map(([x, z], k) => <mesh key={k} position={[x, 0.04, z]} scale={[1.6, 0.3, 0.7]}><sphereGeometry args={[0.05, 6, 4]} /><meshStandardMaterial color="#8a9a5a" /></mesh>)}
    </group>)}</group>;
};

/** ♪ ♫ notes drifting up from the player while music plays. */
const MusicNotes = ({ playerRef }: { playerRef: React.RefObject<THREE.Group> }) => {
    const root = useRef<THREE.Group>(null);
    const notes = useRef<THREE.Group[]>([]);
    useFrame(({ clock }) => {
        if (!root.current || !playerRef.current) return;
        root.current.position.copy(playerRef.current.position);
        notes.current.forEach((g, i) => {
            if (!g) return;
            const p = (clock.elapsedTime * 0.4 + i / 4) % 1;
            g.position.set(Math.sin(i * 2.3 + p * 4) * 0.45, 1.3 + p * 1.0, Math.cos(i * 1.7) * 0.3);
            g.scale.setScalar(0.7 + p * 0.5);
            g.visible = p < 0.92;
        });
    });
    return <group ref={root}>{[0, 1, 2, 3].map(i => <group key={i} ref={el => { if (el) notes.current[i] = el; }}><Billboard><Text fontSize={0.16} color={['#ff7aa2', '#5ab4ff', '#ffb347', '#7dd87d'][i]} >{i % 2 ? '♫' : '♪'}</Text></Billboard></group>)}</group>;
};

/** Ukulele voicings (G4 C4 E4 A4 tuning) as MIDI note numbers. */
const CHORD_NOTES: Record<string, number[]> = {
    C: [67, 60, 64, 72], G: [67, 62, 71, 74], Am: [69, 60, 64, 69], F: [69, 60, 65, 69], D: [69, 62, 66, 74], Em: [71, 64, 67, 71],
};

/** Strums the song's chord progression with a small Web Audio plucked-string synth while mounted. */
const UkuleleAudio = ({ songId }: { songId: string }) => {
    useEffect(() => {
        const song = UKE_SONGS.find(s => s.id === songId);
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if (!song || !AC) return;
        const ctx: AudioContext = new AC();
        const master = ctx.createGain();
        master.gain.value = 0.18;
        const tone = ctx.createBiquadFilter();
        tone.type = 'lowpass'; tone.frequency.value = 2600;
        tone.connect(master); master.connect(ctx.destination);
        const pluck = (midi: number, at: number, vel: number) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
            g.gain.setValueAtTime(0, at);
            g.gain.linearRampToValueAtTime(vel, at + 0.005);
            g.gain.exponentialRampToValueAtTime(0.0008, at + 0.9);
            osc.connect(g); g.connect(tone);
            osc.start(at); osc.stop(at + 1);
        };
        // Island strum: down, down-up, up-down-up per bar (8 eighth-note slots; 1 = down, -1 = up).
        const pattern = [1, 0, 1, -1, 0, -1, 1, -1];
        const eighth = 60 / song.bpm / 2;
        let step = 0;
        let next = ctx.currentTime + 0.05;
        const timer = window.setInterval(() => {
            while (next < ctx.currentTime + 0.25) {
                const dir = pattern[step % 8];
                if (dir) {
                    const chord = CHORD_NOTES[song.chords[Math.floor(step / 8) % song.chords.length]];
                    (dir > 0 ? chord : [...chord].reverse()).forEach((n, i) => pluck(n, next + i * 0.012, dir > 0 ? 0.5 : 0.32));
                }
                next += eighth;
                step++;
            }
        }, 60);
        return () => { window.clearInterval(timer); ctx.close().catch(() => {}); };
    }, [songId]);
    return null;
};

/**
 * Shadows: re-render the shadow map about 10 times a second instead of every frame. With hundreds of
 * shadow-casting meshes this halves the work per frame; the character's shadow still follows smoothly enough.
 */
const ShadowThrottle = () => {
    const { gl } = useThree();
    const frame = useRef(0);
    useEffect(() => {
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
        return () => { gl.shadowMap.autoUpdate = true; };
    }, [gl]);
    useFrame(() => {
        frame.current = (frame.current + 1) % 6;
        if (frame.current === 0) gl.shadowMap.needsUpdate = true;
    });
    return null;
};

/** With ?debug in the URL, exposes scene stats on window.__zoeyStats (meshes, lights, draw calls) for performance checks. */
const DebugSceneStats = () => {
    const { scene, gl } = useThree();
    useEffect(() => {
        if (!window.location.search.includes('debug')) return;
        (window as any).__zoeyStats = () => {
            let meshes = 0, lights = 0, point = 0, shadowCasters = 0;
            scene.traverse(o => { if ((o as any).isMesh) { meshes++; if (o.castShadow) shadowCasters++; } if ((o as any).isLight) { lights++; if ((o as any).isPointLight) point++; } });
            return { meshes, lights, point, shadowCasters, calls: gl.info.render.calls, triangles: gl.info.render.triangles, programs: gl.info.programs?.length };
        };
    }, [scene, gl]);
    return null;
};

/** World anchor at the tip of the fishing rod held by the player. */
const ROD_TIP: { current: THREE.Object3D | null } = { current: null };

/** Fishing line from the rod tip to a bobbing float, in world space around the player. */
const FishingLine = ({ playerRef }: { playerRef: React.RefObject<THREE.Group> }) => {
    const line = useRef<THREE.Mesh>(null);
    const bobber = useRef<THREE.Group>(null);
    const a = useMemo(() => new THREE.Vector3(), []);
    const b = useMemo(() => new THREE.Vector3(), []);
    const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
    useFrame(({ clock }) => {
        const p = playerRef.current;
        if (!p || !line.current || !bobber.current) return;
        const yaw = p.rotation.y;
        const fx = Math.sin(yaw), fz = Math.cos(yaw);
        const t = clock.elapsedTime;
        const bite = Math.sin(t * 0.7) > 0.93 ? -0.08 : 0;
        // Start exactly at the rod tip held in the hand (falls back to an estimate on the first frame).
        if (ROD_TIP.current) ROD_TIP.current.getWorldPosition(a);
        else a.set(p.position.x + fx * 1.15, p.position.y + 1.5, p.position.z + fz * 1.15);
        b.set(p.position.x + fx * 2.3, -0.48 + Math.sin(t * 2) * 0.02 + bite, p.position.z + fz * 2.3);
        bobber.current.position.copy(b);
        const dir = b.clone().sub(a);
        line.current.position.copy(a).addScaledVector(dir, 0.5);
        line.current.scale.set(1, dir.length(), 1);
        line.current.quaternion.setFromUnitVectors(up, dir.normalize());
    });
    return <group>
        <mesh ref={line}><cylinderGeometry args={[0.003, 0.003, 1, 4]} /><meshBasicMaterial color="#f4f4f4" /></mesh>
        <group ref={bobber}>
            <mesh position={[0, 0.03, 0]}><sphereGeometry args={[0.04, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#ff4a3d" /></mesh>
            <mesh><sphereGeometry args={[0.04, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#ffffff" /></mesh>
        </group>
    </group>;
};

type SocialKind = 'wave' | 'highfive' | 'chat' | 'dance' | 'hug' | 'photo';
const SOCIAL_OPTIONS: Array<{ kind: SocialKind; label: string }> = [
    { kind: 'wave', label: '인사하기' },
    { kind: 'highfive', label: '하이파이브' },
    { kind: 'chat', label: '수다 떨기' },
    { kind: 'dance', label: '같이 춤추기' },
    { kind: 'hug', label: '꼭 안아주기' },
    { kind: 'photo', label: '같이 사진 찍기' },
];
const SOCIAL_LINES: Record<SocialKind, string[]> = {
    wave: ['안녕! 오늘 날씨 좋다 ☀️', '왔구나! 반가워 👋', '오늘은 뭐 하고 놀까?'],
    highfive: ['짝! 🙌 오늘도 파이팅!', '나이스 하이파이브!', '우리 호흡 최고야!'],
    chat: ['여기선 메일 생각 금지야 😌', '어제 노을 봤어? 진짜 예뻤어', '다음엔 같이 스노클링 가자!', '칵테일 바에 새 메뉴 나왔대!'],
    dance: ['둠칫둠칫 🎶', '스텝 맞춰봐! 💃', '노래 한 곡 더!'],
    hug: ['포근하다… 🤗', '언제나 네 편이야', '오늘 고생 많았어'],
    photo: ['김치~ 📸', '찰칵! 인생샷 건졌다', '이건 추억 앨범에 저장!'],
};

/** Short T-shirt sleeve: a rounded cap over the shoulder that opens into a soft hem around the upper arm. */
// A dome centred on the shoulder pivot, so the sleeve still covers the shoulder joint when the arm is raised.
const SLEEVE_PROFILE = [[0.0, 0.058], [0.36, 0.054], [0.6, 0.046], [0.78, 0.034], [0.9, 0.018], [0.95, 0.0], [0.97, -0.04], [0.96, -0.075], [0.93, -0.105]];
const TeeSleeve = ({ armW, color }: { armW: number; color: string }) => {
    const geo = useMemo(() => new THREE.LatheGeometry(SLEEVE_PROFILE.map(([r, y]) => new THREE.Vector2(r * armW * 0.86, y)), 24), [armW]);
    const hem = useMemo(() => new THREE.Color(color).multiplyScalar(0.93).getStyle(), [color]);
    return <group position={[0, 0.004, 0]}>
        <mesh geometry={geo}><meshToonMaterial color={color} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.105, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.93 * armW * 0.86, 0.006, 6, 24]} /><meshToonMaterial color={hem} /></mesh>
    </group>;
};

/** One soft arm from shoulder to wrist: full at the top, slimmer at the wrist, rounded at both ends. */
const SoftArm = ({ length, armW, color }: { length: number; armW: number; color: string }) => {
    const geo = useMemo(() => {
        const top = 0.02, r0 = armW * 0.62, r1 = armW * 0.46, pts: THREE.Vector2[] = [];
        // Rounded shoulder cap
        for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * r0, top - r0 + Math.cos(a) * r0)); }
        // Taper toward the wrist with a soft elbow
        for (let i = 1; i <= 10; i++) { const t = i / 10; const r = r0 + (r1 - r0) * t + Math.sin(Math.PI * t) * armW * 0.03; pts.push(new THREE.Vector2(r, top - r0 - t * (length - r0 - r1 * 0.6))); }
        // Rounded wrist end (tucked inside the hand)
        const yEnd = top - length + r1 * 0.4;
        for (let i = 1; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r1, yEnd - Math.sin(a) * r1 * 0.6)); }
        pts[pts.length - 1].x = 0;
        return new THREE.LatheGeometry(pts, 20);
    }, [length, armW]);
    useEffect(() => () => geo.dispose(), [geo]);
    return <mesh geometry={geo}><meshToonMaterial color={color} /></mesh>;
};

/** A small round mitten hand with a little thumb on the front, inner side. side: -1 = left arm, 1 = right arm. */
const MittenHand = ({ r, side, color }: { r: number; side: number; color: string }) => <group>
    <mesh scale={[0.9, 1.12, 0.82]}><sphereGeometry args={[r, 18, 14]} /><meshToonMaterial color={color} /></mesh>
    <mesh position={[-side * r * 0.42, r * 0.12, r * 0.62]} rotation={[0.3, 0, -side * 0.5]} scale={[0.8, 1.15, 0.8]}><sphereGeometry args={[r * 0.4, 12, 10]} /><meshToonMaterial color={color} /></mesh>
</group>;

/** A soft rounded leg: fuller at the thigh, a little slimmer at the ankle, tucked up into the hips. */
const SoftLeg = ({ length, legW, color }: { length: number; legW: number; color: string }) => {
    const geo = useMemo(() => {
        const r0 = legW * 0.56, r1 = legW * 0.47, top = 0.03, pts: THREE.Vector2[] = [new THREE.Vector2(0, top + r0 * 0.3)];
        for (let i = 1; i <= 5; i++) { const a = (i / 5) * Math.PI / 2; pts.push(new THREE.Vector2(Math.sin(a) * r0, top + Math.cos(a) * r0 * 0.3)); }
        for (let i = 1; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(r0 + (r1 - r0) * Math.pow(t, 0.8), top - t * (length + top - r1 * 0.3))); }
        const yEnd = -length + r1 * 0.3;
        for (let i = 1; i <= 4; i++) { const a = (i / 4) * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * r1, yEnd - Math.sin(a) * r1 * 0.3)); }
        pts[pts.length - 1].x = 0;
        return new THREE.LatheGeometry(pts, 20);
    }, [length, legW]);
    useEffect(() => () => geo.dispose(), [geo]);
    return <mesh geometry={geo}><meshToonMaterial color={color} /></mesh>;
};

/** A round chunky sneaker: a puffy upper on a flat cream sole, toe pointing forward. */
const RoundSneaker = ({ color, legH, footW, footH, footD }: { color: string; legH: number; footW: number; footH: number; footD: number }) => <group position={[0, -legH, 0.025]}>
    <mesh position={[0, 0.014, 0]} scale={[footW * 0.54, 0.014, footD * 0.54]}><cylinderGeometry args={[1, 1, 2, 24]} /><meshToonMaterial color="#fbf6ec" /></mesh>
    <mesh position={[0, 0.028, 0.004]} scale={[footW * 0.5, footH * 0.9, footD * 0.5]}><sphereGeometry args={[1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={color} /></mesh>
    <mesh position={[0, 0.03, footD * 0.3]} scale={[footW * 0.36, footH * 0.42, footD * 0.2]}><sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.25).getStyle()} /></mesh>
</group>;

/**
 * Running shoes in five generic looks (no logos): a lugged trail shoe, a white cushioned one, a knit racer,
 * one with a segmented "cloud" sole and one with a coloured heel window. Thin socks show at the ankle.
 */
const RUN_SHOES: Record<string, { upper: string; sole: string; accent: string; sock: string }> = {
  RUN_TRAIL: { upper: '#8b9198', sole: '#3a3d42', accent: '#c8ef5a', sock: '#e9ecef' },
  RUN_BOOST: { upper: '#f7f7f4', sole: '#fbfaf5', accent: '#26272c', sock: '#ffffff' },
  RUN_KNIT: { upper: '#ff8fb6', sole: '#f4f4ef', accent: '#dcff4a', sock: '#ffffff' },
  RUN_CLOUD: { upper: '#a9d6f2', sole: '#ffffff', accent: '#5d8fb8', sock: '#ffffff' },
  RUN_GEL: { upper: '#2c3a63', sole: '#f6f2ea', accent: '#ff8a7a', sock: '#f6f2ea' },
};
function RunShoe({ kind, legH, legW, footW, footH, footD }: { kind: string; legH: number; legW: number; footW: number; footH: number; footD: number }) {
  const c = RUN_SHOES[kind] ?? RUN_SHOES.RUN_BOOST;
  return <group>
    <mesh position={[0, -legH + footH + 0.02, 0]}><cylinderGeometry args={[legW * 0.5 + 0.007, legW * 0.5 + 0.009, 0.04, 18]} /><meshToonMaterial color={c.sock} /></mesh>
    <group position={[0, -legH, 0.025]}>
      {/* sole: thicker and two-tone */}
      <mesh position={[0, 0.016, 0]} scale={[footW * 0.56, 0.016, footD * 0.56]}><cylinderGeometry args={[1, 1, 2, 24]} /><meshToonMaterial color={c.sole} /></mesh>
      {kind === 'RUN_CLOUD' && [-0.32, -0.1, 0.12, 0.34].map(z => <mesh key={z} position={[0, 0.008, z * footD]} scale={[footW * 0.57, 0.012, footD * 0.1]}><sphereGeometry args={[1, 14, 8]} /><meshToonMaterial color={c.accent} /></mesh>)}
      {kind === 'RUN_TRAIL' && [-0.3, -0.1, 0.1, 0.3].map(z => <mesh key={z} position={[0, 0.003, z * footD]}><boxGeometry args={[footW * 1.08, 0.008, 0.014]} /><meshToonMaterial color="#26282c" /></mesh>)}
      <mesh position={[0, 0.034, 0.004]} scale={[footW * 0.5, footH * 0.86, footD * 0.5]}><sphereGeometry args={[1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={c.upper} /></mesh>
      {/* toe cap and a side accent band (plain shapes only) */}
      <mesh position={[0, 0.036, footD * 0.3]} scale={[footW * 0.36, footH * 0.4, footD * 0.2]}><sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={new THREE.Color(c.upper).lerp(new THREE.Color('#ffffff'), 0.2).getStyle()} /></mesh>
      <mesh position={[0, 0.036, -footD * 0.02]} scale={[footW * 0.505, 0.012, footD * 0.36]}><cylinderGeometry args={[1, 1, 1, 24, 1, true]} /><meshToonMaterial color={c.accent} side={THREE.DoubleSide} /></mesh>
      {kind === 'RUN_GEL' && [-1, 1].map(s => <mesh key={s} position={[s * footW * 0.5, 0.02, -footD * 0.3]}><boxGeometry args={[0.004, 0.012, 0.03]} /><meshToonMaterial color={c.accent} /></mesh>)}
      {kind === 'RUN_BOOST' && <mesh position={[0, 0.05, -footD * 0.5]}><boxGeometry args={[0.03, 0.04, 0.012]} /><meshToonMaterial color={c.accent} /></mesh>}
      {kind === 'RUN_TRAIL' && <mesh position={[0, 0.06, footD * 0.12]}><sphereGeometry args={[0.012, 8, 6]} /><meshToonMaterial color={c.accent} /></mesh>}
      {/* laces */}
      {[0.02, 0.07, 0.12].map(z => <mesh key={z} position={[0, 0.03 + footH * 0.84, z * footD * 4 - footD * 0.15]}><boxGeometry args={[footW * 0.4, 0.005, 0.008]} /><meshToonMaterial color="#ffffff" /></mesh>)}
    </group>
  </group>;
}

/** A cocktail glass whose drink level drops slowly while it is being sipped. */
const SippedGlass = ({ gradient }: { gradient: string[] }) => {
    const level = useRef<THREE.Group>(null);
    const start = useRef(performance.now());
    useFrame(() => {
        if (!level.current) return;
        level.current.scale.y = Math.max(0.25, 1 - (performance.now() - start.current) / 10000);
    });
    return <group scale={0.9}><GradientGlass gradient={gradient} position={[0, 0, 0]} liquidRef={level} noStraw /></group>;
};

type PetCareKind = 'feed' | 'treat' | 'pat';
const PET_CARE: Record<PetCareKind, { cost: number; love: number; lines: string[] }> = {
    feed: { cost: 1, love: 2, lines: ['냠냠! 배불러 💕', '맛있다! 고마워 🐾', '아삭아삭 오도독!'] },
    treat: { cost: 2, love: 3, lines: ['간식이다!! 🦴✨', '최고의 하루야 💕', '한 개만 더…?'] },
    pat: { cost: 0, love: 1, lines: ['헤헤 좋아 🐾', '거기거기 시원해~', '골골골… 💕'] },
};
/** A pet is hungry again 20 minutes after its last meal (or if it has never been fed). */
const isPetHungry = (pet: PetState) => !pet.fedAt || Date.now() - pet.fedAt > 20 * 60 * 1000;

/** Food bowl in front of a pet while it eats; a little bobbing bone above hungry pets. */
const PetBowl = ({ kind }: { kind: 'feed' | 'treat' }) => (
    <group position={[0, 0, 0.42]}>
        <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.12, 0.09, 0.08, 18]} /><meshStandardMaterial color="#e85d75" /></mesh>
        <mesh position={[0, 0.081, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.1, 16]} /><meshStandardMaterial color="#8a5a35" /></mesh>
        {kind === 'treat' && <mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.015, 0.08, 4, 8]} /><meshStandardMaterial color="#f4ead2" /></mesh>}
    </group>
);
const HungryHint = () => {
    const ref = useRef<THREE.Group>(null);
    useFrame(({ clock }) => { if (ref.current) { ref.current.position.y = 0.85 + Math.sin(clock.elapsedTime * 3) * 0.05; ref.current.rotation.y = clock.elapsedTime; } });
    return <group ref={ref}>
        <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.02, 0.12, 4, 8]} /><meshStandardMaterial color="#fffaf0" /></mesh>
        {[-1, 1].map(s => [-1, 1].map(t => <mesh key={`${s}${t}`} position={[s * 0.08, t * 0.022, 0]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#fffaf0" /></mesh>))}
    </group>;
};

/** Reading rhythm: eyes on the book, then a short "aha!" moment every cycle. */
const READ_AHA_CYCLE = 4.5;
const readAha = (t: number) => {
    const phase = (t % READ_AHA_CYCLE) / READ_AHA_CYCLE;
    return phase > 0.78 ? Math.sin(((phase - 0.78) / 0.22) * Math.PI) : 0;
};

/** "!" with little spark lines that pops above the head during the aha moment. */
const ReadingAha = () => {
    const root = useRef<THREE.Group>(null);
    useFrame(({ clock }) => {
        if (!root.current) return;
        const k = readAha(clock.elapsedTime);
        root.current.visible = k > 0.02;
        root.current.scale.setScalar(0.6 + k * 0.6);
        root.current.position.y = 0.42 + k * 0.08;
    });
    return <group ref={root} position={[0.2, 0.42, 0]}>
        <Billboard>
            <Text fontSize={0.22} color="#ffffff" anchorX="center" anchorY="middle" fontWeight={800}>!</Text>
            {[-0.9, -0.3, 0.3, 0.9].map(a => <mesh key={a} position={[Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0]} rotation={[0, 0, -a]}>
                <planeGeometry args={[0.022, 0.07]} /><meshBasicMaterial color="#ffd23f" />
            </mesh>)}
        </Billboard>
    </group>;
};

const READ_ARM_PITCH = -1.2;
const READ_ARM_ROLL = 0.15;

/** Open book held between both hands; one page flips every few seconds. */
const ReadingBook = ({ position, halfWidth = 0.2 }: { position: [number, number, number]; halfWidth?: number }) => {
    const page = useRef<THREE.Group>(null);
    const coverTex = useCoverTexture(mediaNow.bookCover);
    useFrame(({ clock }) => {
        if (!page.current) return;
        const cycle = (clock.elapsedTime % 4) / 4;
        page.current.rotation.y = cycle > 0.8 ? -((cycle - 0.8) / 0.2) * Math.PI : 0;
    });
    return <group position={position} rotation={[-1.25, 0, 0]}>
        {[-1, 1].map(side => <group key={side} rotation={[0, side * -0.2, 0]}>
            <mesh position={[side * halfWidth / 2, 0, -0.005]}><boxGeometry args={[halfWidth, 0.26, 0.012]} /><meshStandardMaterial color="#c0614a" /></mesh>
            <mesh position={[side * (halfWidth / 2 - 0.006), 0, 0.004]}><boxGeometry args={[halfWidth - 0.02, 0.24, 0.012]} /><meshStandardMaterial color="#fffaf0" /></mesh>
            {coverTex && side === -1 && <mesh position={[side * halfWidth / 2, 0, -0.0115]} rotation={[0, Math.PI, 0]}><planeGeometry args={[halfWidth - 0.004, 0.255]} /><meshBasicMaterial map={coverTex} toneMapped={false} /></mesh>}
        </group>)}
        <group ref={page} position={[0, 0, 0.012]} rotation={[0, 0, 0]}>
            <mesh position={[halfWidth / 2 - 0.006, 0, 0]}><boxGeometry args={[halfWidth - 0.02, 0.24, 0.004]} /><meshStandardMaterial color="#fff4dc" side={THREE.DoubleSide} /></mesh>
        </group>
    </group>;
};

/** Chibi head scale (style concept: head about as big as the body). */
const HEAD_SCALE = 1.5;
/** Head scale while interacting with objects (poses were fitted to the original head). */
const HEAD_SCALE_ACTIVE = 1.12;

/**
 * Big glossy chibi eyes: dark outline oval, warm brown iris, a white highlight (stars when excited),
 * a thick upper lash line with a little outer flick. Sleepy = half-lidded.
 */
const ChibiEyes = ({ blinking, mood, face }: { blinking: boolean; mood: 'default' | 'sleepy' | 'excited'; face?: FaceSettings }) => {
    const shape = face?.eyes ?? 'round', lashes = face?.lashes ?? 'flick', brows = face?.brows ?? 'basic';
    const iris = face?.iris ?? '#7b4a2a';
    const lid = blinking ? 0.12 : mood === 'sleepy' ? 0.5 : 1;
    // Eye shape: overall scale and a tilt at the outer corner (up for almond, down for droopy).
    const sx = shape === 'big' ? 1.18 : shape === 'almond' ? 1.08 : 1, sy = shape === 'big' ? 1.15 : shape === 'almond' ? 0.82 : shape === 'droopy' ? 0.95 : 1;
    const tilt = shape === 'almond' ? 0.18 : shape === 'droopy' ? -0.2 : 0;
    const smiling = shape === 'smile' && mood === 'default' && !blinking;
    const browCol = '#3a2618';
    return <group>{[-1, 1].map(side => <group key={side} position={[side * 0.083, 0.005, 0]}>
        <group rotation={[0, 0, side * -tilt]}>
        {smiling
            ? <mesh position={[0, 0.0, 0.006]}><torusGeometry args={[0.026, 0.006, 6, 16, Math.PI]} /><meshBasicMaterial color="#1c120c" /></mesh>
            : <group scale={[sx, lid * sy, 1]} position={[0, mood === 'sleepy' ? -0.012 : 0, 0]}>
            <mesh scale={[0.86, 1.12, 0.32]}><sphereGeometry args={[0.036, 16, 12]} /><meshBasicMaterial color="#2a1a12" /></mesh>
            <mesh position={[0, -0.006, 0.006]} scale={[0.78, 0.98, 0.28]}><sphereGeometry args={[0.03, 16, 12]} /><meshStandardMaterial color={iris} emissive={iris} emissiveIntensity={0.25} roughness={0.6} /></mesh>
            {mood === 'excited'
                ? <group position={[0, 0.006, 0.014]}>{[0, Math.PI / 2].map(r => <mesh key={r} rotation={[0, 0, r + Math.PI / 4]}><boxGeometry args={[0.03, 0.007, 0.002]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} roughness={0.5} /></mesh>)}</group>
                : <mesh position={[side * -0.01, 0.014, 0.013]}><sphereGeometry args={[0.009, 10, 8]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} roughness={0.5} /></mesh>}
            {!blinking && mood !== 'sleepy' && <mesh position={[side * 0.009, -0.016, 0.012]}><sphereGeometry args={[0.004, 8, 6]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.3} roughness={0.5} /></mesh>}
        </group>}
        {/* Lashes */}
        {!smiling && lashes !== 'none' && <mesh position={[0, mood === 'sleepy' ? 0.004 : 0.031 * lid * sy, 0.009]} scale={[sx, mood === 'sleepy' ? 0.35 : 1, 1]}>
            <torusGeometry args={[0.032, lashes === 'line' ? 0.004 : 0.0055, 6, 16, Math.PI]} /><meshBasicMaterial color="#1c120c" />
        </mesh>}
        {!smiling && (lashes === 'flick' || lashes === 'long') && <mesh position={[side * 0.034 * sx, mood === 'sleepy' ? 0.006 : 0.026 * sy, 0.008]} rotation={[0, 0, side * -0.6]}><boxGeometry args={[0.016, 0.006, 0.003]} /><meshBasicMaterial color="#1c120c" /></mesh>}
        {!smiling && lashes === 'long' && mood !== 'sleepy' && [0.35, 0.75].map(a => <mesh key={a} position={[side * Math.cos(a) * 0.033 * sx, Math.sin(a) * 0.034 * sy * lid + 0.004, 0.008]} rotation={[0, 0, side * -(Math.PI / 2 - a) * 0.9]}><boxGeometry args={[0.004, 0.014, 0.002]} /><meshBasicMaterial color="#1c120c" /></mesh>)}
        {!smiling && lashes === 'bottom' && !blinking && [-0.4, 0, 0.4].map(a => <mesh key={a} position={[side * a * 0.03 * sx + side * 0.006, -0.042 * sy, 0.008]} rotation={[0, 0, side * a * 0.6]}><boxGeometry args={[0.003, 0.008, 0.002]} /><meshBasicMaterial color="#3a2618" /></mesh>)}
        </group>
        {/* Brows: one per eye. basic = the original soft slant, arched, straight, thin. */}
        {(() => {
            const y = (mood === 'excited' ? 0.07 : 0.062) + (shape === 'big' ? 0.006 : 0);
            const kind = brows === 'arched' || brows === 'straight' || brows === 'thin' ? brows : 'basic';
            if (kind === 'arched') return <mesh position={[0, y - 0.024, 0.003]} rotation={[0, 0, Math.PI * 0.2 + side * 0.06]}><torusGeometry args={[0.026, 0.0032, 5, 12, Math.PI * 0.6]} /><meshBasicMaterial color={browCol} /></mesh>;
            const rot = kind === 'straight' ? 0 : side * (mood === 'sleepy' ? 0.12 : -0.05);
            return <mesh position={[0, y, 0.0]} rotation={[0, 0, rot]}><boxGeometry args={[kind === 'thin' ? 0.034 : 0.04, kind === 'thin' ? 0.0038 : 0.006, 0.003]} /><meshBasicMaterial color={browCol} /></mesh>;
        })()}
    </group>)}</group>;
};

/** Mouth: a small cat-like "ω" by default, a tiny "o" when sleepy, an open grin with a little tooth when excited. */
const ChibiMouth = ({ mood, face }: { mood: 'default' | 'sleepy' | 'excited'; face?: FaceSettings }) => {
    const style = face?.mouth ?? 'cat';
    const ink = '#5a2a22';
    if (mood === 'default' && style === 'grin') return <group position={[0, -0.06, 0.0135]}>
        {/* Wide open "D" smile with a pink tongue at the bottom */}
        <mesh rotation={[0, 0, Math.PI]} scale={[1.15, 0.8, 1]}><circleGeometry args={[0.017, 18, 0, Math.PI]} /><meshBasicMaterial color="#6e2228" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.0095, 0.0006]} scale={[1.2, 0.5, 1]}><circleGeometry args={[0.009, 14]} /><meshBasicMaterial color="#ff8a9c" /></mesh>
    </group>;
    if (mood === 'excited') return <group position={[0, -0.068, 0.014]}>
        <mesh rotation={[0, 0, Math.PI]} scale={[1, 0.9, 0.4]}><circleGeometry args={[0.024, 16, 0, Math.PI]} /><meshBasicMaterial color="#7a2a2a" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.008, 0.001]} scale={[1, 0.6, 1]}><circleGeometry args={[0.012, 12]} /><meshBasicMaterial color="#ff8f9f" /></mesh>
        <mesh position={[0.008, -0.003, 0.002]}><boxGeometry args={[0.007, 0.007, 0.002]} /><meshBasicMaterial color="#ffffff" /></mesh>
    </group>;
    if (mood === 'sleepy') return <mesh position={[0, -0.068, 0.014]}><torusGeometry args={[0.008, 0.003, 6, 14]} /><meshBasicMaterial color={ink} /></mesh>;
    if (style === 'smile') return <mesh position={[0, -0.058, 0.014]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.018, 0.003, 6, 16, Math.PI]} /><meshBasicMaterial color={ink} /></mesh>;
    if (style === 'dot') return <mesh position={[0, -0.066, 0.015]} scale={[1.3, 0.8, 0.4]}><sphereGeometry args={[0.005, 8, 6]} /><meshBasicMaterial color={ink} /></mesh>;
    if (style === 'pout') return <group position={[0, -0.064, 0.0135]}>
        {/* Pursed little lips */}
        <mesh scale={[1.25, 0.8, 0.35]}><sphereGeometry args={[0.0085, 12, 8]} /><meshBasicMaterial color="#d97482" /></mesh>
        <mesh position={[0, 0, 0.003]}><boxGeometry args={[0.011, 0.0016, 0.001]} /><meshBasicMaterial color="#8a3a3a" /></mesh>
    </group>;
    if (style === 'tongue') return <group position={[0, -0.058, 0.0135]}>
        <mesh rotation={[0, 0, Math.PI]}><torusGeometry args={[0.013, 0.0026, 6, 16, Math.PI]} /><meshBasicMaterial color={ink} /></mesh>
        {/* Tongue peeking out from the middle of the smile */}
        <mesh position={[0.003, -0.017, -0.001]} scale={[1, 1.15, 0.35]}><sphereGeometry args={[0.0068, 12, 8, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65]} /><meshBasicMaterial color="#ff8299" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0.003, -0.016, 0.0012]}><boxGeometry args={[0.0012, 0.006, 0.001]} /><meshBasicMaterial color="#e0607a" /></mesh>
    </group>;
    return <group position={[0, -0.064, 0.014]}>{[-1, 1].map(s => <mesh key={s} position={[s * 0.011, 0, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.011, 0.0028, 6, 12, Math.PI]} /><meshBasicMaterial color={ink} /></mesh>)}</group>;
};

const Player = ({ avatar, playerRef, isPartner = false, moveTarget, setMoveTarget, obstacles = [], getGroundY, cookingRecipe, mealId, socialKind, eyeMood, umbrella = false, freeSwim = false, injured = false, flushSpan }: { flushSpan?: [number, number]; injured?: boolean; freeSwim?: boolean; umbrella?: boolean; cookingRecipe?: string; mealId?: string; socialKind?: SocialKind; eyeMood?: 'bliss' | 'sleep' | 'excited' | 'sleepy' | 'happy' | 'yummy' | 'joy' | 'full'; avatar: AvatarState, playerRef: React.RefObject<THREE.Group>, isPartner?: boolean, moveTarget?: [number, number, number] | null, setMoveTarget?: (target: [number, number, number] | null) => void, obstacles?: Array<{ position: [number, number, number]; radius: number }>, getGroundY?: (x: number, z: number) => number }) => {
  const bikeMoving = useRef(false);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const avoidVec = useMemo(() => new THREE.Vector3(), []);
  const steerVec = useMemo(() => new THREE.Vector3(), []);
  const nextPos = useMemo(() => new THREE.Vector3(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const camVec = useMemo(() => new THREE.Vector3(), []);
  const camForward = useMemo(() => new THREE.Vector3(), []);
  const camRight = useMemo(() => new THREE.Vector3(), []);
  
  // Jump State
  const velocityY = useRef(0);
  const slideStart = useRef(0);
  /** When the current pose began (clock seconds), for looping routes like paddling and boat tours. */
  const poseClock = useRef({ pose: '', t0: 0 });
  const isJumping = useRef(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const openEyesRef = useRef<THREE.Group>(null);
  const closedEyesRef = useRef<THREE.Group>(null);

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
  /** Free swimming: where the swimmer is once the player starts steering (keys or sea taps). */
  const freeSwimRef = useRef({ key: '', manual: false, x: 0, z: 0, yaw: 0, tapAt: 0, speed: 0, y: SNORKEL_Y });

  // Expressive moments (dancing, cheering) turn the character gently toward the camera so the
  // player sees their face instead of their back. Item-directed actions keep facing the item.
  const viewerYaw = useRef<number | null>(null);
  useFrame((state, delta) => {
    const turnToViewer = (from: number) => {
        if (!groupRef.current) return from;
        const p = groupRef.current.position;
        const want = Math.atan2(state.camera.position.x - p.x, state.camera.position.z - p.z);
        let cur = viewerYaw.current ?? from;
        const d = ((want - cur + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        cur += d * Math.min(1, delta * 4);
        viewerYaw.current = cur;
        return cur;
    };
    const expressive = avatar.pose === 'DANCE' || (avatar.pose === 'IDLE' && eyeMood === 'joy' && !moveTarget);
    if (!expressive) viewerYaw.current = null;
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

        // ghost: the auto jog loop goes straight through furniture so a run never gets stuck on something.
        const applySteeredMove = (dir: THREE.Vector3, ghost = false) => {
            if (dir.lengthSq() === 0) return { moved: false, moveVec: tempVec.set(0, 0, 0) };
            const desiredDir = dir.clone().normalize();
            const stepSize = MOVEMENT_SPEED * (avatar.pose === 'RIDE' ? 1.65 : !isPartner && runSession.active ? 0.62 : 1) * delta;
            const currentX = groupRef.current!.position.x;
            const currentZ = groupRef.current!.position.z;
            nextPos.set(currentX, 0, currentZ).addScaledVector(desiredDir, stepSize);

            avoidVec.set(0, 0, 0);
            if (!ghost) obstacles.forEach(obs => {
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

            if (nextPos.length() > WALK_LIMIT) nextPos.setLength(WALK_LIMIT);

            if (!ghost) obstacles.forEach(obs => {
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

            if (nextPos.length() > WALK_LIMIT) nextPos.setLength(WALK_LIMIT);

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
            // Move relative to the view: W goes "into the screen" wherever the camera is looking.
            state.camera.getWorldDirection(camForward);
            camForward.y = 0;
            if (camForward.lengthSq() < 1e-6) camForward.set(0, 0, -1);
            camForward.normalize();
            camRight.set(-camForward.z, 0, camForward.x);
            const velocity = new THREE.Vector3();
            if (isForward) velocity.add(camForward);
            if (isBackward) velocity.sub(camForward);
            if (isLeft) velocity.sub(camRight);
            if (isRight) velocity.add(camRight);
            
            // Horizontal Movement
            if (velocity.length() > 0) {
                const { moved, moveVec } = applySteeredMove(velocity);
                isMoving = moved;
                if (moved) {
                    const targetRotation = Math.atan2(moveVec.x, moveVec.z);
                    const angleDiff = targetRotation - groupRef.current.rotation.y;
                    // Always turn the short way round.
                    const normalizedDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
                    groupRef.current.rotation.y += normalizedDiff * 0.15;
                }
            }
        } else if (!isPartner && runSession.active && !moveTarget && avatar.pose === 'IDLE') {
            // Jogging loop: aim a little ahead along a ring just inside the beach, counter-clockwise.
            const p = groupRef.current.position;
            const a = Math.atan2(p.x, p.z) + 0.3;
            const ring = ISLAND_RADIUS - 5;
            const toTarget = tempVec.set(Math.sin(a) * ring - p.x, 0, Math.cos(a) * ring - p.z).clone();
            const { moved, moveVec } = applySteeredMove(toTarget, true);
            isMoving = moved;
            if (moved) {
                runSession.meters += moveVec.length();
                const diff = Math.atan2(moveVec.x, moveVec.z) - groupRef.current.rotation.y;
                groupRef.current.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * 0.12;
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
                    // Always turn the short way round.
                    const normalizedDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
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

    if (expressive && avatar.pose === 'IDLE') groupRef.current.rotation.y = turnToViewer(groupRef.current.rotation.y);

    if (avatar.pose !== 'IDLE') {
        velocityY.current = 0;
        isJumping.current = false;
    }

    bikeMoving.current = isMoving;
    if (avatar.pose !== 'SLIDE') slideStart.current = 0;
    if (poseClock.current.pose !== avatar.pose) poseClock.current = { pose: avatar.pose, t0: state.clock.elapsedTime };
    // Chibi head: full size while standing, walking or dancing; close to normal size while using objects,
    // so it doesn't sink into roofs, cushions, hands and props that were placed for the original proportions.
    if (headRef.current) {
        const target = avatar.pose === 'IDLE' || avatar.pose === 'DANCE' ? HEAD_SCALE : HEAD_SCALE_ACTIVE;
        const s = THREE.MathUtils.lerp(headRef.current.scale.x, target, 0.15);
        headRef.current.scale.setScalar(s);
        headRef.current.position.y = headY + 0.22 * (s - 1) - 0.02 * Math.min(1, (s - 1) / (HEAD_SCALE - 1));
    }
    groupRef.current.rotation.order = ['SNORKEL', 'NAP', 'ROLL', 'BURY', 'TUB', 'SWIM', 'BOAT', 'PADDLE', 'SLIDE', 'MOVIE', 'CRAFT', 'WORK', 'DANCE'].includes(avatar.pose) ? 'YXZ' : 'XYZ';
    {
        // Bliss: every ~6s the eyes slowly close for a few seconds, with a flush on the cheeks.
        const t = state.clock.elapsedTime;
        const closed = eyeMood === 'sleep' || (eyeMood === 'bliss' && (t % 6) / 6 > 0.4 && (t % 6) / 6 < 0.85);
        if (openEyesRef.current) openEyesRef.current.visible = !closed;
        if (closedEyesRef.current) closedEyesRef.current.visible = closed;
    }
    if (headRef.current) headRef.current.rotation.set(0, 0, 0);
    const seatLegs = () => {
        if (leftLeg.current) leftLeg.current.rotation.set(-Math.PI / 2, 0, 0.05);
        if (rightLeg.current) rightLeg.current.rotation.set(-Math.PI / 2, 0, -0.05);
    };
    if (socialKind) {
        // Friend interactions: both characters play the same little routine facing each other.
        const t = state.clock.elapsedTime;
        if (!isPartner) groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        else { groupRef.current.rotation.x = 0; groupRef.current.rotation.z = 0; }
        groupRef.current.position.y = groundY + (socialKind === 'dance' ? Math.abs(Math.sin(t * 6)) * 0.08 : 0);
        if (leftLeg.current) leftLeg.current.rotation.set(socialKind === 'dance' ? Math.sin(t * 6) * 0.3 : 0, 0, 0);
        if (rightLeg.current) rightLeg.current.rotation.set(socialKind === 'dance' ? -Math.sin(t * 6) * 0.3 : 0, 0, 0);
        const L = leftArm.current, R = rightArm.current;
        if (socialKind === 'wave') { L?.rotation.set(0, 0, -0.1); R?.rotation.set(0, 0, 2.6 + Math.sin(t * 9) * 0.35); }
        else if (socialKind === 'highfive') { const hit = Math.sin(t * 3) > 0.6 ? 0.25 : 0; L?.rotation.set(0, 0, -0.1); R?.rotation.set(-2.5 - hit, 0, -0.25); }
        else if (socialKind === 'chat') { L?.rotation.set(-0.5 + Math.sin(t * 3) * 0.3, 0, -0.2); R?.rotation.set(-0.5 + Math.sin(t * 3 + 1.5) * 0.3, 0, 0.2); if (headRef.current) headRef.current.rotation.set(Math.sin(t * 4) * 0.08, 0, Math.sin(t * 1.5) * 0.08); }
        else if (socialKind === 'dance') { L?.rotation.set(0, 0, -1.6 - Math.sin(t * 6) * 0.7); R?.rotation.set(0, 0, 1.6 - Math.sin(t * 6) * 0.7); if (headRef.current) headRef.current.rotation.set(0, 0, Math.sin(t * 6) * 0.15); }
        else if (socialKind === 'hug') { L?.rotation.set(-1.35, 0, 0.45); R?.rotation.set(-1.35, 0, -0.45); if (headRef.current) headRef.current.rotation.set(0, 0, 0.18); }
        else if (socialKind === 'photo') { L?.rotation.set(0.15, 0, -0.45); R?.rotation.set(-2.5, 0, 0.3); if (headRef.current) headRef.current.rotation.set(0, 0, 0.2); }
        return;
    }
    if (avatar.pose === 'NAP') {
        // Lying in the hammock, rocking gently side to side.
        const t = state.clock.elapsedTime;
        // In a bed (tent) there is no hammock sway.
        const sway = mealId === 'bed' ? 0 : 1;
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0) + 0.17 * sway + Math.sin(t * 0.9) * 0.02 * sway;
        // Head end raised 0.2 rad so the body follows the hammock's curve instead of cutting through it.
        groupRef.current.rotation.set(-Math.PI / 2 + (sway ? 0.15 : 0.2), avatar.rotation[1], Math.sin(t * 0.9) * 0.08 * sway);
        if (leftLeg.current) leftLeg.current.rotation.set(0, 0, 0.04);
        if (rightLeg.current) rightLeg.current.rotation.set(0, 0, -0.04);
        // Hands resting on the tummy so the arms stay inside the cradle.
        if (leftArm.current) leftArm.current.rotation.set(-0.55, 0, 0.35);
        if (rightArm.current) rightArm.current.rotation.set(-0.55, 0, -0.35);
        if (headRef.current) headRef.current.rotation.set(0, 0, 0.15);
        return;
    }
    if (avatar.pose === 'ROAST' || avatar.pose === 'FISH' || avatar.pose === 'WEAVE') {
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        seatLegs();
        if (avatar.pose === 'ROAST') {
            // Holding the stick out over the fire, turning it slowly.
            if (leftArm.current) leftArm.current.rotation.set(-1.0, 0, 0.25);
            if (rightArm.current) rightArm.current.rotation.set(-1.2, Math.sin(t * 1.5) * 0.25, -0.1);
        } else if (avatar.pose === 'FISH') {
            // Both hands on the rod; a little tug every so often.
            const tug = Math.sin(t * 0.7) > 0.93 ? 0.25 : 0;
            if (leftArm.current) leftArm.current.rotation.set(-0.9 - tug, 0, 0.3);
            if (rightArm.current) rightArm.current.rotation.set(-0.95 - tug, 0, -0.15);
        } else {
            // Threading flowers: hands together in front, small alternating motions.
            if (leftArm.current) leftArm.current.rotation.set(READ_ARM_PITCH + Math.sin(t * 3) * 0.06, 0, READ_ARM_ROLL);
            if (rightArm.current) rightArm.current.rotation.set(READ_ARM_PITCH - Math.sin(t * 3) * 0.06, 0, -READ_ARM_ROLL);
            if (headRef.current) headRef.current.rotation.set(0.25, 0, 0);
        }
        return;
    }
    if (avatar.pose === 'SURF') {
        // Sideways stance on the board, gliding along the wave and leaning into the swell.
        const t = state.clock.elapsedTime;
        const yaw = avatar.rotation[1];
        const glide = Math.sin(t * 0.35) * 3;
        const along = [Math.cos(yaw), -Math.sin(yaw)];
        groupRef.current.position.set(avatar.position[0] + along[0] * glide, -0.42 + Math.sin(t * 1.3) * 0.08, avatar.position[2] + along[1] * glide);
        groupRef.current.rotation.set(Math.sin(t * 1.3) * 0.06, yaw + (Math.cos(t * 0.35) > 0 ? 0 : Math.PI), Math.sin(t * 0.9) * 0.08);
        if (leftLeg.current) leftLeg.current.rotation.set(-0.35, 0, 0.25);
        if (rightLeg.current) rightLeg.current.rotation.set(0.35, 0, -0.25);
        if (leftArm.current) leftArm.current.rotation.set(0, 0, -1.2 - Math.sin(t * 1.3) * 0.15);
        if (rightArm.current) rightArm.current.rotation.set(0, 0, 1.2 - Math.sin(t * 1.3) * 0.15);
        return;
    }
    if (avatar.pose === 'WRITE') {
        // Standing at the mailbox: paper in the left hand, pen moving in small loops.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY;
        if (leftLeg.current) leftLeg.current.rotation.set(0, 0, 0);
        if (rightLeg.current) rightLeg.current.rotation.set(0, 0, 0);
        if (leftArm.current) leftArm.current.rotation.set(-1.05, 0, 0.3);
        if (rightArm.current) rightArm.current.rotation.set(-1.0 + Math.sin(t * 6) * 0.05, Math.cos(t * 6) * 0.08, -0.2);
        if (headRef.current) headRef.current.rotation.set(0.3, 0, 0);
        return;
    }
    if (avatar.pose === 'MEDITATE') {
        // Cross-legged on the ground, hands resting on the knees, slow breathing.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY - 0.26 + Math.sin(t * 0.8) * 0.008;
        // Knees folded in toward the middle and slightly down so they rest under the pooled skirt.
        if (leftLeg.current) leftLeg.current.rotation.set(-Math.PI / 2 + 0.12, 0, 0.55);
        if (rightLeg.current) rightLeg.current.rotation.set(-Math.PI / 2 + 0.12, 0, -0.55);
        if (leftArm.current) leftArm.current.rotation.set(-0.55, 0, -0.35);
        if (rightArm.current) rightArm.current.rotation.set(-0.55, 0, 0.35);
        if (headRef.current) headRef.current.rotation.set(0.12 + Math.sin(t * 0.8) * 0.04, 0, 0);
        return;
    }
    if (avatar.pose === 'SLIDE') {
        // Loop: climb the ladder → sit at the top → whoosh down the chute → splash and bob.
        if (!slideStart.current) slideStart.current = state.clock.elapsedTime;
        const t = state.clock.elapsedTime;
        const ph = ((t - slideStart.current) * 1000 % SLIDE_LOOP_MS) / 1000;
        const yaw = avatar.rotation[1];
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const place = (lx: number, ly: number, lz: number) => groupRef.current!.position.set(
            avatar.position[0] + lx * cy + lz * sy, ly, avatar.position[2] - lx * sy + lz * cy);
        const L = leftArm.current, R = rightArm.current;
        if (ph < 1.1) {
            const k = ph / 1.1;
            place(0, k * (SLIDE_TOP - 0.05), -0.85 + k * 0.15);
            groupRef.current.rotation.set(0, yaw, 0);
            const s = Math.sin(k * Math.PI * 6);
            L?.rotation.set(-2.6 + s * 0.35, 0, 0.1);
            R?.rotation.set(-2.6 - s * 0.35, 0, -0.1);
            leftLeg.current?.rotation.set(-0.5 - s * 0.4, 0, 0);
            rightLeg.current?.rotation.set(-0.5 + s * 0.4, 0, 0);
        } else if (ph < 1.4) {
            const k = (ph - 1.1) / 0.3;
            place(0, SLIDE_TOP - 0.05 - 0.3 * k, -0.7 + k * 1.0);
            groupRef.current.rotation.set(0, yaw, 0);
            seatLegs();
            L?.rotation.set(-0.3, 0, 0.5); R?.rotation.set(-0.3, 0, -0.5);
        } else if (ph < 2.4) {
            const s = (ph - 1.4) / 1.0;
            const u = Math.min(1, s * s * 0.55 + s * 0.45);
            const { pos, dir } = slidePoint(u);
            place(pos.x, pos.y - 0.2, pos.z);
            const pitch = Math.atan2(-dir.y, Math.hypot(dir.x, dir.z));
            groupRef.current.rotation.set(pitch * 0.6, yaw + Math.atan2(dir.x, dir.z), 0);
            seatLegs();
            L?.rotation.set(-2.9, 0, 0.35); R?.rotation.set(-2.9, 0, -0.35);
        } else {
            const k = (ph - 2.4) / 0.8;
            const end = slidePoint(1).pos;
            place(end.x, -0.95 + Math.sin(k * Math.PI) * 0.12 + Math.sin(t * 3) * 0.03, end.z + 0.4 + k * 0.3);
            groupRef.current.rotation.set(0, yaw, Math.sin(t * 2) * 0.06);
            leftLeg.current?.rotation.set(Math.sin(t * 6) * 0.4, 0, 0.1);
            rightLeg.current?.rotation.set(-Math.sin(t * 6) * 0.4, 0, -0.1);
            L?.rotation.set(-2.7 + Math.sin(t * 8) * 0.3, 0, 0.6);
            R?.rotation.set(-2.7 - Math.sin(t * 8) * 0.3, 0, -0.6);
        }
        return;
    }
    if (avatar.pose === 'FLOAT') {
        // Sitting in a swim ring at the surface: slow drift, gentle spin, kicking feet.
        const t = state.clock.elapsedTime;
        const drift = t * 0.2;
        groupRef.current.position.set(avatar.position[0] + Math.cos(drift) * 0.7, -0.93 + Math.sin(t * 1.5) * 0.05, avatar.position[2] + Math.sin(drift) * 0.7);
        groupRef.current.rotation.set(-0.12 + Math.sin(t * 1.5) * 0.04, avatar.rotation[1] + t * 0.15, Math.sin(t * 1.1) * 0.06);
        const kick = Math.sin(t * 5) * 0.4;
        if (leftLeg.current) leftLeg.current.rotation.set(-0.9 + kick, 0, 0.1);
        if (rightLeg.current) rightLeg.current.rotation.set(-0.9 - kick, 0, -0.1);
        if (leftArm.current) leftArm.current.rotation.set(-0.25, 0, -1.15 - Math.sin(t * 1.5) * 0.05);
        if (rightArm.current) rightArm.current.rotation.set(-0.25, 0, 1.15 + Math.sin(t * 1.5) * 0.05);
        return;
    }
    if (avatar.pose === 'MIX') {
        // Behind the bar shaking a cocktail shaker at chest height.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY;
        const shake = Math.sin(t * 16) * 0.22;
        if (leftArm.current) leftArm.current.rotation.set(-1.55 + shake, 0, 0.4);
        if (rightArm.current) rightArm.current.rotation.set(-1.75 + shake, 0, -0.3);
        if (leftLeg.current) leftLeg.current.rotation.set(0, 0, 0);
        if (rightLeg.current) rightLeg.current.rotation.set(0, 0, 0);
        return;
    }
    if (!isPartner && freeSwim && (avatar.pose === 'SNORKEL' || avatar.pose === 'SWIM')) {
        // Steerable swimming: arrow keys / WASD (camera-relative) or tapping the sea.
        // Until the player steers, the usual gentle loop below plays.
        const fs = freeSwimRef.current;
        const key = `${avatar.pose}:${avatar.position.join(',')}`;
        if (fs.key !== key) { fs.key = key; fs.manual = false; fs.x = groupRef.current.position.x; fs.z = groupRef.current.position.z; fs.yaw = groupRef.current.rotation.y; fs.tapAt = swimTap.at; fs.speed = 0; }
        const { forward, backward, left, right } = getKeys();
        const dir = tempVec.set(0, 0, 0);
        if (forward || backward || left || right) {
            fs.tapAt = swimTap.at;
            state.camera.getWorldDirection(camForward); camForward.y = 0;
            if (camForward.lengthSq() < 1e-6) camForward.set(0, 0, -1);
            camForward.normalize(); camRight.set(-camForward.z, 0, camForward.x);
            if (forward) dir.add(camForward); if (backward) dir.sub(camForward);
            if (left) dir.sub(camRight); if (right) dir.add(camRight);
        } else if (swimTap.at > fs.tapAt) {
            const dx = swimTap.x - fs.x, dz = swimTap.z - fs.z;
            if (Math.hypot(dx, dz) > 0.25) dir.set(dx, 0, dz); else fs.tapAt = swimTap.at;
        }
        if (dive.on && avatar.pose === 'SNORKEL' && !fs.manual) { fs.manual = true; fs.x = dive.cx; fs.z = dive.cz; fs.yaw = groupRef.current.rotation.y; fs.y = dive.deep ? DEEP_Y : SNORKEL_Y; }
        if (dir.lengthSq() > 0) {
            if (!fs.manual) { fs.manual = true; fs.x = groupRef.current.position.x; fs.z = groupRef.current.position.z; fs.yaw = groupRef.current.rotation.y; }
            dir.normalize();
            fs.speed = Math.min(1, fs.speed + delta * 2.5);
            const want = Math.atan2(dir.x, dir.z);
            fs.yaw += Math.atan2(Math.sin(want - fs.yaw), Math.cos(want - fs.yaw)) * Math.min(1, delta * 4);
        } else fs.speed = Math.max(0, fs.speed - delta * 1.5);
        if (fs.manual) {
            const step = SWIM_SPEED * (avatar.pose === 'SWIM' ? 1.2 : 1) * fs.speed * delta;
            fs.x += Math.sin(fs.yaw) * step; fs.z += Math.cos(fs.yaw) * step;
            // Stay in the deep water ring around the island.
            if (dive.on) {
                // Under water: stay inside the dive area around the spot.
                const dx = fs.x - dive.cx, dz = fs.z - dive.cz, r = Math.hypot(dx, dz);
                if (r > DIVE_RADIUS) { fs.x = dive.cx + dx / r * DIVE_RADIUS; fs.z = dive.cz + dz / r * DIVE_RADIUS; }
            } else {
                const r = Math.hypot(fs.x, fs.z), minR = ISLAND_RADIUS + 3, maxR = ISLAND_RADIUS + 16;
                // Swimming into the shallows toward the island means "get out": walk up onto the wet sand.
                if (r < minR && dir.lengthSq() > 0 && (dir.x * fs.x + dir.z * fs.z) < 0 && performance.now() - swimExitAt > 1500) {
                    swimExitAt = performance.now();
                    window.dispatchEvent(new CustomEvent('zc-swim-exit', { detail: { x: fs.x, z: fs.z } }));
                }
                if (r < minR || r > maxR) { const k = Math.min(maxR, Math.max(minR, r)) / Math.max(r, 0.001); fs.x *= k; fs.z *= k; }
            }
            const t = state.clock.elapsedTime, m = 0.35 + fs.speed * 0.65;
            if (avatar.pose === 'SNORKEL') {
                // Under water: float just below the surface (snorkelling) or glide down to the reef (diving).
                if (dive.on) fs.y += ((dive.deep ? DEEP_Y : SNORKEL_Y) - fs.y) * Math.min(1, delta * 1.2);
                groupRef.current.position.set(fs.x, (dive.on ? fs.y : -0.62) + Math.sin(t * 1.6) * (dive.on ? (dive.deep ? 0.08 : 0.04) : 0.03), fs.z);
                groupRef.current.rotation.set(Math.PI / 2 - 0.12 + Math.sin(t * 1.6) * 0.03, fs.yaw, Math.sin(t * 0.9) * 0.06);
                const kick = Math.sin(t * 7) * 0.35 * m;
                leftLeg.current?.rotation.set(kick, 0, 0.05); rightLeg.current?.rotation.set(-kick, 0, -0.05);
                const stroke = (Math.sin(t * 1.4) + 1) / 2 * m;
                leftArm.current?.rotation.set(-2.9 + stroke * 1.4, 0, -0.15 - stroke * 0.9);
                rightArm.current?.rotation.set(-2.9 + stroke * 1.4, 0, 0.15 + stroke * 0.9);
            } else {
                groupRef.current.position.set(fs.x, -0.6 + Math.sin(t * 6) * 0.02, fs.z);
                groupRef.current.rotation.set(Math.PI / 2 - 0.1, fs.yaw, Math.sin(t * 2.5) * 0.18 * m);
                const sp = fs.speed > 0.05 ? 5 : 1.5;
                leftArm.current?.rotation.set(-((t * sp) % (Math.PI * 2)), 0, 0.12);
                rightArm.current?.rotation.set(-((t * sp + Math.PI) % (Math.PI * 2)), 0, -0.12);
                leftLeg.current?.rotation.set(Math.sin(t * 12) * 0.4 * m, 0, 0.04); rightLeg.current?.rotation.set(-Math.sin(t * 12) * 0.4 * m, 0, -0.04);
            }
            return;
        }
    }
    if (avatar.pose === 'SNORKEL') {
        // Float face-down at the sea surface and drift in a slow loop around the swim spot.
        const t = state.clock.elapsedTime;
        const loop = t * 0.28;
        const cx = avatar.position[0];
        const cz = avatar.position[2];
        // Under water (the snorkel view): drift the same loop just below the surface, or down by the reef.
        const fs = freeSwimRef.current, under = dive.on && !isPartner;
        if (under) fs.y += ((dive.deep ? DEEP_Y : SNORKEL_Y) - fs.y) * Math.min(1, delta * 1.2);
        groupRef.current.position.set(cx + Math.cos(loop) * 1.1, (under ? fs.y : -0.62) + Math.sin(t * 1.6) * 0.03, cz + Math.sin(loop) * 1.1);
        groupRef.current.rotation.set(Math.PI / 2 - 0.12 + Math.sin(t * 1.6) * 0.03, Math.atan2(-Math.sin(loop), Math.cos(loop)), Math.sin(t * 0.9) * 0.08);
        const kick = Math.sin(t * 7) * 0.35;
        if (leftLeg.current) leftLeg.current.rotation.set(kick, 0, 0.05);
        if (rightLeg.current) rightLeg.current.rotation.set(-kick, 0, -0.05);
        // Slow breaststroke: arms reach forward, then sweep out to the sides.
        const stroke = (Math.sin(t * 1.4) + 1) / 2;
        if (leftArm.current) leftArm.current.rotation.set(-2.9 + stroke * 1.4, 0, -0.15 - stroke * 0.9);
        if (rightArm.current) rightArm.current.rotation.set(-2.9 + stroke * 1.4, 0, 0.15 + stroke * 0.9);
        return;
    }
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
        // Three poses, each held ~3.3s and blended smoothly: tree, warrior, forward fold.
        const t = state.clock.elapsedTime;
        const step = Math.floor(t / 3.3) % 3;
        const k = 0.08;
        const lerpRot = (obj: THREE.Object3D | null, x: number, z: number) => {
            if (!obj) return;
            obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, x, k);
            obj.rotation.y = THREE.MathUtils.lerp(obj.rotation.y, 0, k);
            obj.rotation.z = THREE.MathUtils.lerp(obj.rotation.z, z, k);
        };
        const breath = Math.sin(t * 1.2) * 0.04;
        groupRef.current.rotation.y = avatar.rotation[1];
        groupRef.current.position.y = groundY + 0.035;
        if (step === 0) {
            // Tree pose: palms together overhead, right foot resting on the left knee.
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0, k);
            groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, Math.sin(t * 0.8) * 0.03, k);
            lerpRot(leftArm.current, 0, -3.05 - breath);
            lerpRot(rightArm.current, 0, 3.05 + breath);
            lerpRot(leftLeg.current, 0, 0);
            lerpRot(rightLeg.current, -0.9, -1.0);
        } else if (step === 1) {
            // Warrior: wide stance, arms stretched out to the sides.
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0, k);
            groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0, k);
            lerpRot(leftArm.current, 0, -1.55 - breath);
            lerpRot(rightArm.current, 0, 1.55 + breath);
            lerpRot(leftLeg.current, -0.55, 0.25);
            lerpRot(rightLeg.current, 0.55, -0.25);
        } else {
            // Forward fold: hinge at the hips, arms hanging toward the mat.
            groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, 0.75 + breath, k);
            groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0, k);
            lerpRot(leftArm.current, -0.9, 0.08);
            lerpRot(rightArm.current, -0.9, -0.08);
            lerpRot(leftLeg.current, -0.7, 0.05);
            lerpRot(rightLeg.current, -0.7, -0.05);
        }
        return;
    }
    if (avatar.pose === 'LOYLY') {
        // Seated facing the stove: scoop water, lift the ladle over the stones, pour, rest.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        if (leftLeg.current) leftLeg.current.rotation.set(-Math.PI / 2, 0, 0.05);
        if (rightLeg.current) rightLeg.current.rotation.set(-Math.PI / 2, 0, -0.05);
        const phase = (t % 3) / 3;
        const lift = phase < 0.35 ? phase / 0.35 : phase < 0.6 ? 1 : Math.max(0, 1 - (phase - 0.6) / 0.25);
        const pour = phase > 0.35 && phase < 0.6 ? Math.sin(((phase - 0.35) / 0.25) * Math.PI) : 0;
        if (leftArm.current) leftArm.current.rotation.set(-0.35, 0, -0.1);
        if (rightArm.current) rightArm.current.rotation.set(-0.5 - lift * 1.0, 0, -0.1 - pour * 0.4);
        if (headRef.current) headRef.current.rotation.set(-0.1 * lift, 0, 0);
        return;
    }
    if (avatar.pose === 'EAT' && mealId?.startsWith('snack:')) {
        // Snack in the right hand: blow on it, then bite. Seated by the fire, standing at the stall.
        const t = state.clock.elapsedTime;
        const seated = (avatar.position[1] ?? 0) < -0.1;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        if (seated) seatLegs();
        else { leftLeg.current?.rotation.set(0, 0, 0); rightLeg.current?.rotation.set(0, 0, 0); }
        const bite = (Math.sin(t * 2.4) + 1) / 2;
        if (leftArm.current) leftArm.current.rotation.set(-0.5, 0, -0.15);
        if (rightArm.current) rightArm.current.rotation.set(-1.25 - bite * 0.9, 0, -0.2 - bite * 0.15);
        if (headRef.current) headRef.current.rotation.set(-0.05 * bite, 0, 0.08);
        return;
    }
    if (avatar.pose === 'ACT') {
        // Short prop interactions; `mealId` carries the kind (act:<kind>).
        const t = state.clock.elapsedTime;
        const kind = mealId?.startsWith('soda:') ? 'drink' : mealId?.startsWith('show:') ? 'show' : mealId?.startsWith('kite:') ? 'kite' : mealId?.split(':')[1];
        const L = leftArm.current, R = rightArm.current, LL = leftLeg.current, RL = rightLeg.current, H = headRef.current;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        LL?.rotation.set(0, 0, 0); RL?.rotation.set(0, 0, 0);
        const wave = Math.sin(t * 6);
        switch (kind) {
            case 'shower': L?.rotation.set(-0.25, 0, -3.05 - wave * 0.08); R?.rotation.set(-0.25, 0, 3.05 + wave * 0.08); H?.rotation.set(-0.35, 0, wave * 0.08); break;
            case 'look': L?.rotation.set(0, 0, -0.1); R?.rotation.set(-2.3, 0, -0.25); H?.rotation.set(-0.1, Math.sin(t * 0.6) * 0.5, 0); break;
            case 'hug': L?.rotation.set(-1.4, 0, 0.45); R?.rotation.set(-1.4, 0, -0.45); H?.rotation.set(0.1, 0, 0.2 + Math.sin(t * 2) * 0.05); groupRef.current.rotation.z = Math.sin(t * 2) * 0.05; break;
            case 'kite': L?.rotation.set(-1.0, 0, 0.2); R?.rotation.set(-2.3 + Math.sin(t * 1.4) * 0.15, 0, -0.2); H?.rotation.set(-0.45, 0, 0); break;
            case 'wade': LL?.rotation.set(Math.sin(t * 2) * 0.3, 0, 0); RL?.rotation.set(-Math.sin(t * 2) * 0.3, 0, 0); L?.rotation.set(Math.sin(t * 2) * 0.4, 0, -0.35); R?.rotation.set(-Math.sin(t * 2) * 0.4, 0, 0.35); H?.rotation.set(0.35, 0, 0); break;
            case 'crouch': case 'pet': case 'open': case 'dig':
                groupRef.current.position.y = groundY - 0.18;
                LL?.rotation.set(-1.2, 0, 0.15); RL?.rotation.set(-1.2, 0, -0.15);
                groupRef.current.rotation.x = 0.35;
                L?.rotation.set(-1.0 + (kind === 'open' ? 0 : wave * 0.2), 0, 0.2); R?.rotation.set(-1.0 - (kind === 'pet' ? Math.abs(wave) * 0.4 : wave * 0.2), 0, -0.2);
                break;
            case 'throw': { const p = (t % 1.6) / 1.6; R?.rotation.set(p < 0.6 ? -0.5 - p * 4 : -2.9 + (p - 0.6) * 5, 0, 0.2); L?.rotation.set(-0.8, 0, 0.2); groupRef.current.rotation.y = avatar.rotation[1] + (p < 0.6 ? -0.4 : 0.2); break; }
            case 'dance': groupRef.current.position.y += Math.abs(Math.sin(t * 6)) * 0.07; L?.rotation.set(0, 0, -1.5 - wave * 0.8); R?.rotation.set(0, 0, 1.5 - wave * 0.8); LL?.rotation.set(wave * 0.3, 0, 0); RL?.rotation.set(-wave * 0.3, 0, 0); H?.rotation.set(0, 0, wave * 0.15); groupRef.current.rotation.y = avatar.rotation[1] + Math.sin(t * 3) * 0.4; break;
            case 'game': seatLegs(); L?.rotation.set(-1.15, 0, 0.3); R?.rotation.set(-1.15 + Math.sin(t * 12) * 0.05, 0, -0.3); H?.rotation.set(0.2, 0, Math.sin(t * 1.5) * 0.1); break;
            case 'drink': case 'eat': { const sip = (Math.sin(t * 2.2) + 1) / 2; L?.rotation.set(-0.3, 0, -0.1); R?.rotation.set(-1.2 - sip * 0.95, 0, -0.25 - sip * 0.1); H?.rotation.set(-0.05 * sip, 0, 0.06); break; }
            case 'decorate': L?.rotation.set(-2.4, 0, -0.2); R?.rotation.set(-2.2 + wave * 0.15, 0, 0.3); H?.rotation.set(-0.3, 0, 0); break;
            case 'hairwash': { const s = Math.sin(t * 9); L?.rotation.set(-0.5, 0, -2.55 + s * 0.12); R?.rotation.set(-0.5, 0, 2.55 + s * 0.12); H?.rotation.set(0.25, 0, s * 0.05); break; }
            case 'scrub': { const s = Math.sin(t * 7); L?.rotation.set(-1.0, 0, 0.5); R?.rotation.set(-1.15 + s * 0.15, 0, -0.75 + s * 0.25); H?.rotation.set(0.3, 0, 0.1); break; }
            case 'show': { const lift = Math.sin(Math.min(1, t % 3) * Math.PI / 2); L?.rotation.set(-1.9 * lift, 0, 0.35); R?.rotation.set(-1.9 * lift, 0, -0.35); H?.rotation.set(-0.15, 0, Math.sin(t * 3) * 0.1); groupRef.current.position.y += Math.abs(Math.sin(t * 5)) * 0.03; break; }
            case 'mirror': { const pat = Math.abs(Math.sin(t * 7)); L?.rotation.set(-2.2 - pat * 0.15, 0, 0.75); R?.rotation.set(-2.2 - (1 - pat) * 0.15, 0, -0.75); H?.rotation.set(-0.05, Math.sin(t * 0.8) * 0.2, Math.sin(t * 0.8) * 0.08); break; }
            case 'shake': L?.rotation.set(-1.3 + wave * 0.25, 0, 0.35); R?.rotation.set(-1.3 + wave * 0.25, 0, -0.35); H?.rotation.set(0.2, 0, 0); break;
            default: L?.rotation.set(0, 0, -0.05); R?.rotation.set(0, 0, 0.05);
        }
        return;
    }
    if (avatar.pose === 'FOOTBATH') {
        // On the bench edge, lower legs angled down into the warm water, hands resting behind, face to the sky.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(-0.08, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        const swish = Math.sin(t * 1.1) * 0.12;
        if (leftLeg.current) leftLeg.current.rotation.set(-0.6 + swish, 0, 0.05);
        if (rightLeg.current) rightLeg.current.rotation.set(-0.6 - swish, 0, -0.05);
        if (leftArm.current) leftArm.current.rotation.set(0.55, 0, -0.25);
        if (rightArm.current) rightArm.current.rotation.set(0.55, 0, 0.25);
        if (headRef.current) headRef.current.rotation.set(-0.15, 0, 0.08);
        return;
    }
    if (avatar.pose === 'UKE') {
        // Seated strumming: right hand strums across the sound hole, left hand on the neck, head bobs to the beat.
        const t = state.clock.elapsedTime;
        const bpm = UKE_SONGS.find(s => `uke:${s.id}` === mealId)?.bpm ?? 100;
        const beat = t * (bpm / 60) * Math.PI;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        seatLegs();
        if (rightLeg.current) rightLeg.current.rotation.x = -Math.PI / 2 + Math.max(0, Math.sin(beat)) * 0.15;
        if (leftArm.current) leftArm.current.rotation.set(-1.25, 0, -0.75);
        if (rightArm.current) rightArm.current.rotation.set(-0.85 + Math.sin(beat * 2) * 0.18, 0, -0.35);
        if (headRef.current) headRef.current.rotation.set(Math.abs(Math.sin(beat)) * 0.1, 0, Math.sin(beat / 2) * 0.12);
        return;
    }
    if (avatar.pose === 'PHOTO') {
        // Photo poses, held facing the tripod camera.
        const t = state.clock.elapsedTime;
        const kind = mealId?.split(':')[1];
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        const hop = kind === 'jump' ? Math.abs(Math.sin(t * 3.2)) : 0;
        groupRef.current.position.y = groundY + hop * 0.35;
        leftLeg.current?.rotation.set(kind === 'jump' ? -0.6 * hop : 0, 0, kind === 'jump' ? 0.25 * hop : 0);
        rightLeg.current?.rotation.set(kind === 'jump' ? -0.6 * hop : 0, 0, kind === 'jump' ? -0.25 * hop : 0);
        const L = leftArm.current, R = rightArm.current;
        if (kind === 'v') { L?.rotation.set(0.1, 0, -0.45); R?.rotation.set(-2.6, 0, 0.3); headRef.current?.rotation.set(0, 0, 0.15); }
        else if (kind === 'heart') { L?.rotation.set(-0.15, 0, -2.95); R?.rotation.set(-0.15, 0, 2.95); headRef.current?.rotation.set(0, 0, -0.1); }
        else if (kind === 'jump') { L?.rotation.set(0, 0, -1.8 - hop * 0.8); R?.rotation.set(0, 0, 1.8 + hop * 0.8); }
        else { L?.rotation.set(0.1, 0, -0.45); R?.rotation.set(-2.35, 0, 0.55); headRef.current?.rotation.set(0, 0, 0.22); }
        return;
    }
    if (avatar.pose === 'GRILL') {
        // Behind the stall: pour batter with the left hand, flip molds with the right.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0.08, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY;
        leftLeg.current?.rotation.set(0, 0, 0); rightLeg.current?.rotation.set(0, 0, 0);
        const flip = Math.max(0, Math.sin(t * 2.6));
        if (leftArm.current) leftArm.current.rotation.set(-1.1 + Math.sin(t * 1.3) * 0.15, 0, 0.2);
        if (rightArm.current) rightArm.current.rotation.set(-0.9 - flip * 0.7, 0, -0.15);
        if (headRef.current) headRef.current.rotation.set(0.3, 0, 0);
        return;
    }
    if (avatar.pose === 'EAT' && mealId?.startsWith('tea:')) {
        // Tea time: right hand pours (kettle, then pot), she waits while it steeps, then cups the tea and sips.
        const t = state.clock.elapsedTime, st = teaStage(teaProgress());
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        seatLegs();
        const sipPhase = (t % 3.4) / 3.4, sip = st === 'sip' && sipPhase < 0.45 ? Math.sin((sipPhase / 0.45) * Math.PI) : 0;
        groupRef.current.rotation.set(st === 'sip' ? 0.06 + sip * 0.06 : 0.04, avatar.rotation[1], 0);
        const pourArm = st === 'pour' || st === 'serve';
        if (rightArm.current) rightArm.current.rotation.set(pourArm ? -1.25 + Math.sin(t * 1.5) * 0.04 : st === 'sip' ? -1.09 : -0.85, 0, pourArm ? -0.35 : st === 'sip' ? -0.28 : -0.12);
        if (leftArm.current) leftArm.current.rotation.set(st === 'sip' ? -1.09 : -0.8, 0, st === 'sip' ? 0.28 : 0.2);
        if (headRef.current) headRef.current.rotation.set(st === 'sip' ? 0.12 + sip * 0.25 : st === 'steep' ? 0.18 + Math.sin(t * 0.8) * 0.04 : 0.14, st === 'steep' ? Math.sin(t * 0.5) * 0.12 : 0, 0);
        return;
    }
    if (avatar.pose === 'EAT' && (mealId?.startsWith('cocktail:') || CUP_RECIPES.includes(mealId ?? ''))) {
        // Glass stays on the counter; hands cup it and the head dips to sip through the straw.
        const t = state.clock.elapsedTime;
        const phase = (t % 3.2) / 3.2;
        const sip = phase < 0.45 ? Math.sin((phase / 0.45) * Math.PI) : 0;
        groupRef.current.rotation.set(0.06 + sip * 0.06, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        seatLegs();
        if (leftArm.current) leftArm.current.rotation.set(-1.09, 0, 0.28);
        if (rightArm.current) rightArm.current.rotation.set(-1.09, 0, -0.28);
        if (headRef.current) headRef.current.rotation.set(0.12 + sip * 0.25, 0, 0);
        return;
    }
    if (avatar.pose === 'EAT') {
        // Seated at the table: left hand steadies the dish, right hand brings the spoon (or cup) up.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        if (leftLeg.current) leftLeg.current.rotation.set(-Math.PI / 2, 0, 0.05);
        if (rightLeg.current) rightLeg.current.rotation.set(-Math.PI / 2, 0, -0.05);
        const bite = (Math.sin(t * 2.2) + 1) / 2;
        if (leftArm.current) leftArm.current.rotation.set(-0.95, 0, 0.2);
        if (rightArm.current) rightArm.current.rotation.set(-0.95 - bite * 1.05, 0, -0.12 - bite * 0.15);
        return;
    }
    if (avatar.pose === 'WORK') {
        // Seated at the desk, hands on the keyboard, typing in short bursts.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0.08, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        if (leftLeg.current) leftLeg.current.rotation.set(-Math.PI / 2, 0, 0.05);
        if (rightLeg.current) rightLeg.current.rotation.set(-Math.PI / 2, 0, -0.05);
        const burst = Math.sin(t * 0.9) > -0.3 ? 1 : 0.15;
        if (leftArm.current) leftArm.current.rotation.set(-1.25 + Math.sin(t * 14) * 0.06 * burst, 0, 0.18);
        if (rightArm.current) rightArm.current.rotation.set(-1.25 + Math.sin(t * 14 + 1.7) * 0.06 * burst, 0, -0.18);
        return;
    }
    if (avatar.pose === 'PADDLE' || (avatar.pose === 'BOAT' && mealId === 'boat:canoe')) {
        // Paddle a slow loop out on the water (station frame: +z is the sea).
        const t = state.clock.elapsedTime, el = t - poseClock.current.t0;
        const canoe = avatar.pose === 'BOAT';
        const sup = mealId === 'paddle:sup';
        const yaw = avatar.rotation[1];
        const lx = [Math.cos(yaw), -Math.sin(yaw)], lz = [Math.sin(yaw), Math.cos(yaw)];
        // Loop centre relative to where the activity placed the avatar.
        const [dx, dz, r] = canoe ? [CANOE_LOOP.cx, CANOE_LOOP.cz - 5, CANOE_LOOP.r] : [-PADDLE_LOOP.r, 0, PADDLE_LOOP.r];
        const cx = avatar.position[0] + dx * lx[0] + dz * lz[0], cz = avatar.position[2] + dx * lx[1] + dz * lz[1];
        const th = el * (canoe ? 0.3 : 0.35);
        const x = cx + r * (Math.cos(th) * lx[0] + Math.sin(th) * lz[0]);
        const z = cz + r * (Math.cos(th) * lx[1] + Math.sin(th) * lz[1]);
        const tx = -Math.sin(th) * lx[0] + Math.cos(th) * lz[0], tz = -Math.sin(th) * lx[1] + Math.cos(th) * lz[1];
        groupRef.current.position.set(x, (sup ? -0.42 : -0.74) + Math.sin(t * 1.3) * 0.03, z);
        groupRef.current.rotation.set(0, Math.atan2(tx, tz), Math.sin(t * 1.1) * 0.04);
        const stroke = Math.sin(t * 3);
        if (sup) {
            leftLeg.current?.rotation.set(0, 0, 0.06); rightLeg.current?.rotation.set(0, 0, -0.06);
            leftArm.current?.rotation.set(-1.2 + stroke * 0.3, 0, 0.15);
            rightArm.current?.rotation.set(-0.7 - stroke * 0.45, 0, -0.1);
        } else {
            seatLegs();
            leftArm.current?.rotation.set(-1.25 + stroke * 0.4, 0, 0.35);
            rightArm.current?.rotation.set(-1.25 - stroke * 0.4, 0, -0.35);
        }
        headRef.current?.rotation.set(0, Math.sin(t * 0.4) * 0.3, 0);
        return;
    }
    if (avatar.pose === 'BOAT') {
        // Seated on the tour boat circling the island: the cruise goes wide, the glass-bottom boat stays near the reef.
        const t = state.clock.elapsedTime, el = t - poseClock.current.t0;
        const glass = mealId === 'boat:glass', jet = mealId === 'boat:jetski', pedal = mealId === 'boat:pedal';
        // Routes run outside every structure reaching into the sea (jetty ~25, swim-race buoys ~31),
        // so the boat never passes through them.
        const R = glass ? 32.5 : jet ? 36 : pedal ? 33 : 35;
        const th = Math.atan2(avatar.position[0], avatar.position[2]) + el * (glass ? 0.07 : jet ? 0.34 : pedal ? 0.05 : 0.12);
        groupRef.current.position.set(R * Math.sin(th), -0.39 + (jet ? 0.06 + Math.abs(Math.sin(t * 3)) * 0.08 : Math.sin(t * 1.2) * 0.04), R * Math.cos(th));
        // The jet ski banks into the turn and bounces over the chop.
        groupRef.current.rotation.set(glass ? 0.3 : jet ? -0.08 + Math.sin(t * 6) * 0.04 : 0, Math.atan2(Math.cos(th), -Math.sin(th)), jet ? -0.22 : Math.sin(t * 0.9) * 0.03);
        seatLegs();
        if (jet) {
            // Leaning forward, both hands on the handlebars.
            leftArm.current?.rotation.set(-1.25, 0, 0.22); rightArm.current?.rotation.set(-1.25, 0, -0.22);
            headRef.current?.rotation.set(0.05, 0, 0.1);
            return;
        }
        if (pedal) {
            // Feet pedalling round and round, hands relaxed, looking around.
            leftLeg.current?.rotation.set(-1.3 + Math.sin(t * 4) * 0.35, 0, 0.04);
            rightLeg.current?.rotation.set(-1.3 - Math.sin(t * 4) * 0.35, 0, -0.04);
            leftArm.current?.rotation.set(-0.3, 0, -0.3); rightArm.current?.rotation.set(-0.3, 0, 0.3);
            headRef.current?.rotation.set(0, Math.sin(t * 0.5) * 0.5, 0);
            return;
        }
        if (glass) {
            leftArm.current?.rotation.set(-0.9, 0, 0.25); rightArm.current?.rotation.set(-0.9, 0, -0.25);
            headRef.current?.rotation.set(0.5, Math.sin(t * 0.6) * 0.3, 0);
        } else {
            leftArm.current?.rotation.set(-0.2, 0, -0.45);
            rightArm.current?.rotation.set(-2.3 + Math.sin(t * 4) * 0.15, 0, -0.2);
            headRef.current?.rotation.set(-0.1, Math.sin(t * 0.5) * 0.6, 0);
        }
        return;
    }
    if (avatar.pose === 'SWIM') {
        // Crawl out along the buoy line to the turn buoy and back.
        const t = state.clock.elapsedTime, el = t - poseClock.current.t0;
        const yaw = avatar.rotation[1];
        const len = SWIM_LANE.to - SWIM_LANE.from;
        const p = (el % 12) / 12;
        const along = p < 0.5 ? len * p * 2 : len * (1 - (p - 0.5) * 2);
        groupRef.current.position.set(avatar.position[0] + Math.sin(yaw) * along, -0.6 + Math.sin(t * 6) * 0.02, avatar.position[2] + Math.cos(yaw) * along);
        groupRef.current.rotation.set(Math.PI / 2 - 0.1, yaw + (p < 0.5 ? 0 : Math.PI), Math.sin(t * 2.5) * 0.18);
        leftArm.current?.rotation.set(-((t * 5) % (Math.PI * 2)), 0, 0.12);
        rightArm.current?.rotation.set(-((t * 5 + Math.PI) % (Math.PI * 2)), 0, -0.12);
        leftLeg.current?.rotation.set(Math.sin(t * 12) * 0.4, 0, 0.04);
        rightLeg.current?.rotation.set(-Math.sin(t * 12) * 0.4, 0, -0.04);
        return;
    }
    if (avatar.pose === 'VOLLEY') {
        // Bump when the ball comes back over the net; every other rally it's an overhead set with a little jump.
        const t = state.clock.elapsedTime;
        const p = (t % VOLLEY_CYCLE) / VOLLEY_CYCLE;
        const set = Math.floor(t / VOLLEY_CYCLE) % 2 === 1;
        const hit = p < 0.12 ? 1 - p / 0.12 : p > 0.9 ? (p - 0.9) / 0.1 : 0;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (set ? hit * 0.25 : -0.06 * (1 - hit));
        leftLeg.current?.rotation.set(-0.25 * (1 - hit), 0, 0.12); rightLeg.current?.rotation.set(-0.25 * (1 - hit), 0, -0.12);
        if (set) { leftArm.current?.rotation.set(-2.6 - hit * 0.3, 0, -0.25); rightArm.current?.rotation.set(-2.6 - hit * 0.3, 0, 0.25); }
        else { leftArm.current?.rotation.set(-0.7 - hit * 0.5, 0, 0.35); rightArm.current?.rotation.set(-0.7 - hit * 0.5, 0, -0.35); }
        headRef.current?.rotation.set(-0.25 - hit * 0.2, 0, 0);
        return;
    }
    if (avatar.pose === 'PAINT') {
        // Palette in the left hand, brush dabbing in small circles; now and then a tilt of the head to judge it.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY;
        leftLeg.current?.rotation.set(0, 0, 0.04); rightLeg.current?.rotation.set(0, 0, -0.04);
        leftArm.current?.rotation.set(-0.9, 0, 0.3);
        rightArm.current?.rotation.set(-1.5 + Math.sin(t * 4) * 0.12, 0, -0.12 + Math.cos(t * 4) * 0.12);
        headRef.current?.rotation.set(0.1, 0, Math.sin(t * 0.5) > 0.7 ? 0.2 : 0);
        return;
    }
    if (avatar.pose === 'TUB') {
        // Reclined in the clawfoot tub, legs stretched along it under the foam, arms resting on the rim.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(-0.35, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0) + Math.sin(t * 0.8) * 0.01;
        seatLegs();
        leftArm.current?.rotation.set(-0.15, 0, -0.85);
        rightArm.current?.rotation.set(-0.15, 0, 0.85);
        headRef.current?.rotation.set(-0.2, 0, Math.sin(t * 0.5) * 0.06);
        return;
    }
    if (avatar.pose === 'BURY') {
        // Flat on the back in the sand pit (feet at the pivot, head toward local -z), only the head peeking out.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(-Math.PI / 2, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        leftLeg.current?.rotation.set(0, 0, 0.04); rightLeg.current?.rotation.set(0, 0, -0.04);
        leftArm.current?.rotation.set(0, 0, 0.05); rightArm.current?.rotation.set(0, 0, -0.05);
        headRef.current?.rotation.set(-0.25, 0, Math.sin(t * 0.5) * 0.08);
        return;
    }
    if (avatar.pose === 'ROLL') {
        // Foam roller on the mat. Back: lean back on the roller with knees bent, hands behind the head, rocking.
        // Calf: sit with legs out on the roller, hands planted behind, sliding forward and back.
        const t = state.clock.elapsedTime;
        const back = mealId === 'roll:roll_back';
        const rock = Math.sin(t * 2.2);
        const yaw = avatar.rotation[1];
        const slide = rock * 0.1;
        groupRef.current.position.set(avatar.position[0] + Math.sin(yaw) * slide, groundY + (back ? -0.08 : -0.13), avatar.position[2] + Math.cos(yaw) * slide);
        const L = leftArm.current, R = rightArm.current;
        if (back) {
            groupRef.current.rotation.set(-1.05 - rock * 0.12, yaw, 0);
            leftLeg.current?.rotation.set(-0.2 + rock * 0.12, 0, 0.12);
            rightLeg.current?.rotation.set(-0.2 + rock * 0.12, 0, -0.12);
            L?.rotation.set(-2.7, 0, 0.75); R?.rotation.set(-2.7, 0, -0.75);
            headRef.current?.rotation.set(0.45, 0, 0);
        } else {
            groupRef.current.rotation.set(-0.25, yaw, 0);
            leftLeg.current?.rotation.set(-1.35, 0, 0.06);
            rightLeg.current?.rotation.set(-1.35, 0, -0.06);
            L?.rotation.set(0.7, 0, -0.2); R?.rotation.set(0.7, 0, 0.2);
            headRef.current?.rotation.set(0.1, 0, 0);
        }
        return;
    }
    if (avatar.pose === 'DANCE') {
        const t = state.clock.elapsedTime;
        const kind = mealId?.split(':')[1] ?? 'aloha';
        const L = leftArm.current, R = rightArm.current, LL = leftLeg.current, RL = rightLeg.current, H = headRef.current;
        const yaw = turnToViewer(avatar.rotation[1]);
        groupRef.current.position.y = groundY;
        if (kind === 'hula') {
            // Hips sway side to side while both hands flow like waves to one side, switching every few beats.
            const sway = Math.sin(t * 3);
            const side = Math.sin(t * 0.8) > 0 ? 1 : -1;
            const flow = Math.sin(t * 3) * 0.25;
            groupRef.current.rotation.set(0, yaw + side * 0.25, sway * 0.1);
            groupRef.current.position.y = groundY - 0.04 - Math.abs(sway) * 0.02;
            LL?.rotation.set(-0.25, 0, 0.05 + sway * 0.08); RL?.rotation.set(-0.25, 0, -0.05 + sway * 0.08);
            if (side > 0) { L?.rotation.set(-0.2, 0, -1.4 + flow); R?.rotation.set(-1.4, 0, -0.55 - flow * 0.5); }
            else { R?.rotation.set(-0.2, 0, 1.4 - flow); L?.rotation.set(-1.4, 0, 0.55 + flow * 0.5); }
            H?.rotation.set(0, side * 0.3, -sway * 0.08);
        } else if (kind === 'kpop') {
            // 8-count point choreography with crisp holds.
            const beat = t * 2.6;
            const step = Math.floor(beat) % 8;
            const bounce = Math.abs(Math.sin(beat * Math.PI)) * 0.06;
            groupRef.current.position.y = groundY + bounce;
            groupRef.current.rotation.set(0, yaw + ([0, 0.35, -0.35, 0, 0.5, -0.5, 0, 0][step] ?? 0), 0);
            const poses: Array<[number, number, number, number, number, number]> = [
                [0, -0.25, 0, 0.25, 0, 0],          // ready
                [-2.9, -0.3, 0, 0.3, 0.15, -0.15],   // left point up
                [0, -0.3, -2.9, 0.3, -0.15, 0.15],   // right point up
                [-1.5, 0.9, -1.5, -0.9, 0, 0],       // arms cross
                [-0.3, -1.5, -1.6, -0.2, 0.3, 0],    // hand to ear
                [-1.6, 0.2, -0.3, 1.5, 0, 0.3],
                [-2.2, -0.9, -2.2, 0.9, -0.2, -0.2], // V up
                [0, -0.4, -1.3, -0.4, 0.4, -0.1],    // ending pose
            ];
            const [lx, lz, rx, rz, ll, rl] = poses[step];
            const k = 0.35;
            if (L) { L.rotation.x = THREE.MathUtils.lerp(L.rotation.x, lx, k); L.rotation.y = 0; L.rotation.z = THREE.MathUtils.lerp(L.rotation.z, lz, k); }
            if (R) { R.rotation.x = THREE.MathUtils.lerp(R.rotation.x, rx, k); R.rotation.y = 0; R.rotation.z = THREE.MathUtils.lerp(R.rotation.z, rz, k); }
            LL?.rotation.set(ll - bounce, 0, 0.08); RL?.rotation.set(rl - bounce, 0, -0.08);
            H?.rotation.set(step === 7 ? 0.15 : 0, 0, step % 2 ? 0.12 : -0.12);
        } else {
            // Aloha: relaxed step-touch, swaying arms, a shaka now and then.
            const s = Math.sin(t * 2.6);
            groupRef.current.rotation.set(0, yaw + s * 0.2, s * 0.05);
            groupRef.current.position.y = groundY + Math.abs(Math.cos(t * 2.6)) * 0.03;
            LL?.rotation.set(s > 0 ? -0.35 * s : 0, 0, 0.12 * Math.max(0, s)); RL?.rotation.set(s < 0 ? 0.35 * s : 0, 0, -0.12 * Math.max(0, -s));
            L?.rotation.set(-0.5 + s * 0.3, 0, -0.9 - s * 0.35);
            R?.rotation.set(-0.5 - s * 0.3, 0, 0.9 - s * 0.35);
            H?.rotation.set(0, s * 0.15, s * 0.1);
        }
        return;
    }
    if (avatar.pose === 'MOVIE') {
        // Sunk into the sofa, leaning back; every few seconds a hand goes to the popcorn and up to the mouth.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(-0.22, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        seatLegs();
        const p = (t % 4) / 4;
        const reach = p < 0.15 ? p / 0.15 : p < 0.35 ? 1 - (p - 0.15) / 0.2 : 0;
        const eat = p > 0.3 && p < 0.5 ? Math.sin(((p - 0.3) / 0.2) * Math.PI) : 0;
        if (leftArm.current) leftArm.current.rotation.set(-0.35, 0, 0.25);
        if (rightArm.current) rightArm.current.rotation.set(-0.4 - reach * 0.4 - eat * 1.9, 0, -0.25 - reach * 0.5 + eat * 0.45);
        if (headRef.current) headRef.current.rotation.set(0.12, 0, Math.sin(t * 0.5) * 0.05);
        return;
    }
    if (avatar.pose === 'CRAFT') {
        // Seated at the craft table: hand stitching pulls the thread up, knitting clicks, the machine is guided flat.
        const t = state.clock.elapsedTime;
        const kind = mealId?.split(':')[1] ?? 'hand';
        groupRef.current.rotation.set(0.1, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        seatLegs();
        const L = leftArm.current, R = rightArm.current;
        if (kind === 'stitch') {
            // Hoop held up in the left hand; the right hand pokes the needle through and pulls it back, small and precise.
            const p = (t * 1.6) % 1;
            const poke = p < 0.5 ? Math.sin(p * 2 * Math.PI) : 0;
            L?.rotation.set(-1.55, 0, 0.45);
            R?.rotation.set(-1.45 - poke * 0.35, 0, -0.38 + poke * 0.12);
            if (headRef.current) headRef.current.rotation.set(0.15, 0, -0.08);
            return;
        }
        if (kind === 'beads') {
            // Left hand holds the string still; the right hand dips to the bead tray and back up to thread.
            const p = (t * 0.8) % 1;
            const dip = p < 0.35 ? Math.sin((p / 0.35) * Math.PI) : 0;
            const thread = p > 0.45 && p < 0.8 ? Math.sin(((p - 0.45) / 0.35) * Math.PI) : 0;
            L?.rotation.set(-1.3, 0, 0.3);
            R?.rotation.set(-1.0 + dip * 0.35 - thread * 0.35, 0, -0.5 + dip * 0.25 + thread * 0.15);
            if (headRef.current) headRef.current.rotation.set(0.4 + dip * 0.1, 0, 0);
            return;
        }
        if (kind === 'knit') {
            const c = Math.sin(t * 9);
            L?.rotation.set(-1.15 + c * 0.08, 0, 0.42 + c * 0.05);
            R?.rotation.set(-1.15 - c * 0.08, 0, -0.42 + c * 0.05);
        } else if (kind === 'machine') {
            const s = Math.sin(t * 1.2) * 0.06;
            L?.rotation.set(-1.3 + s, 0, 0.22);
            R?.rotation.set(-1.3 + s, 0, -0.32);
        } else {
            // Pull the needle up and away, then dip back into the fabric.
            const p = (t * 0.9) % 1;
            const lift = p < 0.5 ? p / 0.5 : 1 - (p - 0.5) / 0.5;
            L?.rotation.set(-1.15, 0, 0.32);
            R?.rotation.set(-1.15 - lift * 0.7, 0, -0.25 - lift * 0.35);
        }
        if (headRef.current) headRef.current.rotation.set(0.35, 0, 0);
        return;
    }
    if (avatar.pose === 'READ') {
        // Seated with a book in both hands; a gentle nod and the odd page turn.
        const t = state.clock.elapsedTime;
        groupRef.current.rotation.set(0, avatar.rotation[1], 0);
        groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        if (leftLeg.current) leftLeg.current.rotation.set(-Math.PI / 2, 0, 0.05);
        if (rightLeg.current) rightLeg.current.rotation.set(-Math.PI / 2, 0, -0.05);
        // Look down at the book, then lift the head with a little tilt for the "aha!".
        const aha = readAha(t);
        if (headRef.current) headRef.current.rotation.set(0.28 - aha * 0.45, 0, aha * 0.12);
        // Arms angled so both hands meet the book's outer edges.
        if (leftArm.current) leftArm.current.rotation.set(READ_ARM_PITCH, 0, READ_ARM_ROLL);
        if (rightArm.current) rightArm.current.rotation.set(READ_ARM_PITCH, 0, -READ_ARM_ROLL);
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
        if (rightArm.current) rightArm.current.rotation.set(CUP_RECIPES.includes(cookingRecipe ?? '') ? -1.4 + Math.sin(state.clock.elapsedTime * 2) * 0.08 : -1.05 + Math.sin(state.clock.elapsedTime * 6) * 0.22, Math.sin(state.clock.elapsedTime * 3) * 0.15, cookingRecipe === 'riceball' ? -0.45 : -0.12);
        if (leftLeg.current) leftLeg.current.rotation.x = 0;
        if (rightLeg.current) rightLeg.current.rotation.x = 0;
        return;
    }
    // Poses Logic
    if (avatar.pose === 'SIT') {
        if(groupRef.current) {
            // Face the way the seat / activity points (sea, sunset, table…), not the camera, and keep it steady.
            groupRef.current.rotation.set(0, avatar.rotation[1], 0);
            groupRef.current.position.y = groundY + (avatar.position[1] ?? 0);
        }
        seatLegs();
        // Relaxed hands on the lap; clears whatever arm angle the previous action left behind.
        if (leftArm.current) leftArm.current.rotation.set(-0.45, 0, 0.12);
        if (rightArm.current) rightArm.current.rotation.set(-0.45, 0, -0.12);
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
        if (leftArm.current) leftArm.current.rotation.set(0.08, 0, -0.12);
        if (rightArm.current) rightArm.current.rotation.set(0.08, 0, 0.12);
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
        const jog = !isPartner && runSession.active;
        const tLeg = state.clock.elapsedTime * (jog ? 9 : 6);
        const tArm = jog ? tLeg : state.clock.elapsedTime * 2;
        leftLeg.current.rotation.x = Math.sin(tLeg) * (jog ? 0.75 : 0.6);
        rightLeg.current.rotation.x = Math.sin(tLeg + Math.PI) * (jog ? 0.75 : 0.6);
        // Jogging: arms swing opposite the legs, bent forward a little.
        leftArm.current.rotation.x = (jog ? -0.35 : 0) + Math.sin(tArm + (jog ? 0 : Math.PI)) * (jog ? 0.55 : 0.25);
        rightArm.current.rotation.x = (jog ? -0.35 : 0) + Math.sin(tArm + (jog ? Math.PI : 0)) * (jog ? 0.55 : 0.25);
        if (jog && groupRef.current) sampleRun(groupRef.current.position.x, groupRef.current.position.z, performance.now());
        if (jog && groupRef.current) groupRef.current.position.y = (getGroundY ? getGroundY(groupRef.current.position.x, groupRef.current.position.z) : 0) + Math.abs(Math.sin(tLeg)) * 0.05;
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
    // Umbrella: right hand held up in front, the canopy over the head.
    // Joy: both arms up in a little cheer.
    if (eyeMood === 'joy' && avatar.pose === 'IDLE' && !isMoving) {
        const w = Math.sin(state.clock.elapsedTime * 10) * 0.18;
        if (leftArm.current) leftArm.current.rotation.set(0, 0, -2.5 - w);
        if (rightArm.current) rightArm.current.rotation.set(0, 0, 2.5 + w);
    }
    if (umbrella && avatar.pose === 'IDLE' && rightArm.current) rightArm.current.rotation.set(-0.55 + (isMoving ? Math.sin(state.clock.elapsedTime * 6) * 0.04 : 0), 0, 0.42);
  });
  // After every pose: when an arm swings in toward the chest (hands meeting in front to hold a cup or a bowl),
  // move its shoulder pivot out a little so the upper arm never sinks into the body or the clothes.
  useFrame(() => {
    for (const [ref, side] of [[leftArm, -1], [rightArm, 1]] as const) {
      const g = ref.current; if (!g) continue;
      const pitch = Math.abs(Math.sin(g.rotation.x));
      const inward = Math.min(1.2, Math.max(0, -side * g.rotation.z));
      g.position.x = side * (armX + 0.055 * Math.sin(inward) * (0.4 + 0.6 * pitch) + 0.012 * pitch);
    }
  });

  const skinToneMap: Record<string, string> = {
    TONE1: '#ffdecb',
    TONE2: '#f2c4a4',
    TONE3: '#d79a7a',
    TONE4: '#b87958'
  };
  const skinColor = tannedSkin(skinToneMap[avatar.skinTone] ?? '#ffdecb', avatar.tan);
  const glowCheeks = ['happy', 'yummy', 'joy', 'full'].includes(eyeMood ?? '') || (eyeMood === 'bliss' && !flushSpan);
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
    grad.addColorStop(0, '#9d84f2');
    grad.addColorStop(0.55, '#a9b8fb');
    grad.addColorStop(1, '#b9e6ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  const neonGradientTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 8; canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, '#ff3fa4');
    grad.addColorStop(0.5, '#f6ff3b');
    grad.addColorStop(1, '#3bf0a0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 8, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  const floralTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffd54a'; ctx.fillRect(0, 0, 128, 128);
    const flower = (x: number, y: number, petal: string, r: number) => {
        ctx.fillStyle = petal;
        for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#e8892b'; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, Math.PI * 2); ctx.fill();
    };
    [[18, 20, '#ffffff'], [70, 14, '#ff9fb0'], [108, 40, '#ffffff'], [44, 58, '#ffffff'], [96, 88, '#ff9fb0'], [20, 100, '#ff9fb0'], [64, 110, '#ffffff']].forEach(([x, y, c]) => flower(x as number, y as number, c as string, 6));
    ctx.fillStyle = '#7cc35a';
    [[40, 30], [90, 60], [30, 80], [110, 116]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x, y, 5, 2.5, 0.6, 0, Math.PI * 2); ctx.fill(); });
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1.5);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Small-flower prints for the new outfits (white blooms on lime, white/sky blooms on cornflower blue).
  const printTexture = useMemo(() => {
    const make = (bg: string, petals: string[], heart: string) => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d')!;
      g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
      [[16, 18], [60, 10], [104, 30], [38, 56], [86, 70], [14, 96], [60, 108], [112, 112]].forEach(([x, y], i) => {
        g.fillStyle = petals[i % petals.length];
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.2, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = heart; g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill();
      });
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.5);
      return t;
    };
    return { lime: make('#b5e36b', ['#ffffff'], '#fff2a8'), blue: make('#5b8fe0', ['#ffffff', '#cfe6ff'], '#ffe27a') };
  }, []);

  const getLegColor = () => {
    switch(avatar.outfit) {
        case 'MIX': return mixLegColor(avatar.bottom, skinColor);
        case 'GRASS_ONEPIECE': case 'RED_ONEPIECE': case 'BROWN_BIKINI': case 'WHITE_UNDERWEAR': case 'PINK_BIKINI': case 'BLACK_ONEPIECE': case 'NEON_ONEPIECE': case 'SKY_BIKINI_SKIRT': case 'PURPLE_BIKINI_GRADIENT_SKIRT': if (avatar.bottom) return mixLegColor(avatar.bottom, skinColor); break;
        case 'GPP_HOODIE': return '#3b5b8a';
        case 'WHITE_LONG_DRESS': case 'OFFSHOULDER_SKIRT': case 'GREEN_TANK_FLORAL': case 'LAVENDER_CARDIGAN': return skinColor;
        case 'LIME_FLORAL_TUBE': case 'BLUE_FLORAL_CROP_SET': case 'BROWN_TANK_LILAC_WRAP': return skinColor;
        case 'NEON_ONEPIECE': return skinColor;
        case 'WHITE_SPA_ROBE': case 'WHITE_TOWEL_WRAP': return skinColor;
        case 'JEANS_BLOUSE': return '#3498db'; 
        case 'YELLOW_SHORTS': return '#333'; 
        case 'GREEN_ONEPIECE': return skinColor;
        case 'BURGUNDY_SWEAT_JEAN_SKIRT': return '#7a1f2b';
        case 'BLACK_CHIC': return skinColor; 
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
    const legMode = legModeFor(avatar.pose);
    const torsoHipY = -torsoH / 2;
    const shoulderWidth = torsoW;
    const torsoHeight = torsoH;
    const torsoDepth = torsoD;

    switch(avatar.outfit) {
        case 'MIX':
            return <group position={[0, bodyCenterY, 0]}><MixOutfit top={avatar.top} bottom={avatar.bottom} skin={skinColor} legMode={legMode} w={shoulderWidth} h={torsoHeight} d={torsoDepth} legH={legH} /></group>;
        case 'GRASS_ONEPIECE':
        case 'RED_ONEPIECE': {
            const c = avatar.outfit === 'RED_ONEPIECE' ? '#e0303a' : '#5cbf4a';
            const dark = avatar.outfit === 'RED_ONEPIECE' ? '#b8202a' : '#469a38';
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.02, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.02} y0={(-0.02) - (torsoHeight - 0.06) / 2} y1={(-0.02) + (torsoHeight - 0.06) / 2} mw={0.0100} md={0.0150} /><meshToonMaterial color={c} /></mesh>
                    <ShoulderStraps w={shoulderWidth} h={torsoHeight} d={torsoDepth} x={shoulderWidth / 2 - 0.06} width={0.03} color={dark} />
                    <mesh position={[0, torsoHeight / 2 - 0.08, torsoDepth / 2 + 0.017]}><boxGeometry args={[0.12, 0.006, 0.004]} /><meshToonMaterial color={dark} /></mesh>
                    <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.08) / 2} y1={(-0.25) + (0.08) / 2} mw={0.0060} md={0.0125} /><meshToonMaterial color={c} /></mesh>
                </group>
            );
        }
        case 'BROWN_BIKINI':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, 0.1, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.1} y0={(0.1) - (0.14) / 2} y1={(0.1) + (0.14) / 2} mw={0.0100} md={0.0200} /><meshToonMaterial color="#8a5a3c" /></mesh>
                    <mesh position={[0, 0.1, torsoDepth / 2 + 0.022]}><sphereGeometry args={[0.016, 8, 6]} /><meshToonMaterial color="#d9b27a" /></mesh>
                    <mesh position={[0, -0.22, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.22} y0={(-0.22) - (0.12) / 2} y1={(-0.22) + (0.12) / 2} mw={0.0060} md={0.0080} /><meshToonMaterial color="#8a5a3c" /></mesh>
                    {[-1, 1].map(side => <mesh key={side} position={[side * (shoulderWidth / 2 + 0.008), -0.2, 0.02]}><sphereGeometry args={[0.014, 8, 6]} /><meshToonMaterial color="#d9b27a" /></mesh>)}
                </group>
            );
        case 'WHITE_UNDERWEAR':
            // Plain white underwear: a soft bralette and briefs, what's left when all clothes are off.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, 0.1, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.1} y0={0.1 - 0.065} y1={0.1 + 0.065} mw={0.0100} md={0.0200} /><meshToonMaterial color="#fbfaf6" /></mesh>
                    <mesh position={[0, 0.1 - 0.06, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.04} y0={0.04 - 0.008} y1={0.04 + 0.008} mw={0.0135} md={0.0235} /><meshToonMaterial color="#ecebe5" /></mesh>
                    <mesh position={[0, -0.22, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.22} y0={-0.22 - 0.06} y1={-0.22 + 0.06} mw={0.0060} md={0.0080} /><meshToonMaterial color="#fbfaf6" /></mesh>
                    <mesh position={[0, -0.165, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.165} y0={-0.165 - 0.007} y1={-0.165 + 0.007} mw={0.0095} md={0.0115} /><meshToonMaterial color="#ecebe5" /></mesh>
                </group>
            );
        case 'WHITE_SPA_ROBE':
        case 'WHITE_TOWEL_WRAP':
            return <group position={[0, bodyCenterY, 0]}><SpaOutfit robe={avatar.outfit === 'WHITE_SPA_ROBE'} skin={skinColor} legs={legMode} /></group>;
        case 'PINK_BIKINI':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Skin Torso */}
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    {/* Bikini Top (continuous wrap) */}
                    <mesh position={[0, 0.1, 0]}>
                        <BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.1} y0={(0.1) - (0.15) / 2} y1={(0.1) + (0.15) / 2} mw={0.0100} md={0.0200} />
                        <meshToonMaterial color="#ff69b4" />
                    </mesh>
                    {/* Bikini Bottom */}
                    <mesh position={[0, -0.22, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.22} y0={(-0.22) - (0.12) / 2} y1={(-0.22) + (0.12) / 2} mw={0.0060} md={0.0080} /><meshToonMaterial color="#ff69b4" /></mesh>
                </group>
            );
        case 'SKY_BIKINI_SKIRT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Skin Torso */}
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    {/* Bikini Top */}
                    <mesh position={[0, 0.1, 0]}>
                        <BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.1} y0={(0.1) - (0.15) / 2} y1={(0.1) + (0.15) / 2} mw={0.0100} md={0.0200} />
                        <meshToonMaterial color="#7ecbff" />
                    </mesh>
                    {/* Skirt (fitted) — also covers the bikini bottom */}
                    <Hem color="#7ecbff" width={shoulderWidth + 0.03} depth={torsoDepth + 0.05} topY={-0.14} hipY={torsoHipY} below={0.05} legLength={legH} mode={legMode} />
                </group>
            );
        case 'PURPLE_BIKINI_GRADIENT_SKIRT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Skin Torso */}
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    {/* Bikini Top */}
                    <mesh position={[0, 0.1, 0]}>
                        <BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.1} y0={(0.1) - (0.15) / 2} y1={(0.1) + (0.15) / 2} mw={0.0100} md={0.0200} />
                        <meshToonMaterial color="#9077ee" />
                    </mesh>
                    {/* Bikini Bottom */}
                    <mesh position={[0, -0.25, 0]}>
                        <BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.1) / 2} y1={(-0.25) + (0.1) / 2} mw={0.0060} md={0.0080} />
                        <meshToonMaterial color="#9077ee" />
                    </mesh>
                    {/* Gradient Skirt (fitted) */}
                    <Hem color="white" map={purpleGradientSkirtTexture} width={shoulderWidth + 0.03} depth={torsoDepth + 0.05} topY={-0.02} hipY={torsoHipY} below={0.06} legLength={legH} mode={legMode} />
                </group>
            );
        case 'BLACK_ONEPIECE':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#2d3436" /></mesh>
                    {/* White check mark */}
                    <mesh position={[0.03, 0.08, 0.12]} rotation={[0, 0, Math.PI - 0.2]} scale={[-0.28, 0.28, 0.28]}>
                        <shapeGeometry args={[checkMarkShape]} />
                        <meshBasicMaterial color="white" side={THREE.DoubleSide} />
                    </mesh>
                    <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.1) / 2} y1={(-0.25) + (0.1) / 2} mw={0.0060} md={0.0080} /><meshToonMaterial color="#2d3436" /></mesh>
                </group>
            );
        case 'BLACK_BOXERS':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.15) / 2} y1={(-0.25) + (0.15) / 2} mw={0.0060} md={0.0080} /><meshToonMaterial color="#2d3436" /></mesh>
                </group>
            );
        case 'BLACK_RASHGUARD':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#2d3436" /></mesh>
                    <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.1) / 2} y1={(-0.25) + (0.1) / 2} mw={0.0060} md={0.0080} /><meshToonMaterial color="#2d3436" /></mesh>
                </group>
            );
        case 'JEANS_BLOUSE': 
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="white" /></mesh>
                    <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.1) / 2} y1={(-0.25) + (0.1) / 2} mw={0.0100} md={0.0100} /><meshToonMaterial color="#3498db" /></mesh>
                </group>
            );
        case 'YELLOW_SHORTS':
            return (
                <group position={[0, bodyCenterY, 0]}>
                     <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#f1c40f" /></mesh>
                     <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.1) / 2} y1={(-0.25) + (0.1) / 2} mw={0.0100} md={0.0100} /><meshToonMaterial color="#333" /></mesh>
                </group>
            );
        case 'GREEN_ONEPIECE': {
            const skirtHeight = 0.42;
            const skirtTopY = -0.04;
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Base body shape */}
                    <mesh>
                        <RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} />
                        <meshToonMaterial color={skinColor} />
                    </mesh>
                    {/* Dress bodice: full torso height so no skin edge shows through */}
                    <mesh position={[0, -0.005, 0]}>
                        <BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.005} y0={(-0.005) - (torsoHeight - 0.01) / 2} y1={(-0.005) + (torsoHeight - 0.01) / 2} mw={0.0200} md={0.0300} />
                        <meshToonMaterial color="#6fbf4b" />
                    </mesh>
                    {/* Thin straps */}
                    <ShoulderStraps w={shoulderWidth} h={torsoHeight} d={torsoDepth} x={shoulderWidth / 2 - 0.055} width={0.03} color="#6fbf4b" />
                    {/* Fitted midi skirt */}
                    <Hem color="#5aa63c" width={shoulderWidth + 0.06} depth={torsoDepth + 0.08} topY={skirtTopY} hipY={torsoHipY} below={Math.max(0, torsoHipY - (skirtTopY - skirtHeight + 0.02))} legLength={legH} mode={legMode} />
                </group>
            );
        }
        case 'BURGUNDY_SWEAT_JEAN_SKIRT': {
            const skirtHeight = 0.26;
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Base body shape */}
                    <mesh>
                        <RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} />
                        <meshToonMaterial color={skinColor} />
                    </mesh>
                    {/* Burgundy sweatshirt */}
                    <mesh position={[0, 0, 0]}>
                        <BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0} y0={(0) - (torsoHeight * 0.98) / 2} y1={(0) + (torsoHeight * 0.98) / 2} mw={0.0250} md={0.0300} />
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
                    {/* Denim long skirt: flared when standing, draped over the lap when seated */}
                    {legMode === 'standing'
                        ? <mesh position={[0, -torsoHeight / 2 - skirtHeight / 2 + 0.04, 0]}>
                            <cylinderGeometry args={[shoulderWidth * 0.5, shoulderWidth * 0.68, skirtHeight, 32]} />
                            <meshToonMaterial color="#2f4f7b" />
                        </mesh>
                        : <Hem color="#2f4f7b" width={shoulderWidth + 0.06} depth={torsoDepth + 0.08} topY={torsoHipY + 0.04} hipY={torsoHipY} below={skirtHeight - 0.04} legLength={legH} mode={legMode} />}
                </group>
            );
        }
        case 'BLACK_CHIC':
             // All-black dress: fitted bodice, thin straps, satin waist sash and a midi A-line skirt.
             return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.02, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.02} y0={(-0.02) - (torsoHeight - 0.04) / 2} y1={(-0.02) + (torsoHeight - 0.04) / 2} mw={0.0200} md={0.0300} /><meshToonMaterial color="#1e1f24" /></mesh>
                    <ShoulderStraps w={shoulderWidth} h={torsoHeight} d={torsoDepth} x={shoulderWidth / 2 - 0.055} width={0.028} color="#1e1f24" />
                    <mesh position={[0, -0.06, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.06} y0={(-0.06) - (0.04) / 2} y1={(-0.06) + (0.04) / 2} mw={0.0300} md={0.0400} /><meshToonMaterial color="#3a3c44" polygonOffset polygonOffsetFactor={-1} /></mesh>
                    <Hem color="#1e1f24" width={shoulderWidth + 0.08} depth={torsoDepth + 0.1} topY={-0.08} hipY={torsoHipY} below={0.22} legLength={legH} mode={legMode} />
                </group>
             );
        case 'WHITE_LONG_DRESS':
            // Flowy white maxi dress: thin straps, a smocked bodice, ribbon at the waist and a lace-trimmed hem.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.03, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.03} y0={(-0.03) - (torsoHeight - 0.06) / 2} y1={(-0.03) + (torsoHeight - 0.06) / 2} mw={0.0200} md={0.0300} /><meshToonMaterial color="#fffdf8" /></mesh>
                    <ShoulderStraps w={shoulderWidth} h={torsoHeight} d={torsoDepth} x={shoulderWidth / 2 - 0.06} width={0.022} color="#fffdf8" />
                    {[0.12, 0.07, 0.02].map(y => <mesh key={y} position={[0, y, torsoDepth / 2 + 0.031]}><boxGeometry args={[shoulderWidth - 0.04, 0.006, 0.004]} /><meshToonMaterial color="#efe6d6" /></mesh>)}
                    <mesh position={[0, -0.07, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.07} y0={(-0.07) - (0.03) / 2} y1={(-0.07) + (0.03) / 2} mw={0.0300} md={0.0400} /><meshToonMaterial color="#f2d7c9" polygonOffset polygonOffsetFactor={-1} /></mesh>
                    <Hem color="#fffdf8" width={shoulderWidth + 0.1} depth={torsoDepth + 0.12} topY={-0.08} hipY={torsoHipY} below={0.3} legLength={legH} mode={legMode} />
                </group>
            );
        case 'OFFSHOULDER_SKIRT':
            // Off-shoulder ruffled blouse (bare shoulders) with a rose pleated midi skirt.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.06, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.06} y0={(-0.06) - (torsoHeight - 0.14) / 2} y1={(-0.06) + (torsoHeight - 0.14) / 2} mw={0.0200} md={0.0300} /><meshToonMaterial color="#fff3e6" /></mesh>
                    {/* Ruffled neckline band sitting across the upper arms */}
                    <mesh position={[0, 0.15, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.15} y0={(0.15) - (0.07) / 2} y1={(0.15) + (0.07) / 2} mw={0.0800} md={0.0400} /><meshToonMaterial color="#fff3e6" /></mesh>
                    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.2 + i * 0.05, 0.11, torsoDepth / 2 + 0.045]} scale={[1, 0.7, 0.45]}><sphereGeometry args={[0.03, 8, 6]} /><meshToonMaterial color="#fff8ef" /></mesh>)}
                    <Hem color="#e7a9b6" width={shoulderWidth + 0.06} depth={torsoDepth + 0.09} topY={-0.12} hipY={torsoHipY} below={0.17} legLength={legH} mode={legMode} />
                </group>
            );
        case 'LAVENDER_CARDIGAN':
            // Signature look: ivory lace cami under an open, cropped lavender knit cardigan, with an ivory satin midi skirt.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.03, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.03} y0={(-0.03) - (torsoHeight - 0.08) / 2} y1={(-0.03) + (torsoHeight - 0.08) / 2} mw={0.0100} md={0.0150} /><meshToonMaterial color="#fbf3e6" /></mesh>
                    {/* Cropped cardigan: back and sleeves-top panel, two front panels leaving a gap in the middle */}
                    <mesh position={[0, 0.07, -0.01]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.07} y0={(0.07) - (torsoHeight * 0.62) / 2} y1={(0.07) + (torsoHeight * 0.62) / 2} mw={0.0300} md={0.0250} /><meshToonMaterial color="#c9b3ef" /></mesh>
                    {/* Open front: the lace cami shows through a soft gap that follows the round body */}
                    <mesh position={[0, 0, -0.01]}><CurvedPrintGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} size={0.075} sizeY={torsoHeight * 0.58} cy={0.07} lift={0.028} /><meshToonMaterial color="#fbf3e6" /></mesh>
                    {/* Ribbed hem and buttons */}
                    <mesh position={[0, 0.07 - torsoHeight * 0.31, 0.005]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={0.07 - torsoHeight * 0.31} y0={(0.07 - torsoHeight * 0.31) - (0.035) / 2} y1={(0.07 - torsoHeight * 0.31) + (0.035) / 2} mw={0.0350} md={0.0350} /><meshToonMaterial color="#b49ae6" /></mesh>
                    {[0.12, 0.04, -0.04].map(y => <mesh key={y} position={[0.045, y, torsoDepth / 2 + 0.05]}><sphereGeometry args={[0.011, 8, 6]} /><meshToonMaterial color="#fff6e8" /></mesh>)}
                    
                    <Hem color="#f4ece0" width={shoulderWidth + 0.07} depth={torsoDepth + 0.09} topY={-0.1} hipY={torsoHipY} below={0.24} legLength={legH} mode={legMode} />
                </group>
            );
        case 'LIME_FLORAL_TUBE':
            // Strapless lime tube dress with a white-flower print, one fabric from the bust to the hem:
            // the bodice is a shell on the body (same print as the skirt), shirring is drawn as soft bands
            // that follow the round chest, a little sash hides the seam and the skirt flares from right there.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.05, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.05} y0={(-0.05) - (torsoHeight - 0.12) / 2} y1={(-0.05) + (torsoHeight - 0.12) / 2} mw={0.0200} md={0.0300} /><meshToonMaterial color="white" map={printTexture.lime} /></mesh>
                    {/* Shirring: thin raised bands wrapping the bust */}
                    {[0.075, 0.045, 0.015].map(y => <mesh key={y} position={[0, y, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={y} y0={y - 0.004} y1={y + 0.004} mw={0.0235} md={0.0335} /><meshToonMaterial color="#9fcf58" /></mesh>)}
                    {/* Folded top edge of the tube */}
                    <mesh position={[0, torsoHeight / 2 - 0.065, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={torsoHeight / 2 - 0.065} y0={(torsoHeight / 2 - 0.065) - 0.014} y1={(torsoHeight / 2 - 0.065) + 0.014} mw={0.0255} md={0.0355} /><meshToonMaterial color="#a6d65c" /></mesh>
                    {/* Soft sash at the waist where the skirt begins */}
                    <mesh position={[0, -0.075, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.075} y0={-0.075 - 0.016} y1={-0.075 + 0.016} mw={0.036} md={0.046} /><meshToonMaterial color="#9fcf58" polygonOffset polygonOffsetFactor={-2} /></mesh>
                    <Hem color="white" map={printTexture.lime} width={shoulderWidth + 0.06} depth={torsoDepth + 0.08} topY={-0.08} hipY={torsoHipY} below={0.26} legLength={legH} mode={legMode} />
                </group>
            );
        case 'BLUE_FLORAL_CROP_SET':
            // Blue floral crop top (bare midriff) with white shorts.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, torsoHeight / 2 - torsoHeight * 0.28, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={torsoHeight / 2 - torsoHeight * 0.28} y0={(torsoHeight / 2 - torsoHeight * 0.28) - (torsoHeight * 0.56) / 2} y1={(torsoHeight / 2 - torsoHeight * 0.28) + (torsoHeight * 0.56) / 2} mw={0.0175} md={0.0250} /><meshToonMaterial color="white" map={printTexture.blue} /></mesh>
                    <mesh position={[0, torsoHeight / 2 - torsoHeight * 0.56, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={torsoHeight / 2 - torsoHeight * 0.56} y0={(torsoHeight / 2 - torsoHeight * 0.56) - (0.025) / 2} y1={(torsoHeight / 2 - torsoHeight * 0.56) + (0.025) / 2} mw={0.0225} md={0.0300} /><meshToonMaterial color="#4a7bd0" /></mesh>
                    {/* White shorts: waistband, seat and two short legs with rolled cuffs */}
                    <mesh position={[0, -torsoHeight / 2 + 0.06, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-torsoHeight / 2 + 0.06} y0={(-torsoHeight / 2 + 0.06) - (0.12) / 2} y1={(-torsoHeight / 2 + 0.06) + (0.12) / 2} mw={0.0200} md={0.0250} /><meshToonMaterial color="#fbfaf6" /></mesh>
                    <mesh position={[0, -torsoHeight / 2 + 0.115, torsoDepth / 2 + 0.027]}><boxGeometry args={[shoulderWidth + 0.02, 0.012, 0.004]} /><meshToonMaterial color="#e7e3da" /></mesh>
                    {[-1, 1].map(sd => <group key={sd}>
                        <mesh position={[sd * 0.085, -torsoHeight / 2 - 0.015, 0]}><RoundTorsoGeometry args={[0.16, 0.08, torsoDepth * 0.8]} opts={BAND_ROUND} /><meshToonMaterial color="#fbfaf6" /></mesh>
                        <mesh position={[sd * 0.085, -torsoHeight / 2 - 0.055, 0]}><RoundTorsoGeometry args={[0.165, 0.024, torsoDepth * 0.8 + 0.008]} opts={BAND_ROUND} /><meshToonMaterial color="#efece4" /></mesh>
                    </group>)}
                </group>
            );
        case 'BROWN_TANK_LILAC_WRAP': {
            // Cocoa ribbed tank top (wide straps out on the shoulders, scoop neck) with a pale-lilac sarong:
            // a length of cloth wrapped round, its front panel overlapping across the body and knotted at the left hip.
            const skirtW = shoulderWidth + 0.1, skirtD = torsoDepth + 0.12, skirtTop = -0.1, skirtBelow = 0.34;
            const drape = legMode === 'standing' || legMode === 'active';
            const panelH = skirtTop - torsoHipY + (legMode === 'active' ? 0.05 : skirtBelow);
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.01, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.01} y0={(-0.01) - (torsoHeight - 0.03) / 2} y1={(-0.01) + (torsoHeight - 0.03) / 2} mw={0.0150} md={0.0200} /><meshToonMaterial color="#8a5a3c" /></mesh>
                    <ShoulderStraps w={shoulderWidth} h={torsoHeight} d={torsoDepth} x={shoulderWidth / 2 - 0.085} width={0.07} color="#8a5a3c" />
                    {[-0.08, -0.04, 0, 0.04, 0.08].map(x => <mesh key={x} position={[x, 0.0, torsoDepth / 2 + 0.021]}><boxGeometry args={[0.004, torsoHeight - 0.16, 0.003]} /><meshToonMaterial color="#7a4d31" /></mesh>)}
                    <Hem color="#d9c9f2" width={skirtW} depth={skirtD} topY={skirtTop} hipY={torsoHipY} below={skirtBelow} legLength={legH} mode={legMode} />
                    {drape && <>
                        {/* Front panel of the wrap: a second layer of cloth over the front, its edge crossing the body */}
                        <mesh position={[0, skirtTop - panelH / 2, 0]} scale={[skirtW / 2 + 0.012, 1, skirtD / 2 + 0.012]}>
                            <cylinderGeometry args={[0.93, 1.13, panelH, 24, 1, true, -1.25, 1.75]} />
                            <meshToonMaterial color="#d2c0ee" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} />
                        </mesh>
                        {/* Soft folds gathered toward the knot */}
                        {[0.05, 0.11, 0.17].map((dx, k) => <mesh key={k} position={[-0.12 + dx * 0.6, skirtTop - 0.08 - k * 0.04, torsoDepth / 2 + 0.07]} rotation={[0.05, 0, 0.35 + k * 0.12]}><capsuleGeometry args={[0.006, 0.13 + k * 0.05, 4, 6]} /><meshToonMaterial color="#bfaae2" /></mesh>)}
                    </>}
                    {/* Knot at the left hip with two short ends */}
                    <mesh position={[-0.13, -0.11, torsoDepth / 2 + 0.06]} scale={[1.2, 0.9, 0.7]}><sphereGeometry args={[0.04, 10, 8]} /><meshToonMaterial color="#cdb9ee" /></mesh>
                    {[-0.03, 0.03].map((x, i) => <mesh key={x} position={[-0.13 + x, -0.17, torsoDepth / 2 + 0.06]} rotation={[0, 0, i ? -0.25 : 0.25]}><boxGeometry args={[0.04, 0.1, 0.01]} /><meshToonMaterial color="#cdb9ee" /></mesh>)}
                </group>
            );
        }
        case 'GREEN_TANK_FLORAL':
            // Grass-green ribbed tank top with a yellow floral midi skirt.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.02, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.02} y0={(-0.02) - (torsoHeight - 0.06) / 2} y1={(-0.02) + (torsoHeight - 0.06) / 2} mw={0.0150} md={0.0200} /><meshToonMaterial color="#7cc35a" /></mesh>
                    <ShoulderStraps w={shoulderWidth} h={torsoHeight} d={torsoDepth} x={shoulderWidth / 2 - 0.07} width={0.05} color="#7cc35a" />
                    {[-0.08, -0.04, 0, 0.04, 0.08].map(x => <mesh key={x} position={[x, 0.02, torsoDepth / 2 + 0.021]}><boxGeometry args={[0.004, torsoHeight - 0.14, 0.003]} /><meshToonMaterial color="#6aae4a" /></mesh>)}
                    <Hem color="white" map={floralTexture} width={shoulderWidth + 0.08} depth={torsoDepth + 0.1} topY={-0.1} hipY={torsoHipY} below={0.2} legLength={legH} mode={legMode} />
                </group>
            );
        case 'GPP_HOODIE':
            // Heather-grey oversized hoodie with an arched "gpp" logo, ribbed hem and a hood.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh position={[0, -0.01, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.01} y0={(-0.01) - (torsoHeight + 0.02) / 2} y1={(-0.01) + (torsoHeight + 0.02) / 2} mw={0.0250} md={0.0300} /><meshToonMaterial color="#b9bec4" /></mesh>
                    <mesh position={[0, -torsoHeight / 2 - 0.01, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-torsoHeight / 2 - 0.01} y0={(-torsoHeight / 2 - 0.01) - (0.05) / 2} y1={(-torsoHeight / 2 - 0.01) + (0.05) / 2} mw={0.0200} md={0.0250} /><meshToonMaterial color="#a6acb3" polygonOffset polygonOffsetFactor={-1} /></mesh>
                    {/* Hood resting on the back and the neckline */}
                    <mesh position={[0, torsoHeight / 2 - 0.01, -0.09]} rotation={[0.35, 0, 0]} scale={[1, 0.75, 0.9]}><sphereGeometry args={[0.14, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.6]} /><meshToonMaterial color="#b0b5bb" side={THREE.DoubleSide} /></mesh>
                    <mesh position={[0, torsoHeight / 2 - 0.005, 0.02]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.022, 8, 20]} /><meshToonMaterial color="#a6acb3" /></mesh>
                    {/* Arched logo */}
                    {['g', 'p', 'p'].map((ch, i) => <Text key={i} position={[(i - 1) * 0.07, 0.07 + (i === 1 ? 0.012 : 0), torsoDepth / 2 + 0.034]} rotation={[0, 0, (1 - i) * 0.12]} fontSize={0.085} color="#1f2d55" anchorX="center" anchorY="middle" fontWeight={900} outlineWidth={0.004} outlineColor="#ffffff">{ch}</Text>)}
                </group>
            );
        case 'NEON_ONEPIECE':
            // One-piece swimsuit with a neon pink → lemon → lime gradient and high-cut legs.
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color={skinColor} /></mesh>
                    <mesh position={[0, -0.02, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.02} y0={(-0.02) - (torsoHeight - 0.06) / 2} y1={(-0.02) + (torsoHeight - 0.06) / 2} mw={0.0100} md={0.0150} /><meshToonMaterial map={neonGradientTexture} color="white" /></mesh>
                    <ShoulderStraps w={shoulderWidth} h={torsoHeight} d={torsoDepth} x={shoulderWidth / 2 - 0.06} width={0.03} color="#ff3fa4" />
                    <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.08) / 2} y1={(-0.25) + (0.08) / 2} mw={0.0060} md={0.0125} /><meshToonMaterial color="#3bf0a0" /></mesh>
                </group>
            );
        case 'BLACK_SUIT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#2d3436" /></mesh>
                    <mesh position={[0, 0.1, 0.11]}><SoftBoxGeometry args={[0.05, 0.2, 0.01]} /><meshBasicMaterial color="white" /></mesh>
                </group>
            );
        case 'WHITE_SHIRT_JEANS':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="white" /></mesh>
                    <mesh position={[0, -0.25, 0]}><BodyShellGeometry w={shoulderWidth} h={torsoHeight} d={torsoDepth} at={-0.25} y0={(-0.25) - (0.1) / 2} y1={(-0.25) + (0.1) / 2} mw={0.0100} md={0.0100} /><meshToonMaterial color="#3498db" /></mesh>
                </group>
            );
        case 'NAVY_HOODIE':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#1a237e" /></mesh>
                    <mesh position={[0, 0.2, -0.1]} rotation={[0.5,0,0]}><torusGeometry args={[0.15, 0.05, 8, 16]} /><meshToonMaterial color="#1a237e" /></mesh>
                </group>
            );
        case 'GREY_HOODIE':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    <mesh><RoundTorsoGeometry args={[shoulderWidth, torsoHeight, torsoDepth]} /><meshToonMaterial color="#bdc3c7" /></mesh>
                    <mesh position={[0, 0.2, -0.1]} rotation={[0.5,0,0]}><torusGeometry args={[0.15, 0.05, 8, 16]} /><meshToonMaterial color="#bdc3c7" /></mesh>
                </group>
            );
        case 'YELLOW_RAINCOAT':
            return (
                <group position={[0, bodyCenterY, 0]}>
                    {/* Long raincoat to knee */}
                    <Hem color="#f1c40f" width={0.42} depth={0.28} topY={0.21} hipY={torsoHipY} below={0.24} legLength={legH} mode={legMode} />
                    {/* Front placket (stops at the hip when the coat drapes over the lap) */}
                    <mesh position={[0, legMode === 'standing' ? -0.14 : -0.02, 0.15]}>
                        <SoftBoxGeometry args={[0.1, legMode === 'standing' ? 0.7 : 0.46, 0.02]} />
                        <meshToonMaterial color="#f6c453" />
                    </mesh>
                    {/* Snap buttons */}
                    {[-0.32, -0.12, 0.08, 0.28].filter(y => legMode === 'standing' || y > torsoHipY).map((y, i) => (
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
                    {legMode === 'standing'
                        ? <mesh position={[0, -0.2, 0]}><coneGeometry args={[0.28, 0.6, 32]} /><meshToonMaterial color="#FFB7B2" /></mesh>
                        : <Hem color="#FFB7B2" width={0.4} depth={0.3} topY={-0.05} hipY={-0.2} below={0.25} legLength={legH} mode={legMode} />}
                </group>
            );
    }
  };

  const isShorts = avatar.outfit === 'WHITE_UNDERWEAR' || avatar.outfit === 'YELLOW_SHORTS' || avatar.outfit === 'BLACK_BOXERS' || avatar.outfit === 'PINK_BIKINI' || avatar.outfit === 'SKY_BIKINI_SKIRT' || avatar.outfit === 'PURPLE_BIKINI_GRADIENT_SKIRT' || avatar.outfit === 'BROWN_BIKINI';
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
  // Chibi proportions: the head is drawn larger and lifted so its base still meets the neck.
  const headPosY = headY + 0.22 * (HEAD_SCALE - 1) - 0.02;
  const legX = 0.1;
  // Pivot the arms a little below and inside the torso's top corner, so the rounded
  // shoulder ball (below) bridges arm and torso at any arm angle.
  const armX = torsoW / 2 + shoulderW / 2 + 0.008; // arms rest against the rounded body
  const armPivotY = shoulderY - 0.045;
  const shoulderBallR = armW * 0.66;
  const footY = -legH + footH / 2;
  const bootY = -legH + bootH / 2;
  const bareFootY = -legH + bareFootH / 2;
  const sandalY = -legH + footH / 4;
  const shoeCoverH = avatar.shoes === 'COGNAC_KNEE_BOOTS' ? 0.28 : avatar.shoes === 'CREAM_FLUFFY_BOOTS' ? 0.16 : avatar.shoes === 'BLACK_BOOTS' ? bootH
      : avatar.shoes === 'BAREFOOT' ? bareFootH
      : avatar.shoes === 'GREY_FLIPFLOPS' || avatar.shoes === 'PURPLE_FLIPFLOPS' ? bareFootH + 0.02
      : avatar.shoes === 'BLUE_SNEAKERS_SOCKS' ? footH + 0.07
      : avatar.shoes === 'BLACK_SANDALS' ? footH / 2 : footH;
  // End the leg inside the shoe collar; shared sole faces flicker when seated.
  const visibleLegH = legH - shoeCoverH + 0.012;

  // Helper to get arm color
  const getArmColor = () => {
      switch(avatar.outfit) {
        case 'MIX': return mixArmColor(avatar.top, skinColor);
        case 'WHITE_SPA_ROBE': return '#fffaf1';
        case 'WHITE_TOWEL_WRAP': return skinColor;
        case 'JEANS_BLOUSE': case 'WHITE_SHIRT_JEANS': return 'white';
        case 'YELLOW_SHORTS': case 'YELLOW_RAINCOAT': return '#f1c40f';
        case 'GREEN_ONEPIECE': return skinColor;
        case 'BURGUNDY_SWEAT_JEAN_SKIRT': return '#7a1f2b';
        case 'BLACK_SUIT': case 'BLACK_RASHGUARD': return '#2d3436';
        case 'GPP_HOODIE': return '#b9bec4';
        case 'LAVENDER_CARDIGAN': return '#c9b3ef';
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
  const faceScale = (FACE_SHAPES.find(f => f.id === avatar.face?.shape) ?? FACE_SHAPES[0]).scale;
  const isSCurl = avatar.hairstyle === 'SCURL_MEDIUM' || avatar.hairstyle === 'SCURL_SOFT';
  const isPixie = avatar.hairstyle === 'PIXIE_BLACK';
  /** How far hair pins sit from the head centre: fuller styles push them out so they never sink in. */
  const pinR = isHippie ? 0.282 : isSCurl && avatar.hairstyle !== 'SCURL_SOFT' ? 0.272 : 0.262;
  const hairColor = isPixie ? '#1c1b1f' : isBob ? '#2d3436' : "#5e412f";
  const showRainHood = avatar.outfit === 'YELLOW_RAINCOAT';
  const isBurgundySweat = avatar.outfit === 'BURGUNDY_SWEAT_JEAN_SKIRT';
  const armSleeveExtra = isBurgundySweat ? 0.06 : 0;
  const armHUsed = armH + armSleeveExtra;
  const handHUsed = isBurgundySweat ? handH * 0.7 : handH;

  const necklaceHalfWidth = avatar.outfit === 'WHITE_SPA_ROBE' || avatar.outfit === 'WHITE_TOWEL_WRAP' ? 0.235 : avatar.outfit === 'YELLOW_RAINCOAT' ? 0.24 : (isBurgundySweat ? 0.23 : 0.212);
  const necklaceHalfDepth = avatar.outfit === 'WHITE_SPA_ROBE' ? 0.19 : avatar.outfit === 'WHITE_TOWEL_WRAP' ? 0.165 : avatar.outfit === 'YELLOW_RAINCOAT' ? 0.18 : (isBurgundySweat ? 0.175 : (avatar.outfit === 'GREEN_ONEPIECE' ? 0.165 : 0.152));

  const initialGroundY = getGroundY ? getGroundY(avatar.position[0], avatar.position[2]) : 0;

  return (
    <group ref={groupRef} position={[avatar.position[0], (avatar.position[1] ?? 0) + initialGroundY, avatar.position[2]]}>
      {avatar.pose === 'RIDE' && <group position={[0, -0.22, 0]}><Bicycle movingRef={bikeMoving} /></group>}
      <group position={[0, 0, 0]}>
        <group position={[0, hipY, 0]}>
           <group ref={leftLeg} position={[-legX, 0, 0]}>
              <SoftLeg length={visibleLegH} legW={legW} color={isShorts ? skinColor : getLegColor()} />
              {avatar.shoes === 'RED_CANVAS' && <RoundSneaker color="#e74c3c" legH={legH} footW={footW} footH={footH} footD={footD} />}
              {avatar.shoes === 'GREEN_SNEAKERS' && <RoundSneaker color="#2ecc71" legH={legH} footW={footW} footH={footH} footD={footD} />}
              {avatar.shoes === 'BLACK_BOOTS' && <group><RoundSneaker color="#2d3436" legH={legH} footW={footW} footH={footH} footD={footD} /><mesh position={[0, -legH + bootH / 2 + 0.03, 0]}><cylinderGeometry args={[legW * 0.6, legW * 0.62, bootH - 0.02, 20]} /><meshToonMaterial color="#2d3436" /></mesh></group>}
              {avatar.shoes === 'BLACK_SANDALS' && <group position={[0, -legH, 0.025]}><mesh position={[0, 0.011, 0]} scale={[footW * 0.55, 0.011, footD * 0.56]}><cylinderGeometry args={[1, 1, 2, 24]} /><meshToonMaterial color="#2d3436" /></mesh><mesh position={[0, 0.022, -0.004]} scale={[footW * 0.45, footH * 0.55, footD * 0.47]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={skinColor} /></mesh>{[0.03, -0.03].map(z => <mesh key={z} position={[0, 0.034, z]} scale={[1, 0.5, 1]}><torusGeometry args={[footW * 0.44, 0.008, 6, 20, Math.PI]} /><meshToonMaterial color="#2d3436" /></mesh>)}</group>}
              {(avatar.shoes === 'COGNAC_KNEE_BOOTS' || avatar.shoes === 'CREAM_FLUFFY_BOOTS') && <FancyBoot kind={avatar.shoes} legLength={legH} legW={legW} legD={legD} footW={footW} footD={footD} />}
              {avatar.shoes === 'GREY_SNEAKERS' && <RoundSneaker color="#95a5a6" legH={legH} footW={footW} footH={footH} footD={footD} />}
              {avatar.shoes === 'BLACK_SNEAKERS_M' && <RoundSneaker color="#2d3436" legH={legH} footW={footW} footH={footH} footD={footD} />}
              <ExtraShoe kind={avatar.shoes} legH={legH} legW={legW} legD={legD} footW={footW} footH={footH} footD={footD} bareFootH={bareFootH} skin={skinColor} />
              {avatar.shoes === 'BAREFOOT' && (
                  <mesh position={[0, -legH, 0.022]} scale={[footW * 0.46, bareFootH * 1.25, footD * 0.48]}>
                      <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                      <meshToonMaterial color={skinColor} />
                  </mesh>
              )}
           </group>
           <group ref={rightLeg} position={[legX, 0, 0]}>
               <SoftLeg length={visibleLegH} legW={legW} color={isShorts ? skinColor : getLegColor()} />
              {avatar.shoes === 'RED_CANVAS' && <RoundSneaker color="#e74c3c" legH={legH} footW={footW} footH={footH} footD={footD} />}
              {avatar.shoes === 'GREEN_SNEAKERS' && <RoundSneaker color="#2ecc71" legH={legH} footW={footW} footH={footH} footD={footD} />}
              {avatar.shoes === 'BLACK_BOOTS' && <group><RoundSneaker color="#2d3436" legH={legH} footW={footW} footH={footH} footD={footD} /><mesh position={[0, -legH + bootH / 2 + 0.03, 0]}><cylinderGeometry args={[legW * 0.6, legW * 0.62, bootH - 0.02, 20]} /><meshToonMaterial color="#2d3436" /></mesh></group>}
              {avatar.shoes === 'BLACK_SANDALS' && <group position={[0, -legH, 0.025]}><mesh position={[0, 0.011, 0]} scale={[footW * 0.55, 0.011, footD * 0.56]}><cylinderGeometry args={[1, 1, 2, 24]} /><meshToonMaterial color="#2d3436" /></mesh><mesh position={[0, 0.022, -0.004]} scale={[footW * 0.45, footH * 0.55, footD * 0.47]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={skinColor} /></mesh>{[0.03, -0.03].map(z => <mesh key={z} position={[0, 0.034, z]} scale={[1, 0.5, 1]}><torusGeometry args={[footW * 0.44, 0.008, 6, 20, Math.PI]} /><meshToonMaterial color="#2d3436" /></mesh>)}</group>}
              {(avatar.shoes === 'COGNAC_KNEE_BOOTS' || avatar.shoes === 'CREAM_FLUFFY_BOOTS') && <FancyBoot kind={avatar.shoes} legLength={legH} legW={legW} legD={legD} footW={footW} footD={footD} />}
              {avatar.shoes === 'GREY_SNEAKERS' && <RoundSneaker color="#95a5a6" legH={legH} footW={footW} footH={footH} footD={footD} />}
              {avatar.shoes === 'BLACK_SNEAKERS_M' && <RoundSneaker color="#2d3436" legH={legH} footW={footW} footH={footH} footD={footD} />}
              <ExtraShoe kind={avatar.shoes} legH={legH} legW={legW} legD={legD} footW={footW} footH={footH} footD={footD} bareFootH={bareFootH} skin={skinColor} />
              {avatar.shoes === 'BAREFOOT' && (
                  <mesh position={[0, -legH, 0.022]} scale={[footW * 0.46, bareFootH * 1.25, footD * 0.48]}>
                      <sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                      <meshToonMaterial color={skinColor} />
                  </mesh>
              )}
              {injured && <group position={[0, Math.max(footY, bareFootY), 0.03]}>
                  {/* Bandaged foot with a swollen, rosy big toe peeking out */}
                  <mesh scale={[1, 0.85, 1]}><SoftBoxGeometry args={[footW * 1.12, footH * 1.25, footD * 0.8]} /><meshToonMaterial color="#fbf7ee" /></mesh>
                  {[-0.3, 0, 0.3].map(k => <mesh key={k} position={[0, 0, k * footD * 0.6]} rotation={[0, 0, 0.12]}><boxGeometry args={[footW * 1.16, footH * 0.22, footD * 0.07]} /><meshToonMaterial color="#e9dfcc" /></mesh>)}
                  <mesh position={[footW * 0.22, footH * 0.05, footD * 0.5]} scale={[1, 0.9, 1]}><sphereGeometry args={[footW * 0.3, 14, 10]} /><meshToonMaterial color="#ff8f86" /></mesh>
                  <mesh position={[footW * 0.18, footH * 0.6, footD * 0.15]} rotation={[0, 0, 0.6]}><boxGeometry args={[footW * 0.5, 0.006, footW * 0.16]} /><meshToonMaterial color="#f6c9a8" /></mesh>
              </group>}
           </group>
        </group>
        {getBody()}
        {avatar.outfit !== 'MIX' && SWIM_OUTFITS.includes(avatar.outfit) && (avatar.top || avatar.bottom) && <group position={[0, bodyCenterY, 0]}><MixOutfit layer top={avatar.top} bottom={avatar.bottom} skin={skinColor} legMode={legModeFor(avatar.pose)} w={torsoW} h={torsoH} d={torsoD} legH={legH} /></group>}
        <group position={[0, bodyCenterY, 0]}><OutfitDetails outfit={avatar.outfit} legs={legModeFor(avatar.pose)} /></group>
        {/* Neck: a gently tapered column that flares into the collarbones, so head, neck and torso read as one */}
        <mesh position={[0, shoulderY + 0.05, 0]}>
           <cylinderGeometry args={[0.056, 0.07, 0.13, 18]} />
           <meshToonMaterial color={skinColor} />
        </mesh>
        <mesh position={[0, shoulderY - 0.005, 0]} scale={[1.55, 0.42, 1.05]}>
           <sphereGeometry args={[0.075, 20, 12]} />
           <meshToonMaterial color={skinColor} />
        </mesh>
        
        {avatar.accessories.includes('HEADPHONES_NECK') && <group position={[0, shoulderY - 0.015, 0.01]}>
            {/* Headband wraps round the back of the neck; the cups rest on the collarbones facing outward */}
            <mesh rotation={[-Math.PI / 2 + 0.25, 0, 0]} scale={[1, 0.9, 1]}><torusGeometry args={[0.175, 0.02, 8, 28, Math.PI]} /><meshToonMaterial color="#f7f3ee" /></mesh>
            {[-1, 1].map(side => <group key={side} position={[side * 0.17, -0.005, 0.07]} rotation={[0, side * 0.5, 0]}>
                <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.072, 0.072, 0.05, 20]} /><meshToonMaterial color="#f7f3ee" /></mesh>
                <mesh position={[side * 0.024, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.01, 20]} /><meshToonMaterial color="#c9b3ef" /></mesh>
                <mesh position={[-side * 0.026, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.052, 0.052, 0.012, 20]} /><meshToonMaterial color="#e6dcf6" /></mesh>
            </group>)}
        </group>}
        {avatar.accessories.includes('FLOWER_LEI') && <group position={[0, shoulderY - 0.02, 0]}><FlowerLei halfWidth={Math.max(necklaceHalfWidth + 0.02, 0.215)} halfDepth={Math.max(necklaceHalfDepth + 0.035, 0.17)} drop={0.2} /></group>}
        {avatar.accessories.includes('MOON_BACKPACK') && <MoonBackpack shoulderY={shoulderY} depth={torsoD} />}
        {(['RATTAN_BAG', 'ECO_BAG_PURPLE', 'ECO_BAG_BROWN'] as const).filter(k => avatar.accessories.includes(k)).slice(0, 1).map(k => <ShoulderBag key={k} kind={k} shoulderY={shoulderY} w={torsoW} d={torsoD} h={torsoH} pose={avatar.pose} armRef={rightArm} />)}
        {avatar.accessories.includes('CRAB_APRON') && <CrabApron shoulderY={shoulderY} w={torsoW} d={torsoD} h={torsoH} />}
        {avatar.accessories.includes('SHELL_NECKLACE') && <group position={[0, shoulderY, 0]}><ShellNecklace halfWidth={necklaceHalfWidth} halfDepth={necklaceHalfDepth} /></group>}
        {(avatar.accessories.includes('SCARF_WHITE') || avatar.accessories.includes('SCARF_BLACK')) && <group position={[0, shoulderY + 0.025, 0]}><ThinScarf color={avatar.accessories.includes('SCARF_BLACK') ? '#26262b' : '#f8f6f0'} /></group>}
        {/* Arms - Blocky and connected */}
        <group position={[0, armPivotY, 0]}> 
           {/* Shoulder joints ride inside each arm (centred on the pivot), so they turn with it and never poke out. */}
           {/* Left Arm Pivot */}
           <group ref={leftArm} position={[-armX, 0, 0]} rotation={[0, 0, 0]}>
              {/* One smooth tapered limb from shoulder to wrist (no stacked blocks), so the arm reads as one piece */}
              <SoftArm length={taperH + armHUsed} armW={armW} color={getArmColor()} />
              <mesh position={[0, 0, 0]}><sphereGeometry args={[shoulderBallR, 18, 14]} /><meshToonMaterial color={((avatar.outfit === 'MIX' || SWIM_OUTFITS.includes(avatar.outfit)) && avatar.top && mixSleeve(avatar.top)) || getArmColor()} /></mesh>
              {(avatar.outfit === 'MIX' || SWIM_OUTFITS.includes(avatar.outfit)) && avatar.top && mixSleeve(avatar.top) && <TeeSleeve armW={armW} color={mixSleeve(avatar.top)!} />}
              {avatar.outfit === 'BURGUNDY_SWEAT_JEAN_SKIRT' && (
                  <mesh position={[0, -(taperH + armHUsed) + 0.02, 0]}>
                      <SoftBoxGeometry args={[armW + 0.02, 0.05, armD + 0.02]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.6} />
                  </mesh>
              )}
              <group position={[0, -(taperH + armHUsed + handHUsed / 2) + 0.018, 0]}><MittenHand r={handW * 0.5} side={-1} color={skinColor} /></group>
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
              {/* One smooth tapered limb from shoulder to wrist (no stacked blocks), so the arm reads as one piece */}
              <SoftArm length={taperH + armHUsed} armW={armW} color={getArmColor()} />
              <mesh position={[0, 0, 0]}><sphereGeometry args={[shoulderBallR, 18, 14]} /><meshToonMaterial color={((avatar.outfit === 'MIX' || SWIM_OUTFITS.includes(avatar.outfit)) && avatar.top && mixSleeve(avatar.top)) || getArmColor()} /></mesh>
              {(avatar.outfit === 'MIX' || SWIM_OUTFITS.includes(avatar.outfit)) && avatar.top && mixSleeve(avatar.top) && <TeeSleeve armW={armW} color={mixSleeve(avatar.top)!} />}
              {avatar.outfit === 'BURGUNDY_SWEAT_JEAN_SKIRT' && (
                  <mesh position={[0, -(taperH + armHUsed) + 0.02, 0]}>
                      <SoftBoxGeometry args={[armW + 0.02, 0.05, armD + 0.02]} />
                      <meshStandardMaterial color="#ffffff" roughness={0.6} />
                  </mesh>
              )}
              <group position={[0, -(taperH + armHUsed + handHUsed / 2) + 0.018, 0]}><MittenHand r={handW * 0.5} side={1} color={skinColor} /></group>
              {avatar.pose === 'EAT' && !CUP_RECIPES.includes(mealId ?? '') && !mealId?.startsWith('cocktail:') && !mealId?.startsWith('snack:') && !mealId?.startsWith('tea:') && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.04]} rotation={[0.6, 0, 0]}>
                  {mealId?.startsWith('table:')
                    ? [-0.012, 0.012].map(x => <mesh key={x} position={[x, -0.04, 0]}><cylinderGeometry args={[0.005, 0.007, 0.22, 6]} /><meshStandardMaterial color={x < 0 ? '#e0553f' : '#2f2f52'} /></mesh>)
                    : <><mesh><cylinderGeometry args={[0.008, 0.008, 0.18, 6]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} roughness={0.3} /></mesh>
                  <mesh position={[0, -0.1, 0]} scale={[1, 0.4, 1.3]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#c9ced2" metalness={0.7} roughness={0.3} /></mesh></>}
              </group>}
              {false && <group position={[0, -(taperH + armHUsed), 0.07]}>
                  <mesh><cylinderGeometry args={[0.045, 0.04, 0.09, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
                  <mesh position={[0, -0.046, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.04, 12]} /><meshStandardMaterial color={TEA_COLORS[mealId ?? 'drip']} side={THREE.DoubleSide} /></mesh>
              </group>}
              {avatar.pose === 'ACT' && (mealId === 'act:drink' || mealId === 'act:eat') && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.05]}>
                  {mealId === 'act:drink'
                      ? <><mesh><cylinderGeometry args={[0.045, 0.04, 0.1, 12]} /><meshStandardMaterial color="#ffffff" /></mesh><mesh position={[0, -0.051, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.04, 12]} /><meshStandardMaterial color="#8a5a35" side={THREE.DoubleSide} /></mesh></>
                      : <mesh position={[0, -0.04, 0]}><sphereGeometry args={[0.045, 12, 10]} /><meshStandardMaterial color="#e8a54a" /></mesh>}
              </group>}
              {avatar.pose === 'ACT' && mealId?.startsWith('soda:') && <group position={[0, -(taperH + armHUsed + handHUsed / 2) - 0.12, 0.05]}><SodaBottle color={sodaColor(mealId.slice(5))} scale={0.9} /></group>}
              {avatar.pose === 'ACT' && mealId === 'act:throw' && <mesh position={[0, -(taperH + armHUsed + handHUsed / 2) - 0.03, 0.02]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>}
              {avatar.pose === 'ACT' && mealId === 'act:game' && <mesh position={[0, -(taperH + armHUsed + handHUsed / 2) - 0.01, 0.05]} rotation={[0.4, 0, 0]}><boxGeometry args={[0.16, 0.03, 0.07]} /><meshStandardMaterial color="#3fb7e0" /></mesh>}
              {avatar.pose === 'EAT' && mealId && ['snack:marshmallow', 'snack:tteok', 'snack:sweet_potato', 'snack:salmon'].includes(mealId) && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.02]} rotation={[0.3, 0, 0]}>
                  <RoastSkewer food={mealId.slice(6)} done />
              </group>}
              {avatar.pose === 'EAT' && mealId?.startsWith('snack:bung') && <group position={[0, -(taperH + armHUsed + handHUsed / 2) - 0.03, 0.05]} rotation={[0, Math.PI / 2, Math.PI / 2]}><FishBread scale={1.1} /></group>}
              {avatar.pose === 'PAINT' && <group position={[0, -(taperH + armHUsed + handHUsed / 2) - 0.02, 0.03]}>
                  <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.008, 0.01, 0.22, 6]} /><meshStandardMaterial color="#8a6544" /></mesh>
                  <mesh position={[0, -0.2, 0]}><coneGeometry args={[0.014, 0.04, 6]} /><meshStandardMaterial color="#3fb7c9" /></mesh>
              </group>}
              {avatar.pose === 'ACT' && mealId?.startsWith('show:') && <group position={[0.06, -(taperH + armHUsed + handHUsed / 2) - 0.08, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                  <CraftGoodModel id={mealId.slice(5)} />
              </group>}
              {umbrella && avatar.pose === 'IDLE' && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.02]} rotation={[0.55, 0, -0.62]}>
                  {/* Shaft runs straight up; canopy sits just over the head. */}
                  {/* Held at the side: the shaft runs up past the big head and the canopy covers it from above. */}
                  <mesh position={[0, 0.64, 0]}><cylinderGeometry args={[0.012, 0.012, 1.48, 6]} /><meshStandardMaterial color="#f5f0e6" /></mesh>
                  <group position={[0, -0.08, 0.0]}><CuteUmbrellaHandle /></group>
                  <group position={[0, 1.38, 0]} scale={1.25}><CuteUmbrellaCanopy /></group>
              </group>}
              {avatar.pose === 'ROAST' && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.02]}>
                  <RoastSkewer food={mealId?.startsWith('roast:') ? mealId.slice(6) : 'marshmallow'} />
              </group>}
              {avatar.pose === 'FISH' && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.02]} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
                  <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.006, 0.016, 1.25, 6]} /><meshStandardMaterial color="#3b2a1d" /></mesh>
                  <group ref={el => { ROD_TIP.current = el; }} position={[0, 1.22, 0]} />
                  <mesh position={[0, 0.08, 0.03]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.03, 12]} /><meshStandardMaterial color="#c9ced2" metalness={0.6} /></mesh>
              </group>}
              {avatar.pose === 'WRITE' && <mesh position={[0, -(taperH + armHUsed + handHUsed / 2) - 0.04, 0.03]} rotation={[0.4, 0, 0]}><cylinderGeometry args={[0.007, 0.007, 0.13, 6]} /><meshStandardMaterial color="#2c5aa0" /></mesh>}
              {avatar.pose === 'LOYLY' && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.03]}>
                  <mesh position={[0, -0.05, 0.12]} rotation={[1.3, 0, 0]}><cylinderGeometry args={[0.012, 0.014, 0.32, 6]} /><meshStandardMaterial color="#b98a55" /></mesh>
                  <mesh position={[0, -0.09, 0.28]}><sphereGeometry args={[0.05, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#a8794a" side={THREE.DoubleSide} /></mesh>
              </group>}
              {avatar.pose === 'MIX' && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
                  {/* Cobbler shaker held upright in the hand (arm's local +z points up while shaking) */}
                  <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.058, 0.045, 0.17, 20]} /><meshStandardMaterial color="#e3e7ea" metalness={0.9} roughness={0.18} /></mesh>
                  <mesh position={[0, -0.11, 0]}><cylinderGeometry args={[0.06, 0.06, 0.018, 20]} /><meshStandardMaterial color="#c9ced2" metalness={0.9} roughness={0.2} /></mesh>
                  <mesh position={[0, -0.155, 0]}><cylinderGeometry args={[0.032, 0.056, 0.075, 20]} /><meshStandardMaterial color="#e3e7ea" metalness={0.9} roughness={0.18} /></mesh>
                  <mesh position={[0, -0.205, 0]}><cylinderGeometry args={[0.028, 0.032, 0.035, 16]} /><meshStandardMaterial color="#d4d9dc" metalness={0.9} roughness={0.2} /></mesh>
                  <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.046, 0.046, 0.01, 20]} /><meshStandardMaterial color="#b9bfc3" metalness={0.9} roughness={0.25} /></mesh>
              </group>}
              {avatar.pose === 'COOK' && CUP_RECIPES.includes(cookingRecipe ?? '') && <mesh position={[0, -(taperH + armHUsed), 0.08]}><cylinderGeometry args={[0.05, 0.07, 0.1, 12]} /><meshStandardMaterial color="#a9b4b0" /></mesh>}
              {avatar.pose === 'COOK' && cookingRecipe === 'riceball' && <mesh position={[0, -(taperH + armHUsed), 0.06]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color="#fff5da" /></mesh>}
              {avatar.pose === 'COOK' && !CUP_RECIPES.includes(cookingRecipe ?? '') && !['riceball', 'grape_juice', 'wine_glass'].includes(cookingRecipe ?? '') && <group position={[0, -(taperH + armHUsed + handHUsed / 2), 0.04]}>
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

        {avatar.pose === 'PADDLE' && mealId === 'paddle:kayak' && <group position={[0, 0.27, 0.05]}><KayakHull /></group>}
        {avatar.pose === 'PADDLE' && mealId === 'paddle:sup' && <group position={[0, -0.02, 0]}><PaddleBoard /></group>}
        {avatar.pose === 'PADDLE' && <PaddleProp kind={mealId === 'paddle:sup' ? 'sup' : 'kayak'} />}
        {avatar.pose === 'BOAT' && mealId === 'boat:canoe' && <><group position={[0, 0.3, 0.1]}><BoatHull kind="canoe" /></group><PaddleProp kind="canoe" /></>}
        {avatar.pose === 'BOAT' && mealId === 'boat:jetski' && <group position={[0, 0.08, 0]}><JetSki /></group>}
        {avatar.pose === 'BOAT' && mealId === 'boat:pedal' && <group position={[0, 0.04, 0]}><PedalBoat /></group>}
        {avatar.pose === 'BOAT' && !['boat:canoe', 'boat:jetski', 'boat:pedal'].includes(mealId ?? '') && <group position={[0, 0.04, 0]}><BoatHull kind={mealId === 'boat:glass' ? 'glass' : 'cruise'} /></group>}
        {avatar.pose === 'ROLL' && <group position={mealId === 'roll:roll_back' ? [0, 0.64, -0.18] : [0, 0.13, 0.34]}>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.46, 16]} /><meshStandardMaterial color="#7fc8e8" roughness={0.9} /></mesh>
            {[-0.12, 0, 0.12].map(x => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.083, 0.083, 0.03, 16]} /><meshStandardMaterial color="#4fa8cf" roughness={0.9} /></mesh>)}
        </group>}
        {avatar.pose === 'FLOAT' && <group position={[0, legH + 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}><SwimTube /></group>}
        {avatar.pose === 'EAT' && mealId?.startsWith('cocktail:') && (() => {
            const drink = COCKTAILS.find(c => `cocktail:${c.id}` === mealId);
            if (!drink?.gradient) return null;
            // Glass on the counter in front; a long straw runs from the glass up to the lips.
            const glassTop: [number, number, number] = [0, 0.67, 0.45];
            const activeHeadY = headY + 0.22 * (HEAD_SCALE_ACTIVE - 1) - 0.02 * (HEAD_SCALE_ACTIVE - 1) / (HEAD_SCALE - 1);
            const lips: [number, number, number] = [0, activeHeadY - 0.14 * HEAD_SCALE_ACTIVE, 0.2 * HEAD_SCALE_ACTIVE];
            const dy = lips[1] - glassTop[1], dz = lips[2] - glassTop[2];
            const len = Math.hypot(dy, dz);
            return <group>
                <group position={[0, 0.46, 0.45]}><SippedGlass gradient={drink.gradient} /></group>
                <mesh position={[0.01, (glassTop[1] + lips[1]) / 2 - 0.04, (glassTop[2] + lips[2]) / 2]} rotation={[Math.atan2(dz, dy), 0, 0]}>
                    <cylinderGeometry args={[0.008, 0.008, len + 0.12, 8]} /><meshStandardMaterial color="#ff6f91" />
                </mesh>
            </group>;
        })()}
        {avatar.pose === 'EAT' && !mealId?.startsWith('cocktail:') && mealId && !CUP_RECIPES.includes(mealId) && !mealId.startsWith('snack:') && !mealId.startsWith('table:') && !mealId.startsWith('tea:') && <group position={[0, legH + 0.23, 0.46]} scale={1.4}><FoodModel meal={mealId} /></group>}
        {/* Drinks stay on the table; you lean in and sip through the straw */}
        {avatar.pose === 'EAT' && mealId && CUP_RECIPES.includes(mealId) && <group position={[0, legH + 0.23, 0.3]} scale={1.5}><FoodModel meal={mealId} /></group>}
        {/* Ukulele held across the body, neck toward the left hand */}
        {avatar.pose === 'UKE' && <group position={[0.02, legH + 0.22, 0.2]} rotation={[0, 0, 1.0]}><UkuleleModel scale={1.15} /></group>}
        {avatar.pose === 'WRITE' && <mesh position={[-0.05, armPivotY - 0.2, 0.36]} rotation={[-1.05, 0, 0.2]}><planeGeometry args={[0.2, 0.26]} /><meshStandardMaterial color="#fffaf0" side={THREE.DoubleSide} /></mesh>}
        {avatar.pose === 'SURF' && <group position={[0, 0.02, 0]}>
            <mesh scale={[1.05, 0.045, 0.28]}><sphereGeometry args={[1, 20, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
            <mesh position={[0, 0.03, 0]} scale={[1.0, 0.02, 0.06]}><sphereGeometry args={[1, 16, 6]} /><meshStandardMaterial color="#ff7a59" /></mesh>
        </group>}
        {avatar.pose === 'WEAVE' && (() => {
            const reach = taperH + armHUsed + handHUsed / 2;
            const y = armPivotY - reach * Math.cos(READ_ARM_ROLL) * Math.cos(READ_ARM_PITCH);
            const z = -reach * Math.cos(READ_ARM_ROLL) * Math.sin(READ_ARM_PITCH);
            return <group position={[0, y - 0.04, z]} rotation={[-0.6, 0, 0]}>
                <mesh><torusGeometry args={[0.13, 0.012, 6, 24]} /><meshStandardMaterial color="#5a8f3e" /></mesh>
                {Array.from({ length: 9 }, (_, i) => { const a = Math.PI * 0.15 + i * 0.3; return <mesh key={i} position={[Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0]}><sphereGeometry args={[0.026, 8, 6]} /><meshStandardMaterial color={['#ffffff', '#ffd6e8', '#ffe27a'][i % 3]} /></mesh>; })}
            </group>;
        })()}
        {avatar.pose === 'READ' && (() => {
            // Hand centre = arm pivot rotated by (pitch, roll): keep the book exactly between the hands.
            const reach = taperH + armHUsed + handHUsed / 2;
            const handY = armPivotY - reach * Math.cos(READ_ARM_ROLL) * Math.cos(READ_ARM_PITCH);
            const handZ = -reach * Math.cos(READ_ARM_ROLL) * Math.sin(READ_ARM_PITCH);
            const handX = armX - reach * Math.sin(READ_ARM_ROLL);
            return <ReadingBook position={[0, handY + 0.02, handZ + 0.02]} halfWidth={handX + 0.03} />;
        })()}
        <group ref={headRef} position={[0, headPosY, 0]} rotation={[0, 0, 0]} scale={HEAD_SCALE}>{/* scale/position eased per pose in useFrame */}
            {avatar.pose === 'READ' && <ReadingAha />}
            {/* White aloha clip: a plumeria with a soft yellow heart above the left ear */}
            {/* Pins sit on the hair surface facing outward, high on the side so the game camera (front, above) sees them. */}
            {avatar.accessories.includes('ALOHA_PIN') && <group {...hairPin(-1.2, 0.36, 0.25, pinR)}><WhitePlumeria size={1.15} /></group>}
            {/* White scrunchie with a little plumeria: on the ponytail / bun, otherwise a low half-up tie */}
            {avatar.accessories.includes('HAIR_TIE') && (() => { const r = isTopBun ? 0.085 : 0.065; const onHair = isPonytail || isTopBun; return <group position={isPonytail ? [0, 0.128, -0.31] : isTopBun ? [0, 0.272, -0.06] : [0, 0.07, -0.305]} rotation={isPonytail ? [-0.26, 0, 0] : isTopBun ? [Math.PI / 2, 0, 0] : [0.15, 0, 0]}>
                <mesh><torusGeometry args={[r, 0.028, 10, 22]} /><meshStandardMaterial color="#fffdf8" roughness={0.95} /></mesh>
                {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[Math.cos(i / 10 * Math.PI * 2) * r, Math.sin(i / 10 * Math.PI * 2) * r, 0]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#fffaf2" roughness={1} /></mesh>)}
                <group position={onHair ? [0, r, 0.012] : [0, -r, -0.03]} rotation={onHair ? [-Math.PI / 2, 0, 0] : [Math.PI, 0, 0]}><WhitePlumeria size={0.7} /></group>
            </group>; })()}
            {avatar.accessories.includes('FLOWER_PIN') && <group {...hairPin(1.05, 0.5, -0.3, pinR + 0.01)}>
                {/* Pink aloha flower on the other side */}
                {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[Math.cos(i * 1.2566 + 0.3) * 0.045, Math.sin(i * 1.2566 + 0.3) * 0.045, 0]} scale={[1, 1, 0.45]}><sphereGeometry args={[0.032, 12, 10]} /><meshStandardMaterial color="#ff7aa2" roughness={0.6} /></mesh>)}
                <mesh position={[0, 0, 0.012]} scale={[1, 1, 0.6]}><sphereGeometry args={[0.02, 12, 10]} /><meshStandardMaterial color="#ffd24a" roughness={0.4} /></mesh>
            </group>}
            {avatar.accessories.includes('RIBBON_BOW') && <group {...hairPin(-0.78, 0.72, 0.3, pinR + 0.008)}>
                {/* Cream satin bow pinned at the side of the head */}
                {[-1, 1].map(s => <mesh key={s} position={[s * 0.045, 0, 0]} rotation={[0, 0, s * 0.35]} scale={[1.1, 0.75, 0.45]}><sphereGeometry args={[0.045, 12, 10]} /><meshToonMaterial color="#f6ead2" /></mesh>)}
                <mesh scale={[0.8, 0.8, 0.6]}><sphereGeometry args={[0.022, 10, 8]} /><meshToonMaterial color="#efdcbc" /></mesh>
                {[-1, 1].map(s => <mesh key={`t${s}`} position={[s * 0.022, -0.055, 0]} rotation={[0, 0, s * 0.3]}><boxGeometry args={[0.022, 0.08, 0.01]} /><meshToonMaterial color="#f6ead2" /></mesh>)}
            </group>}
            {avatar.pose === 'NAP' && <SleepyZs />}
            {avatar.pose === 'SNORKEL' && <group>
                <mesh position={[0, 0.03, 0.2]}><boxGeometry args={[0.3, 0.13, 0.08]} /><meshStandardMaterial color="#9fe3f0" transparent opacity={0.6} roughness={0.1} /></mesh>
                <mesh position={[0, 0.03, 0.155]}><boxGeometry args={[0.33, 0.16, 0.03]} /><meshStandardMaterial color="#2f7f93" /></mesh>
                <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.225, 0.015, 6, 28]} /><meshStandardMaterial color="#2f7f93" /></mesh>
                <mesh position={[0.2, 0.05, -0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.42, 8]} /><meshStandardMaterial color="#ffcf4a" /></mesh>
                <mesh position={[0.2, 0.05, -0.43]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.06, 8]} /><meshStandardMaterial color="#f06b4f" /></mesh>
            </group>}
            {/* Hood part of raincoat - visible behind head */}
            {avatar.outfit === 'YELLOW_RAINCOAT' && (
                <group position={[0, -0.1, -0.15]} rotation={[0.2, 0, 0]}>
                    <mesh rotation={[-Math.PI / 2, 0, 0]}><sphereGeometry args={[0.25, 16, 16, 0, Math.PI * 2, 0, 1.5]} /><meshToonMaterial color="#f1c40f" side={THREE.DoubleSide} /></mesh>
                </group>
            )}
            <mesh scale={faceScale}>
               <sphereGeometry args={[0.22, 32, 32]} />
               <meshToonMaterial color={skinColor} />
            </mesh>
            {avatar.face?.shape === 'chubby' && [-1, 1].map(sx => <mesh key={`cheek${sx}`} position={[sx * 0.118, -0.082, 0.108]} scale={[1, 0.88, 0.9]}>
               {/* Soft mochi cheeks */}
               <sphereGeometry args={[0.072, 20, 16]} />
               <meshToonMaterial color={skinColor} />
            </mesh>)}
             <mesh position={[0.22 * faceScale[0], 0, 0.05]} rotation={[0, 0.2, 0]}>
               <sphereGeometry args={[0.05]} />
               <meshToonMaterial color={skinColor} />
            </mesh>
            <mesh position={[-0.22 * faceScale[0], 0, 0.05]} rotation={[0, -0.2, 0]}>
               <sphereGeometry args={[0.05]} />
               <meshToonMaterial color={skinColor} />
            </mesh>
            <group position={[0, 0, 0.20]}> 
               {/* Eyes with Blinking */}
               <group ref={openEyesRef}>
                 {eyeMood === 'happy' || eyeMood === 'yummy' || eyeMood === 'joy' || eyeMood === 'full'
                   ? <HappyEyes mood={eyeMood as FaceMood} />
                   : <ChibiEyes face={avatar.face} blinking={isBlinking} mood={eyeMood === 'excited' ? 'excited' : eyeMood === 'sleepy' ? 'sleepy' : 'default'} />}
               </group>
               {eyeMood === 'happy' || eyeMood === 'yummy' || eyeMood === 'joy' || eyeMood === 'full'
                 ? <HappyMouth mood={eyeMood as FaceMood} />
                 : <ChibiMouth face={avatar.face} mood={eyeMood === 'excited' ? 'excited' : eyeMood === 'sleepy' || eyeMood === 'sleep' ? 'sleepy' : 'default'} />}
               {eyeMood === 'bliss' && flushSpan && <SaunaFlush span={flushSpan} />}
               {/* Floating feelings above the head */}
               {!isPartner && (() => {
                 const k: EmoteKind | null = eyeMood === 'yummy' || eyeMood === 'full' ? 'hearts' : eyeMood === 'happy' ? 'notes' : eyeMood === 'excited' || eyeMood === 'joy' ? 'sparkles' : eyeMood === 'bliss' ? 'steam' : null;
                 return k ? <group position={[0, 0.05, -0.2]} scale={1.6}><HeadEmotes kind={k} /></group> : null;
               })()}
               {/* Tiny nose */}
               <mesh position={[0, -0.035, 0.019]} scale={[1.2, 0.8, 0.6]}><sphereGeometry args={[0.008, 8, 6]} /><meshBasicMaterial color="#e9a48f" /></mesh>
               {/* Contentedly closed eyes "︶ ︶" with a warm flush, shown while soaking or asleep */}
               <group ref={closedEyesRef} visible={false}>
                 {[-0.08, 0.08].map(x => <mesh key={x} position={[x, 0.025, 0.004]} rotation={[0, 0, Math.PI]}>
                    <torusGeometry args={[0.024, 0.006, 6, 14, Math.PI]} />
                    <meshBasicMaterial color="#111" />
                 </mesh>)}
                 {[-0.11, 0.11].map(x => <mesh key={`f${x}`} position={[x, -0.025, -0.005]} scale={[1.4, 0.7, 0.4]}>
                    <sphereGeometry args={[0.025, 10, 8]} />
                    <meshBasicMaterial color="#ff9fb0" transparent opacity={0.55} />
                 </mesh>)}
               </group>
               {(avatar.blush !== 'NONE' || glowCheeks) && (
                 // Blush painted on the cheek curvature (a thin spherical patch just outside the head),
                 // so it never gets cut by the head like a flat disc did. Smiles and warm baths just paint it
                 // a little stronger (separate 3D ovals on top used to look like lumps).
                 <group position={[0, 0, -0.20]}>
                   {[2.15, 0.991].map(phi => <mesh key={phi} renderOrder={2}>
                      <sphereGeometry args={[0.2235, 14, 10, phi - 0.3, 0.6, 1.662 - 0.22, 0.44]} />
                      <meshBasicMaterial
                        map={blushTexture}
                        color={glowCheeks ? (eyeMood === 'bliss' ? '#ff7a8a' : avatar.blush !== 'NONE' ? new THREE.Color(BLUSH_COLORS[avatar.blush] ?? '#ffb7b2').lerp(new THREE.Color('#ff7f9c'), 0.35).getStyle() : '#ff9fb5') : BLUSH_COLORS[avatar.blush] ?? '#ffb7b2'}
                        transparent
                        opacity={glowCheeks ? 1 : 0.85}
                        depthWrite={false}
                        polygonOffset
                        polygonOffsetFactor={-2}
                      />
                   </mesh>)}
                 </group>
               )}
               {(avatar.accessories.includes('SUNGLASSES') || avatar.accessories.includes('SUNGLASSES_TORT')) && (() => {
                 const tort = !avatar.accessories.includes('SUNGLASSES');
                 const frame = tort ? '#7a4a2a' : '#1d1f24';
                 return <group position={[0, 0.03, 0.055]}>
                   {[-0.08, 0.08].map(x => <group key={x} position={[x, 0, 0]}>
                     <mesh><circleGeometry args={[0.05, 28]} /><meshBasicMaterial color={tort ? '#4a3426' : '#262a33'} transparent opacity={0.9} /></mesh>
                     <mesh position={[-0.016, 0.017, 0.001]} scale={[1, 0.55, 1]}><circleGeometry args={[0.011, 12]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.35} /></mesh>
                     <mesh position={[0, 0, 0.001]}><ringGeometry args={[0.048, 0.058, 32]} /><meshBasicMaterial color={frame} side={THREE.DoubleSide} /></mesh>
                   </group>)}
                   <mesh position={[0, 0.012, 0.001]}><SoftBoxGeometry args={[0.05, 0.008, 0.01]} /><meshBasicMaterial color={frame} /></mesh>
                 </group>;
               })()}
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
                    {/* Hair cap: high-res so the hairline where it meets the head is a smooth curve, not a jagged seam */}
                    <mesh position={[0, 0.05, -0.05]} visible={avatar.hairstyle !== 'SCURL_SOFT'}>
                        <sphereGeometry args={[0.235, 64, 40]} />
                        <meshToonMaterial color={hairColor} />
                    </mesh>
                    <Bangs style={avatar.face?.bangs ?? (isPixie || avatar.hairstyle === 'SCURL_SOFT' ? 'none' : 'antenna')} color={hairColor} />
                    {isPonytail && <Ponytail color={hairColor} tie={isPonytailPink ? '#ff7eb9' : new THREE.Color(hairColor).multiplyScalar(0.7).getStyle()} />}
                    {isTopBun && <TopBun color={hairColor} tie="#2ecc71" />}
                    {isHippie && (
                        // Soft voluminous perm: wavy layers fall behind the shoulders and frame the face from the
                        // sides only (nothing under the chin), finishing in bouncy curls.
                        <group>
                            {Array.from({ length: 6 }, (_, row) => [-1, -0.5, 0, 0.5, 1].map(k => {
                                const y = 0.02 - row * 0.085;
                                const wave = Math.sin(row * 1.3 + k * 2) * 0.025;
                                const spread = 0.2 + row * 0.012;
                                return <mesh key={`hw${row}${k}`} position={[k * spread + wave, y, -0.14 - Math.abs(k) * -0.06 - (1 - Math.abs(k)) * 0.05]} scale={[1, 1.15, 0.85]}>
                                    <sphereGeometry args={[0.085 - row * 0.004, 12, 10]} /><meshToonMaterial color={hairColor} />
                                </mesh>;
                            }))}
                            {/* Side waves beside the cheeks, kept behind the face plane */}
                            {[-1, 1].map(sd => [0, 1, 2, 3].map(i => <mesh key={`hs${sd}${i}`} position={[sd * (0.225 + Math.sin(i * 1.7) * 0.02), -0.02 - i * 0.085, -0.03 - i * 0.02]} scale={[0.8, 1.15, 0.9]}>
                                <sphereGeometry args={[0.062, 12, 10]} /><meshToonMaterial color={hairColor} />
                            </mesh>))}
                            {/* Bouncy curl tips */}
                            {[-0.22, -0.11, 0, 0.11, 0.22].map((x, i) => <mesh key={`hc${i}`} position={[x, -0.5 + (i % 2) * 0.03, -0.12 - (i === 2 ? 0.04 : 0)]} rotation={[0, x * 2, 0]}>
                                <torusGeometry args={[0.04, 0.018, 8, 16]} /><meshToonMaterial color={hairColor} />
                            </mesh>)}
                            {/* Crown volume */}
                            <mesh position={[0, 0.12, -0.07]} scale={[1.1, 0.8, 1.05]}><sphereGeometry args={[0.22, 18, 14]} /><meshToonMaterial color={hairColor} /></mesh>
                        </group>
                    )}
                    {isPixie && (
                        // Sleek black short cut, no fringe: a side-swept crown, tucked sides and a short tapered nape.
                        <group>
                            <HairShell color={hairColor} opts={PIXIE_SHELL} />
                            <mesh position={[0.05, 0.2, 0.06]} rotation={[0.3, 0, -0.5]} scale={[1.3, 0.45, 0.9]}><sphereGeometry args={[0.12, 14, 10]} /><meshToonMaterial color={hairColor} /></mesh>
                        </group>
                    )}
                    {isSCurl && <SCurlHair color={hairColor} calm={avatar.hairstyle === 'SCURL_SOFT'} />}
                    {isLongHair && <HairShell color={hairColor} opts={LONG_SHELL} />}
                    {isBob && <HairShell color={hairColor} opts={avatar.gender === 'MALE' ? SHORT_SHELL : BOB_SHELL} />}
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
                 <group position={[0, 0.11, -0.02]}>
                   {/* Soft six-panel baseball cap: rounded crown that sits over the hair, seams, top button and a curved brim */}
                   <mesh scale={[1.06, 0.78, 1.08]}><sphereGeometry args={[0.262, 32, 20, 0, Math.PI * 2, 0, 1.62]} /><meshToonMaterial color="#6fa8e8" side={THREE.DoubleSide} /></mesh>
                   {[0, 1, 2].map(k => <mesh key={k} rotation={[0, k * Math.PI / 3, 0]} scale={[1.065, 0.785, 1.085]}><torusGeometry args={[0.262, 0.0035, 4, 32, Math.PI]} /><meshToonMaterial color="#4f86c6" /></mesh>)}
                   <mesh position={[0, 0.205, 0]}><sphereGeometry args={[0.022, 10, 8]} /><meshToonMaterial color="#4f86c6" /></mesh>
                   <mesh position={[0, -0.012, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 1.08, 1]}><torusGeometry args={[0.258, 0.014, 6, 36]} /><meshToonMaterial color="#5b93d6" /></mesh>
                   {/* Little white front patch */}
                   <mesh position={[0, 0.1, 0.245]} rotation={[-0.45, 0, 0]}><circleGeometry args={[0.045, 18]} /><meshToonMaterial color="#ffffff" /></mesh>
                   {/* Brim: a gently curved half-disc reaching out over the forehead */}
                   <group position={[0, -0.01, 0.2]} rotation={[0.12, 0, 0]}>
                     <mesh scale={[1, 1, 0.72]}><cylinderGeometry args={[0.21, 0.21, 0.018, 28, 1, false, -Math.PI / 2, Math.PI]} /><meshToonMaterial color="#6fa8e8" /></mesh>
                     <mesh position={[0, -0.006, 0]} scale={[0.98, 1, 0.7]}><cylinderGeometry args={[0.205, 0.205, 0.008, 28, 1, false, -Math.PI / 2, Math.PI]} /><meshToonMaterial color="#4f86c6" /></mesh>
                   </group>
                 </group>
              )}
              {!showRainHood && !avatar.accessories.includes('HAT') && <SaunaHats accessories={avatar.accessories} />}
              {avatar.accessories.includes('RUN_HEADBAND') && <group position={[0, 0.07, -0.02]} rotation={[-0.32, 0, 0]} scale={[1, 1, 0.94]}>
                <mesh><cylinderGeometry args={[0.272, 0.286, 0.06, 32, 1, true]} /><meshToonMaterial color="#26272c" side={THREE.DoubleSide} /></mesh>
                <mesh><cylinderGeometry args={[0.281, 0.283, 0.012, 32, 1, true]} /><meshToonMaterial color="#c8ef5a" side={THREE.DoubleSide} /></mesh>
              </group>}
              {(avatar.accessories.includes('HEADSET') || avatar.accessories.includes('HEADSET_WHITE')) && (
                 <group position={[0, -0.05, 0.05]}>
                    {[-1, 1].map(side => <group key={side} position={[side * 0.26, -0.015, 0]}>
                        <mesh><SoftBoxGeometry args={[0.07, 0.18, 0.14]} /><meshStandardMaterial color="white" /></mesh>
                        <mesh position={[-side * 0.025, 0, 0]}><SoftBoxGeometry args={[0.025, 0.14, 0.11]} /><meshStandardMaterial color="#d5d9dc" /></mesh>
                    </group>)}
                    <mesh position={[0, 0.025, -0.025]} scale={[1, 0.92, 1]}><torusGeometry args={[0.26, 0.022, 10, 32, Math.PI]} /><meshStandardMaterial color="white" /></mesh>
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
                  // Rubber swim cap snug over the hair (same footprint as the cap crown) with flat petal flowers on it.
                  <group position={[0, 0.09, -0.03]} scale={[1.08, 0.86, 1.1]}>
                      <mesh><sphereGeometry args={[0.268, 32, 22, 0, Math.PI * 2, 0, 1.72]} /><meshToonMaterial color="#fffaf6" side={THREE.DoubleSide} /></mesh>
                      {[[0.35, 0], [0.75, 0.9], [0.8, 2.4], [0.7, 3.6], [0.85, 5.1], [1.2, 0.4], [1.25, 1.7], [1.2, 2.9], [1.3, 4.3], [1.25, 5.6]].map(([pol, az], i) => {
                          const n = new THREE.Vector3(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az));
                          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
                          const col = ['#ff8fb8', '#ffc93c', '#7fb8ff', '#b99cff'][i % 4];
                          return <group key={i} position={n.clone().multiplyScalar(0.27).toArray()} quaternion={q}>
                              {[0, 1, 2, 3, 4].map(k => <mesh key={k} position={[Math.cos(k * 1.2566) * 0.024, Math.sin(k * 1.2566) * 0.024, 0]} scale={[1, 1, 0.35]}><sphereGeometry args={[0.019, 10, 8]} /><meshToonMaterial color={col} /></mesh>)}
                              <mesh position={[0, 0, 0.005]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.012, 8, 6]} /><meshToonMaterial color="#fff2a8" /></mesh>
                          </group>;
                      })}
                  </group>
              )}
            </group>
        </group>
      </group>
    </group>
  );
};

/** Iceland's tent is an igloo: a dome of snow blocks with an entrance tunnel and a warm glow inside. */
const Igloo = ({ lit = true }: { lit?: boolean }) => {
    const R = 1.7;
    return <group>
        <mesh position={[0, 0, 0]} castShadow receiveShadow><sphereGeometry args={[R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f4f9ff" roughness={0.9} /></mesh>
        {/* Block courses and staggered seams */}
        {[0.35, 0.72, 1.06, 1.36].map((y, i) => { const r = Math.sqrt(R * R - y * y) + 0.005; return <group key={y}>
            <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.012, 4, 48]} /><meshBasicMaterial color="#c9dbeb" /></mesh>
            {Array.from({ length: 10 - i * 2 }, (_, k) => { const n = 10 - i * 2; const a = (k + (i % 2) * 0.5) / n * Math.PI * 2; const yc = y - 0.17; const rc = Math.sqrt(R * R - yc * yc) + 0.006; return <mesh key={k} position={[Math.sin(a) * rc, yc, Math.cos(a) * rc]} rotation={[0, a, 0]}><boxGeometry args={[0.02, 0.3, 0.01]} /><meshBasicMaterial color="#c9dbeb" /></mesh>; })}
        </group>; })}
        {/* Entrance tunnel facing +z */}
        <group position={[0, 0, R - 0.15]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.62, 0.62, 0.9, 20, 1, true, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#eef5fd" roughness={0.9} side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, 0, 0.46]} rotation={[0, 0, 0]}><circleGeometry args={[0.5, 20, 0, Math.PI]} /><meshBasicMaterial color={lit ? '#ffc98a' : '#3a4a5c'} toneMapped={false} /></mesh>
        </group>
        {/* Ice window */}
        <mesh position={[-0.95, 0.9, 1.05]} rotation={[0, -0.7, 0]}><circleGeometry args={[0.18, 16]} /><meshStandardMaterial color="#bfe8ff" emissive={lit ? '#ffb768' : '#000'} emissiveIntensity={lit ? 0.8 : 0} /></mesh>
        {lit && <pointLight position={[0, 0.35, R + 0.9]} color="#ffb768" intensity={0.8} distance={2.5} />}
        {/* Snow mounds at the foot */}
        {[[1.5, 0.8], [-1.4, 1.1], [1.0, -1.4]].map(([x, z], i) => <mesh key={i} position={[x, 0, z]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.35, 12, 8]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>)}
    </group>;
};

const TentMesh = ({ tent, watching = false }: { tent: TentState; watching?: boolean }) => {
    if (tent.id === 'iceland_tent') return <Igloo lit={tent.isLit !== false} />;
    const texture = useMemo(() => createPatternTexture(tent.pattern), [tent.pattern]);
    return <LivingTent tent={tent} texture={texture} color={getPatternBaseColor(tent.pattern)} watching={watching} />;
};

/** Newer footwear: flip-flops (bare foot on a thin sole with a Y strap) and blue sneakers with white crew socks. */
function ExtraShoe({ kind, legH, legW, legD, footW, footH, footD, bareFootH, skin }: { kind: string; legH: number; legW: number; legD: number; footW: number; footH: number; footD: number; bareFootH: number; skin: string }) {
  if (kind === 'GREY_FLIPFLOPS' || kind === 'PURPLE_FLIPFLOPS') {
    const sole = kind === 'GREY_FLIPFLOPS' ? '#a7adb3' : '#b28ce8', strap = kind === 'GREY_FLIPFLOPS' ? '#e9ecef' : '#f3e9ff';
    return <group>
      <mesh position={[0, -legH + 0.01, 0.03]} scale={[footW * 0.56, 0.01, footD * 0.58]}><cylinderGeometry args={[1, 1, 2, 24]} /><meshToonMaterial color={sole} /></mesh>
      <mesh position={[0, -legH + 0.02, 0.022]} scale={[footW * 0.46, bareFootH * 1.25, footD * 0.48]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={skin} /></mesh>
      {[-1, 1].map(s => <mesh key={s} position={[s * footW * 0.22, -legH + 0.02 + bareFootH + 0.004, 0.03]} rotation={[0, s * 0.7, 0]}><boxGeometry args={[0.018, 0.014, footD * 0.42]} /><meshToonMaterial color={strap} /></mesh>)}
      <mesh position={[0, -legH + 0.02 + bareFootH + 0.006, 0.03 + footD * 0.2]}><sphereGeometry args={[0.014, 8, 6]} /><meshToonMaterial color={strap} /></mesh>
    </group>;
  }
  if (kind.startsWith('RUN_')) return <RunShoe kind={kind} legH={legH} legW={legW} footW={footW} footH={footH} footD={footD} />;
  if (kind === 'BLUE_SNEAKERS_SOCKS') return <group>
    {/* White crew sock showing above the shoe, then a round blue sneaker */}
    <mesh position={[0, -legH + footH + 0.035, 0]}><cylinderGeometry args={[legW * 0.5 + 0.008, legW * 0.5 + 0.01, 0.09, 20]} /><meshToonMaterial color="#fbfbf8" /></mesh>
    <mesh position={[0, -legH + footH + 0.078, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[legW * 0.5 + 0.008, 0.007, 6, 20]} /><meshToonMaterial color="#e8eef6" /></mesh>
    <RoundSneaker color="#4a8fe0" legH={legH} footW={footW} footH={footH} footD={footD} />
  </group>;
  return null;
}

const DraggableObject = ({ id, position, rotation, isSelected, onSelect, onMove, onInteract, isEditMode, greetingText, onCloseGreeting, children }: any) => {
    const [hovered, setHover] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
    const intersect = new THREE.Vector3();
    const dragCaptureRef = useRef<{ pointerId: number; target: any } | null>(null);
    const downRef = useRef<{ x: number; y: number } | null>(null);
    const movedRef = useRef(false);

    useCursor(hovered, isEditMode ? 'move' : 'pointer', 'auto');

    // Play mode: only a real tap opens the object's menu — press and release on the object without moving
    // (12px on touch, 6px with a mouse) within half a second, and not part of a two-finger gesture.
    // Opening on pointer-down made every camera drag that started on an object pop a menu.
    const tapRef = useRef<{ x: number; y: number; t: number; pointerId: number; moved: boolean; cleanup: () => void } | null>(null);
    useEffect(() => () => tapRef.current?.cleanup(), []);
    const startTap = (e: any) => {
        tapRef.current?.cleanup();
        const threshold = e.pointerType === 'touch' ? 12 : 6;
        const tap = { x: e.clientX ?? 0, y: e.clientY ?? 0, t: performance.now(), pointerId: e.pointerId, moved: false, cleanup: () => {} };
        const onMoveAny = (ev: PointerEvent) => { if (ev.pointerId === tap.pointerId && Math.hypot(ev.clientX - tap.x, ev.clientY - tap.y) > threshold) tap.moved = true; };
        const onDownAny = (ev: PointerEvent) => { if (ev.pointerId !== tap.pointerId) tap.moved = true; };
        window.addEventListener('pointermove', onMoveAny);
        window.addEventListener('pointerdown', onDownAny);
        tap.cleanup = () => { window.removeEventListener('pointermove', onMoveAny); window.removeEventListener('pointerdown', onDownAny); };
        tapRef.current = tap;
    };

    const handlePointerDown = (e: any) => {
        if (!isEditMode) {
            e.stopPropagation();
            startTap(e);
            return;
        }
        e.stopPropagation();
        window.dispatchEvent(new Event('zc-item-drag-start'));
        if (onSelect) onSelect(id);
        downRef.current = { x: e.clientX ?? 0, y: e.clientY ?? 0 };
        movedRef.current = false;
        setIsDragging(true);
        // @ts-ignore
        e.target.setPointerCapture(e.pointerId);
        dragCaptureRef.current = { pointerId: e.pointerId, target: e.target };
    };

    const handlePointerUp = (e: any) => {
        if (!isEditMode) {
            const tap = tapRef.current;
            tapRef.current = null;
            tap?.cleanup();
            if (!tap || tap.pointerId !== e.pointerId || tap.moved || performance.now() - tap.t > 500) return;
            e.stopPropagation();
            if (onInteract) onInteract(id);
            return;
        }
        e.stopPropagation();
        setIsDragging(false);
        // @ts-ignore
        e.target.releasePointerCapture(e.pointerId);
        dragCaptureRef.current = null;
        // Decorate mode only selects and moves things; it never triggers their activities.
    };

    useEffect(() => {
        if (!isEditMode) {
            setIsDragging(false);
            dragCaptureRef.current = null;
            return;
        }
        const handleGlobalPointerUp = () => {
            window.dispatchEvent(new Event('zc-item-drag-end'));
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
            userData={{ itemRoot: true }}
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

const Pet = ({ pet, position, isSelected, onSelect, onMove, isEditMode, onInteract, greetingText, onCloseGreeting, hungry, feeding }: any) => {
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
            {feeding && <PetBowl kind={feeding} />}
            {hungry && !feeding && !isEditMode && <HungryHint />}
            {/* Minimal soft-toy pets (style concept A) */}
            {TOY_PET_TYPES.includes(pet.type) && <ToyPet type={pet.type} />}
            {pet.type === 'Turtle' && <ToyTurtle />}
            {pet.type === 'WhiteBird' && <BirdModel />}
            {pet.type === 'Chicken' && <ChickenModel />}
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

/**
 * Choice menu above an object (tent, sunbed, friend, pet…). Rendered as HTML over the canvas so it is never
 * hidden inside the object it belongs to and taps always reach the buttons, not the object behind them.
 */
const ActionMenu = ({ position, options, yOffset = 0.8 }: { position: [number, number, number]; options: Array<{ label: string; onSelect: () => void }>; yOffset?: number; maxScale?: number }) => (
    <group position={[position[0], position[1] + yOffset, position[2]]}>
        <Html center zIndexRange={[35, 30]} className="action-menu-anchor">
            <div className="action-menu" role="menu" onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()} onClick={e => e.stopPropagation()} onWheel={e => e.stopPropagation()}>
                {options.map(option => <button key={option.label} type="button" role="menuitem" onClick={e => { e.stopPropagation(); option.onSelect(); }}>{option.label}</button>)}
            </div>
        </Html>
    </group>
);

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
    onDockInteract = () => {},
    paused = false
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
        type: 'sunbed' | 'picnic' | 'tent' | 'shelter' | 'friend' | 'pet' | 'cake' | 'sea';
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
        nordic_sauna: 1.6, sauna_barrel: 1.7, sauna_smoke: 1.7, sauna_sento: 1.7, sauna_kiln: 1.4,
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
        picnic_table_small: { width: 2.0, depth: 1.2, topY: 0.56, padding: 0.2 },
        picnic_table_bistro: { width: 2.0, depth: 1.2, topY: 0.56, padding: 0.2 },
        picnic_table_gingham: { width: 2.0, depth: 1.2, topY: 0.56, padding: 0.2 },
        picnic_table_log: { width: 2.0, depth: 1.2, topY: 0.56, padding: 0.2 }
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

    const [flash, setFlash] = useState(false);
    // Snorkelling: clear-water view of the reef, and the triggerfish dodging mission.
    const [diving, setDiving] = useState(false);
    const [diveFade, setDiveFade] = useState(0);
    const [reefMsg, setReefMsg] = useState<string | null>(null);
    const reefDodges = useRef(0);
    const reefMsgTimer = useRef<number | undefined>(undefined);
    const sayReef = useCallback((text: string, ms = 3200) => { setReefMsg(text); window.clearTimeout(reefMsgTimer.current); reefMsgTimer.current = window.setTimeout(() => setReefMsg(null), ms); }, []);
    const onReefBite = useCallback(() => {
        // Nipped on the toe: it swells up, you climb out of the water and wrap it in a bandage.
        reefDodges.current = 0;
        setDiveFade(f => f + 1);
        window.setTimeout(() => {
            setGameState((prev: GameState) => ({ ...cancelActivity(prev), injury: { kind: 'toe', until: Date.now() + 3 * 60 * 1000 } }));
            sayReef('앗 따끔!! 트리거피쉬가 발가락을 물었어요 🐟💢 발가락이 퉁퉁 부어서 물 밖으로 나와 붕대를 감았어요 🩹', 7000);
        }, 260);
    }, [sayReef, setGameState]);
    const onReefDodge = useCallback(() => {
        reefDodges.current += 1;
        if (reefDodges.current <= 5) { setGameState((prev: GameState) => ({ ...prev, shells: (prev.shells ?? 6) + 1 })); sayReef(`트리거피쉬를 따돌렸어요! 🐚 +1 (${reefDodges.current}/5)`); }
        else sayReef('트리거피쉬를 또 따돌렸어요! 🏊');
    }, [sayReef, setGameState]);
    const snorkeling = gameState.avatar.pose === 'SNORKEL';
    // Snorkelling starts with the camera under the water; "물 위에서 보기" switches back to the island view.
    const [deepDive, setDeepDive] = useState(false);
    useEffect(() => {
        if (!snorkeling) { reefDodges.current = 0; setDiving(false); setDeepDive(false); return; }
        setDiveFade(f => f + 1);
        const id = window.setTimeout(() => setDiving(true), 260);
        return () => window.clearTimeout(id);
    }, [snorkeling]);
    const diveOn = snorkeling && diving;
    const interiorTent: TentState | undefined = !isEditMode && gameState.cameraMode === 'TENT_INTERIOR' ? gameState.tents.find((t: TentState) => t.id === gameState.restingTentId) : undefined;
    useEffect(() => { dive.on = diveOn; dive.cx = gameState.avatar.position[0]; dive.cz = gameState.avatar.position[2]; return () => { dive.on = false; }; }, [diveOn, gameState.avatar.position]);
    useEffect(() => { dive.deep = diveOn && deepDive; }, [diveOn, deepDive]);
    // A short blue fade hides the jump between the surface and the deep.
    // Getting out of the sea: stop the swim and stand on the wet sand nearest to where you were.
    const leaveWater = useCallback((x: number, z: number, then?: [number, number, number]) => {
        const r = Math.max(0.001, Math.hypot(x, z)), k = (ISLAND_RADIUS + 1.0) / r;
        const pos: [number, number, number] = [x * k, 0, z * k];
        setDiving(false);
        setGameState((prev: GameState) => { const n = cancelActivity(prev); return { ...n, avatar: { ...n.avatar, pose: 'IDLE', position: pos } }; });
        if (then) window.setTimeout(() => setMoveTarget(then), 120);
    }, [setGameState, setMoveTarget]);
    useEffect(() => {
        const h = (e: Event) => { const d = (e as CustomEvent).detail; leaveWater(d.x, d.z); };
        window.addEventListener('zc-swim-exit', h); return () => window.removeEventListener('zc-swim-exit', h);
    }, [leaveWater]);
    const toggleDive = () => { setDiveFade(f => f + 1); window.setTimeout(() => { setDiving(v => !v); setDeepDive(false); }, 260); };

    // --- Friends: tap a friend to choose a little interaction, played out by both characters.
    const [social, setSocial] = useState<{ partnerId: string; kind: SocialKind } | null>(null);
    const socialTimer = useRef<number | null>(null);
    useEffect(() => () => { if (socialTimer.current) window.clearTimeout(socialTimer.current); }, []);
    useEffect(() => { if (gameState.avatar.pose !== 'SOCIAL' && social) setSocial(null); }, [gameState.avatar.pose, social]);

    const startSocial = useCallback((partnerId: string, kind: SocialKind) => {
        const partner = gameState.partners.find(p => p.id === partnerId);
        if (!partner || isBusy(gameState)) return;
        setActionMenu(null);
        setMoveTarget(null);
        const me = playerRef.current?.position;
        const px = partner.position[0], pz = partner.position[2];
        let dx = (me?.x ?? px + 1) - px, dz = (me?.z ?? pz) - pz;
        const len = Math.hypot(dx, dz) || 1;
        dx /= len; dz /= len;
        const dist = kind === 'hug' ? 0.45 : kind === 'highfive' ? 0.7 : 0.95;
        const mine: [number, number, number] = [px + dx * dist, 0, pz + dz * dist];
        const faceMe = Math.atan2(-dx, -dz);
        const faceFriend = Math.atan2(dx, dz);
        setGameState((prev: GameState) => ({
            ...prev,
            cameraMode: 'ISLAND',
            avatar: { ...prev.avatar, pose: 'SOCIAL', position: mine, rotation: [0, faceMe, 0] },
            partners: prev.partners.map(p => p.id === partnerId ? { ...p, rotation: [0, faceFriend, 0] } : p),
            friendship: { ...prev.friendship, [partnerId]: (prev.friendship?.[partnerId] ?? 0) + 1 },
            stats: { ...getStats(prev), rest: Math.min(100, currentRest(prev) + 5), restAt: Date.now() },
        }));
        setSocial({ partnerId, kind });
        const lines = SOCIAL_LINES[kind];
        showBubble(partnerId, lines[Math.floor(Math.random() * lines.length)], 3800, 'click');
        if (socialTimer.current) window.clearTimeout(socialTimer.current);
        socialTimer.current = window.setTimeout(() => {
            setSocial(null);
            setGameState((prev: GameState) => prev.avatar.pose === 'SOCIAL' ? { ...prev, avatar: { ...prev.avatar, pose: 'IDLE' } } : prev);
        }, 4000);
    }, [gameState, setGameState, showBubble]);

    const isEditModeRef = useRef(isEditMode);
    isEditModeRef.current = isEditMode;
    const handlePartnerInteract = useCallback((partnerId: string) => {
        if (isEditModeRef.current) return;
        lastUserInteractRef.current = Date.now();
        const partner = gameState.partners.find(p => p.id === partnerId);
        if (!partner || isBusy(gameState)) {
            showBubble(partnerId, GREETINGS[Math.floor(Math.random() * GREETINGS.length)], 3000, 'click');
            return;
        }
        clearBubble();
        setSelectedItemId(null);
        setActionMenu({ id: partnerId, type: 'friend', position: partner.position });
    }, [gameState, showBubble, clearBubble, setSelectedItemId]);

    // --- Pet care: feed, treat, pet. The player crouches beside the pet for a few seconds.
    const [petCare, setPetCare] = useState<{ petId: string; kind: PetCareKind } | null>(null);
    const petCareTimer = useRef<number | null>(null);
    useEffect(() => () => { if (petCareTimer.current) window.clearTimeout(petCareTimer.current); }, []);
    useEffect(() => { if (gameState.avatar.pose !== 'ACT' && petCare && !gameState.activityJob) setPetCare(null); }, [gameState.avatar.pose, gameState.activityJob, petCare]);

    // ---- Lively faces & automatic outfit changes ----
    const pose = gameState.avatar.pose;
    const job = gameState.activityJob;
    const inSauna = ['LOYLY', 'TUB'].includes(pose) || job?.activityId === 'soak' || !!job?.courseId?.startsWith('bomb_');
    const inWater = ['SWIM', 'SNORKEL', 'FLOAT', 'SURF', 'SLIDE'].includes(pose);
    // Joy: a short cheer right after finishing an activity or a dish.
    // The wardrobe panel (outside decorate mode) also needs catalog pictures baked.
    const [thumbsWanted, setThumbsWanted] = useState(false);
    useEffect(() => { const on = (e: Event) => setThumbsWanted(!!(e as CustomEvent).detail); window.addEventListener('zc-thumbs-wanted', on); return () => window.removeEventListener('zc-thumbs-wanted', on); }, []);
    const [joyUntil, setJoyUntil] = useState(0);
    // After eating, a contented full-tummy face for a few seconds.
    const [fullUntil, setFullUntil] = useState(0);
    const wasEating = useRef(false);
    const eatingNow = pose === 'EAT' || ['eat', 'sip', 'snack'].includes(job?.activityId ?? '');
    useEffect(() => {
        if (wasEating.current && !eatingNow) { setFullUntil(Date.now() + 7000); const t = setTimeout(() => setFullUntil(0), 7100); wasEating.current = false; return () => clearTimeout(t); }
        wasEating.current = eatingNow;
    }, [eatingNow]);
    const flushSpan: [number, number] | undefined = inSauna ? (job ? [job.startedAt, job.finishAt] : [Date.now() - 20000, Date.now() + 20000]) : undefined;
    const comfortSettings = useComfort();
    // While an item is being dragged in decorate mode, the view stays put.
    useEffect(() => {
        const off = () => { if (controlsRef.current) controlsRef.current.enabled = false; };
        const on = () => { if (controlsRef.current) controlsRef.current.enabled = true; };
        window.addEventListener('zc-item-drag-start', off); window.addEventListener('zc-item-drag-end', on);
        return () => { window.removeEventListener('zc-item-drag-start', off); window.removeEventListener('zc-item-drag-end', on); };
    }, []);
    const busyKey = job ? `a:${job.activityId}` : gameState.cookingJob ? 'c' : '';
    const prevBusy = useRef(busyKey);
    useEffect(() => {
        if (prevBusy.current && !busyKey) {
            setJoyUntil(Date.now() + 3500);
            const id = window.setTimeout(() => setJoyUntil(0), 3550);
            prevBusy.current = busyKey;
            return () => window.clearTimeout(id);
        }
        prevBusy.current = busyKey;
    }, [busyKey]);
    // Close-up camera while doing something, always from in front so the face shows: over the counter
    // (pan and cook both in frame) at the kitchen, a gentle zoom for activities, tighter for pet care,
    // and it stays for the little cheer when the job is done.
    // Birthday: a white goose flies a cake over once on the player's birthday (set in the island guide).
    const [gooseTarget, setGooseTarget] = useState<[number, number, number] | null>(null);
    const [gooseLoad, setGooseLoad] = useState<'cake' | 'letter'>('cake');
    const gooseMailUnread = useRef(false);
    gooseMailUnread.current = !!gameState.gooseMail?.unread && !isBusy(gameState);
    mediaNow.bookCover = gameState.activityJob?.activityId === 'read' ? findMyBook(gameState, gameState.activityJob.courseId)?.cover : undefined;
    const [birthdayCheer, setBirthdayCheer] = useState<{ pos: [number, number, number]; text: string } | null>(null);
    useEffect(() => {
        const check = () => {
            if (gooseTarget || document.body.dataset.visiting || !playerRef.current) return;
            const cake = birthdayToday();
            if (!cake && !gooseMailUnread.current) return;
            setGooseLoad(cake ? 'cake' : 'letter');
            const p = playerRef.current.position, a = playerRef.current.rotation.y;
            setGooseTarget([p.x + Math.sin(a) * 1.3, 0, p.z + Math.cos(a) * 1.3]);
        };
        const first = window.setTimeout(check, 4000);
        const every = window.setInterval(check, 15000);
        window.addEventListener('zc-birthday-set', check);
        return () => { window.clearTimeout(first); window.clearInterval(every); window.removeEventListener('zc-birthday-set', check); };
    }, [gooseTarget, gameState.gooseMail?.unread]);
    const cameraFocus = useMemo<CameraFocus>(() => {
        const cj = gameState.cookingJob;
        if (cj) {
            const st = gameState.placedItems.find(i => i.id === cj.stationId);
            if (st?.itemId === 'outdoor_kitchen') {
                const r = st.rotation?.[1] ?? 0, lx = cookwareFor(cj.recipeId) === 'board' ? -0.55 : 0.45, lz = cookwareFor(cj.recipeId) === 'board' ? 0.05 : 0.17;
                return { point: [st.position[0] + lx * Math.cos(r) + lz * Math.sin(r), (st.position[1] ?? 0) + 0.6, st.position[2] - lx * Math.sin(r) + lz * Math.cos(r)], dist: 2.7, elev: 0.75 };
            }
            return { dist: 3.8 };
        }
        const tc = gameState.tableCook;
        if (tc) {
            const table = gameState.placedItems.find(i => i.id === tc.tableId);
            if (table) return { point: [table.position[0], (table.itemId === 'camping_table' ? 0.54 : 0.56) - 0.9, table.position[2]], dist: 3.6, elev: 0.95 };
        }
        // Eating or sipping: look across the table at her face with the plate in between.
        if (job && ['eat', 'sip', 'snack', 'tea'].includes(job.activityId)) {
            const st = gameState.placedItems.find(i => i.id === job.stationId);
            if (st) return { point: [st.position[0], (st.position[1] ?? 0) + 0.15, st.position[2]], dist: 3.3, elev: 0.5 };
        }
        if (petCare) return { dist: 3.2 };
        if (job && !['boat', 'paddle', 'kite', 'slide', 'surf', 'ride', 'bike'].includes(job.activityId)) return { dist: 4.2 };
        if (joyUntil > Date.now()) return { dist: 3.4 };
        return null;
    }, [gameState.cookingJob, job, gameState.placedItems, petCare, joyUntil, gameState.tableCook?.tableId]);
    const playerMood: 'bliss' | 'sleep' | 'excited' | 'sleepy' | 'happy' | 'yummy' | 'joy' | 'full' | undefined =
        joyUntil > Date.now() && pose === 'IDLE' ? 'joy'
        : fullUntil > Date.now() && pose === 'IDLE' ? 'full'
        : inSauna || pose === 'BURY' ? 'bliss'
        : pose === 'NAP' ? 'sleep'
        : pose === 'EAT' || ['eat', 'sip', 'snack'].includes(job?.activityId ?? '') ? 'yummy'
        : ['DANCE', 'SLIDE', 'VOLLEY', 'SWIM', 'SURF', 'RIDE', 'BOAT', 'PADDLE'].includes(pose) || job?.activityId === 'craftshow' || job?.activityId === 'kite' ? 'excited'
        : pose === 'FOOTBATH' ? 'bliss'
        // (The half-lidded "sleepy" face looked odd, so floating on a tube, movies and rolling smile instead.)
        : ['SOCIAL', 'PHOTO', 'UKE', 'PAINT', 'CRAFT', 'COOK', 'GRILL', 'ROAST', 'WEAVE', 'MIX', 'MOVIE', 'FLOAT', 'ROLL'].includes(pose) || !!petCare ? 'happy'
        : undefined;
    // Sauna → towel wrap, water → swimsuit (keeps the player's own swimsuit if already wearing one).
    const SWIMWEAR = ['PINK_BIKINI', 'SKY_BIKINI_SKIRT', 'PURPLE_BIKINI_GRADIENT_SKIRT', 'BLACK_ONEPIECE', 'BLACK_BOXERS', 'BLACK_RASHGUARD', 'NEON_ONEPIECE'];
    const baseAvatar = gameState.avatar;
    const autoOutfit: AvatarState['outfit'] | null = inSauna ? 'WHITE_TOWEL_WRAP' : inWater ? (SWIMWEAR.includes(baseAvatar.outfit) ? baseAvatar.outfit : 'SKY_BIKINI_SKIRT') : null;
    const dressedAvatar = useMemo(() => autoOutfit && autoOutfit !== baseAvatar.outfit
        ? { ...baseAvatar, outfit: autoOutfit, accessories: baseAvatar.accessories.filter(a => !['HEADPHONES_NECK', 'KEYBOARD', 'SCARF_WHITE', 'SCARF_BLACK'].includes(a)) }
        : baseAvatar, [baseAvatar, autoOutfit]);
    const [poofCount, setPoofCount] = useState(0);
    const lastOutfit = useRef(dressedAvatar.outfit);
    useEffect(() => {
        if (lastOutfit.current !== dressedAvatar.outfit) { lastOutfit.current = dressedAvatar.outfit; setPoofCount(c => c + 1); }
    }, [dressedAvatar.outfit]);

    const startPetCare = useCallback((petId: string, kind: PetCareKind) => {
        const pet = gameState.pets.find(p => p.id === petId);
        if (!pet || isBusy(gameState)) return;
        const cost = PET_CARE[kind].cost;
        if ((gameState.shells ?? 6) < cost) { showBubble(petId, '조개조각이 부족해요 🐚', 2500, 'click'); setActionMenu(null); return; }
        setActionMenu(null); setMoveTarget(null);
        const me = playerRef.current?.position;
        const px = pet.position[0], pz = pet.position[2];
        let dx = (me?.x ?? px + 1) - px, dz = (me?.z ?? pz) - pz;
        const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
        setGameState((prev: GameState) => ({
            ...prev,
            shells: (prev.shells ?? 6) - cost,
            avatar: { ...prev.avatar, pose: 'ACT', position: [px + dx * 0.7, 0, pz + dz * 0.7], rotation: [0, Math.atan2(-dx, -dz), 0] },
            pets: prev.pets.map(p => p.id === petId ? { ...p, rotation: [0, Math.atan2(dx, dz), 0] } : p),
        }));
        setPetCare({ petId, kind });
        holdPet(petId, 7000 + 15000);
        if (petCareTimer.current) window.clearTimeout(petCareTimer.current);
        petCareTimer.current = window.setTimeout(() => {
            setPetCare(null);
            setGameState((prev: GameState) => ({
                ...prev,
                avatar: prev.avatar.pose === 'ACT' ? { ...prev.avatar, pose: 'IDLE' } : prev.avatar,
                pets: prev.pets.map(p => p.id === petId ? { ...p, love: (p.love ?? 0) + PET_CARE[kind].love, ...(kind !== 'pat' ? { fedAt: Date.now() } : {}) } : p),
                stats: { ...getStats(prev), rest: Math.min(100, currentRest(prev) + 6), restAt: Date.now() },
            }));
            const lines = PET_CARE[kind].lines;
            showBubble(petId, lines[Math.floor(Math.random() * lines.length)], 4500, 'click');
        }, 7000);
    }, [gameState, setGameState, showBubble]);

    const talkToPet = useCallback(async (pet: PetState) => {
        setActionMenu(null);
        showBubble(pet.id, "…", 4000, 'click');
        try {
            const text = await generatePetThought(pet, gameState.weather, gameState.time);
            showBubble(pet.id, text || GREETINGS[Math.floor(Math.random() * GREETINGS.length)], 4000, 'click');
        } catch {
            showBubble(pet.id, GREETINGS[Math.floor(Math.random() * GREETINGS.length)], 4000, 'click');
        }
    }, [gameState.weather, gameState.time, showBubble]);

    const handlePetInteract = useCallback((pet: PetState) => {
        if (isEditModeRef.current) return;
        lastUserInteractRef.current = Date.now();
        holdPet(pet.id, 20000);
        clearBubble();
        setSelectedItemId(null);
        setActionMenu({ id: pet.id, type: 'pet', position: pet.position });
    }, [clearBubble, setSelectedItemId]);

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
        // Tapping the beach while swimming at the surface: climb out and walk there.
        if (!isEditMode && !diveOn && gameState.activityJob?.activityId === 'sea' && ['SWIM', 'SNORKEL', 'FLOAT'].includes(gameState.avatar.pose)) {
            e.stopPropagation();
            const p = e.point as THREE.Vector3;
            const pos = playerRef.current?.position;
            leaveWater(pos ? pos.x : p.x, pos ? pos.z : p.z, [Math.round(p.x * 2) / 2, 0, Math.round(p.z * 2) / 2]);
            return;
        }
        if (isEditMode || isBusy(gameState)) return;
        e.stopPropagation();
        const point = e.point as THREE.Vector3;
        const target = new THREE.Vector3(point.x, 0, point.z);
        if (target.length() > WALK_LIMIT) target.setLength(WALK_LIMIT);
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

    // Tapping open water (not the island or an item) asks what to do there.
    const handleSeaTap = (e: any) => {
        if (!isEditMode && (e.delta ?? 0) <= 8 && gameState.activityJob?.activityId === 'sea' && ['SNORKEL', 'SWIM'].includes(gameState.avatar.pose)) {
            // Free swimming: tapping the water steers the swimmer there.
            e.stopPropagation();
            swimTap.x = e.point.x; swimTap.z = e.point.z; swimTap.at = performance.now();
            return;
        }
        if (isEditMode || isBusy(gameState) || (e.delta ?? 0) > 8) return;
        if (e.intersections?.[0] && e.intersections[0].object !== e.eventObject) return;
        if (gameState.injury && gameState.injury.until > Date.now()) { e.stopPropagation(); sayReef(`🩹 발가락이 나을 때까지 물놀이는 쉬어요 (${Math.ceil((gameState.injury.until - Date.now()) / 60000)}분)`); return; }
        const p = e.point as THREE.Vector3;
        if (Math.hypot(p.x, p.z) < ISLAND_RADIUS + 0.3 || Math.hypot(p.x, p.z) > ISLAND_RADIUS + 60) return;
        e.stopPropagation();
        setMoveTarget(null);
        // The menu pops up at the nearby water where the swim will happen, not on the far horizon.
        const r = Math.hypot(p.x, p.z), near = Math.min(r, ISLAND_RADIUS + 5) / r;
        setActionMenu({ id: seaStationId(p.x, p.z), type: 'sea', position: [p.x * near, -0.2, p.z * near] });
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

    const [dressFocus, setDressFocus] = useState(false);
    useEffect(() => { const on = (e: Event) => setDressFocus(!!(e as CustomEvent).detail); window.addEventListener('zc-dress-focus', on); return () => window.removeEventListener('zc-dress-focus', on); }, []);
    useEffect(() => { if (!isEditMode) setDressFocus(false); }, [isEditMode]);
    const openActionMenu = useCallback((payload: { id: string; type: 'sunbed' | 'picnic' | 'tent' | 'shelter' | 'friend' | 'pet' | 'cake'; position: [number, number, number]; rotation?: [number, number, number] }) => {
        lastUserInteractRef.current = Date.now();
        setMoveTarget(null);
        setSelectedItemId(null);
        clearBubble();
        setActionMenu(payload);
    }, [clearBubble, setSelectedItemId]);

    const collectBeachShell = useCallback((slot: string) => {
        setGameState((prev: GameState) => ({ ...prev, shells: (prev.shells ?? 6) + 1, beachShellsTakenAt: { ...prev.beachShellsTakenAt, [slot]: Date.now() } }));
    }, [setGameState]);

    const stopMovementActivity = useCallback(() => {
        setMoveTarget(null);
        // Snapshot the live transform before React updates the riding pose.
        const pos = playerRef.current?.position.clone();
        const angle = playerRef.current?.rotation.y ?? 0;
        setGameState((prev: GameState) => {
            if (!prev.activeBikeId && prev.avatar.pose !== 'RIDE') return prev;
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
            if (event.key === 'Escape' && gameState.avatar.pose === 'RIDE') {
                event.preventDefault();
                stopMovementActivity();
            }
        };
        window.addEventListener('keydown', handleStop);
        return () => window.removeEventListener('keydown', handleStop);
    }, [gameState.avatar.pose, stopMovementActivity]);

    const handleItemInteract = useCallback((item: GameItem) => {
        if (isEditModeRef.current) return;
        stopMovementActivity();
        if (ACTIVITY_ITEMS.includes(item.itemId)) {
            setMoveTarget(null); setActionMenu(null); onActivityInteract(item.id); return;
        }
        if (ISLAND_LIGHT_IDS.includes(item.itemId)) {
            setGameState((prev: GameState) => ({ ...prev, placedItems: prev.placedItems.map(current => current.id === item.id ? { ...current, itemState: { ...current.itemState, isLit: current.itemState?.isLit === false } } : current) }));
            return;
        }
        if (item.itemId === 'birthday_cake') {
            openActionMenu({ id: item.id, type: 'cake', position: item.position, rotation: item.rotation });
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
        if (PICNIC_MAT_IDS.includes(item.itemId)) {
            openActionMenu({ id: item.id, type: 'picnic', position: item.position, rotation: item.rotation });
            return;
        }
        if (item.itemId === 'mailbox') {
            toggleItemState(item.id);
        }
        if (TABLE_ITEM_IDS.includes(item.itemId)) {
            // Tables open the table-cooking menu (hot pot, grill, cauldron lid).
            setMoveTarget(null); setActionMenu(null);
            window.dispatchEvent(new CustomEvent('zc-table-tap', { detail: { tableId: item.id } }));
        }
    }, [openActionMenu, toggleItemState, setGameState, onActivityInteract, stopMovementActivity]);

    const handleTentInteract = useCallback((tent: TentState) => {
        if (isEditModeRef.current) return;
        if (isBusy(gameState)) return;
        stopMovementActivity();
        openActionMenu({ id: tent.id, type: 'tent', position: tent.position });
    }, [openActionMenu, gameState.cookingJob, gameState.activityJob, stopMovementActivity]);

    const applyActionPose = useCallback((pose: 'IDLE' | 'SIT' | 'LIE', position: [number, number, number], opts?: { openTent?: boolean; tentId?: string; faceY?: number }) => {
        if (isBusy(gameState)) return;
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
                    ...(opts?.faceY !== undefined ? { rotation: [0, opts.faceY, 0] as [number, number, number] } : {}),
                    pose
                }
            };
        });
    }, [setGameState, setSelectedItemId, gameState.cookingJob, gameState.activityJob]);

    /** Tuck into the bed inside the tent (pillow at the back) and sleep; a good sleep refills rest. */
    const sleepInTent = useCallback((tentId: string) => {
        if (isBusy(gameState)) return;
        lastUserInteractRef.current = Date.now();
        setMoveTarget(null);
        setActionMenu(null);
        setSelectedItemId(null);
        setGameState((prev: GameState) => {
            const tent = prev.tents.find(t => t.id === tentId);
            if (!tent) return prev;
            const s = getTentScale(tent.size);
            const now = Date.now();
            return {
                ...prev,
                tents: prev.tents.map(t => t.id === tentId ? { ...t, isDoorOpen: true } : t),
                cameraMode: 'TENT_INTERIOR',
                restingTentId: tentId,
                stats: { ...getStats(prev), rest: Math.min(100, currentRest(prev, now) + 30), restAt: now },
                avatar: { ...prev.avatar, pose: 'NAP', position: [tent.position[0] + TENT_BED.x * s, TENT_BED.top * s + 0.08, tent.position[2] + TENT_BED.footZ * s], rotation: [0, 0, 0] },
            };
        });
    }, [setGameState, setSelectedItemId, gameState.cookingJob, gameState.activityJob]);

    const map = useMemo(()=>[
        { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
        { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
        { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
        { name: 'right', keys: ['ArrowRight', 'KeyD'] },
        { name: 'jump', keys: ['Space'] }, 
    ], [])

    const isNight = gameState.time === TimeOfDay.NIGHT;
    // How much lamps light up their surroundings: full at night, some at dusk/dawn or in rain.
    useEffect(() => {
        const t = gameState.time;
        const base = t === TimeOfDay.NIGHT ? 1 : t === TimeOfDay.SUNSET || t === TimeOfDay.DAWN ? 0.6 : t === TimeOfDay.PINK || t === TimeOfDay.SUNRISE ? 0.35 : 0;
        setLampDarkness(Math.max(base, gameState.weather === WeatherType.RAINY ? 0.3 : 0));
    }, [gameState.time, gameState.weather]);
    const isSunset = gameState.time === TimeOfDay.SUNSET;
    const isDawn = gameState.time === TimeOfDay.DAWN;
    const isSunrise = gameState.time === TimeOfDay.SUNRISE;
    const isPink = gameState.time === TimeOfDay.PINK;
    
    const getSkyColor = () => {
        if (isNight) return "#2a2f5e";
        if (isSunset) return gameState.weather === WeatherType.RAINY ? "#d35400" : "#ff7e5f";
        if (isPink) return "#f6b3d0";
        const skies = {
            [WeatherType.SUNNY]: isDawn ? "#a7b4e6" : isSunrise ? "#ffc8b0" : "#8fd3f4",
            [WeatherType.CLOUDY]: isDawn ? "#8294b0" : isSunrise ? "#c9aaa0" : "#91b3c9",
            [WeatherType.RAINY]: isDawn ? "#637b9a" : isSunrise ? "#9d949e" : "#63889f",
            [WeatherType.SNOWY]: isDawn ? "#9caecb" : isSunrise ? "#d6bdba" : "#aac9df"
        };
        return skies[gameState.weather];
    };

    // Keep the selected surface's pigment; lighting supplies the time-of-day tint.
    const getGroundColor = () => {
        // Kaikōura: green coastal grassland inland (the grey shingle is drawn as a shore band).
        if (gameState.islandTheme === KAIKOURA_THEME) return '#8cc466';
        // Bora Bora: powder-white coral sand.
        if (gameState.islandTheme === ICELAND_THEME) return '#94b07a';   // mossy turf (snow patches drawn on top)
        if (gameState.islandTheme === BORA_THEME) return '#7fbf66';      // green palm garden (powder-white beach drawn as a shore band)
        if (gameState.islandTheme === PHUKET_THEME) return '#ecdcb4';    // warm Andaman sand
        if (gameState.islandTheme === GILI_THEME) return '#f8f1de';      // bright white coral sand
        if (gameState.islandTheme === MALDIVES_THEME) return '#7fc46a';  // green island garden (white beach drawn as a shore band)
        if (gameState.islandTheme === HAWAII_THEME) return '#6db65a';    // lush green inland (golden beach drawn as a shore band)
        if (gameState.islandTheme === OLUDENIZ_THEME) return '#ddd8cd';  // pale pebble beach
        if (gameState.islandTheme === GREEK_THEME) return '#f7f2ea';     // whitewashed stone
        // Red Sea: warm golden desert sand.
        if (gameState.islandTheme === REDSEA_THEME) return '#f4dfb2';   // pale golden coral sand
        switch (gameState.floor) {
            case FloorType.GRASS: return isSunset || isPink ? "#f3d98a" : "#8edb83";
            case FloorType.SNOW: return "#e5edf2";
            case FloorType.SAND: return "#f7e2b0";
            case FloorType.CORAL_SAND: return "#f8f1de";
            case FloorType.DIRT: return "#b87650";
            default: return "#8edb83";
        }
    };

    const bgColor = getSkyColor();
    const groundColor = getGroundColor();
    const isSand = gameState.floor === FloorType.SAND || gameState.floor === FloorType.CORAL_SAND;
    // Each travel island has its own sea colour (see design/refs/islands_concept.png).
    const ISLAND_WATER: Record<string, string> = {
        [HAWAII_THEME]: '#1fc8de', [MALDIVES_THEME]: '#72f2e4', [GILI_THEME]: '#5fe2cf', [OLUDENIZ_THEME]: '#2fa6dc',
        [GREEK_THEME]: '#2a6fc0', [KAIKOURA_THEME]: '#4f9fb4', [ICELAND_THEME]: '#3f86a8', [BORA_THEME]: '#2fd6d0',
        [PHUKET_THEME]: '#22cfc6', [REDSEA_THEME]: '#0fc6d8',
    };
    const islandWater = gameState.islandTheme ? ISLAND_WATER[gameState.islandTheme] : undefined;
    const waterStyle = useMemo(() => {
        if (islandWater) return { color: islandWater, roughness: 0.22, metalness: 0.06, bumpScale: 0.08, displacementScale: 0.035, opacity: 0.84 };
        if (waterTheme === WaterTheme.EMERALD) {
            return {
                color: '#58e0d8',
                roughness: 0.22,
                metalness: 0.05,
                bumpScale: 0.07,
                displacementScale: 0.03,
                opacity: 0.8
            };
        }
        return {
            color: '#4fd3e6',
            roughness: 0.25,
            metalness: 0.08,
            bumpScale: 0.09,
            displacementScale: 0.04,
            opacity: 0.82
        };
    }, [waterTheme, islandWater]);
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
            nordic_sauna: 1.6, sauna_barrel: 1.4, sauna_smoke: 1.6, sauna_sento: 1.7, sauna_kiln: 1.5,
            japanese_onsen: 1.5,
            outdoor_kitchen: 0.9,
            vegetable_patch: 0.9,
            snorkel_spot: 0.7,
            reading_nook: 0.9,
            nomad_desk: 0.9,
            sea_slide: 0.8,
            craft_table: 0.9,
            selfcare_bath: 0.6,
            sand_bath: 0.5,
            kayak_stand: 0.9, boat_pier: 0.5, treasure_sign: 0.4, swim_buoys: 0.3, tide_pool: 1.0, plankton_cove: 0.6, volleyball_court: 0.3, kite_stand: 0.7, sea_easel: 0.4,
            ocean_swing: 0.6,
            outdoor_cinema: 0.9,
            photo_zone: 1.2, photo_zone_flower: 1.2,
            ukulele_stool: 0.5,
            zen_garden: 1.2, shishi_odoshi: 0.5, herb_planter: 0.4,
            onsen_hinoki: 1.3, onsen_rock_pool: 2.0, onsen_milky: 1.4, onsen_yuzu: 1.1, onsen_greentea: 1.1, onsen_sakura: 1.1, onsen_lavender: 1.1, onsen_rose: 1.1, onsen_foot: 0.9,
            swim_ring_stand: 0.8,
            blue_lagoon: 2.2,
            star_blanket: 0.9,
            fishing_spot: 0.9,
            singing_bowl: 0.4,
            bungeoppang_cart: 1.0,
            xmas_tree: 1.0, xmas_gifts: 0.5, xmas_wreath: 0.4, candy_cane_lights: 0.7, xmas_reindeer: 0.6, xmas_sleigh: 0.9, gingerbread_house: 0.7, snow_globe: 0.4,
            tree_twin_palm: 1.0, tree_banana: 0.8, tree_traveler: 0.8, tree_plumeria: 0.9, tree_hibiscus: 0.7, tree_monstera: 0.7, tree_bird_paradise: 0.6,
            cocktail_bar: 1.0,
            white_lounger: 0.6, coconut_stall: 1.0, vintage_stall: 1.0, fruit_tree: 0.9, grape_vine: 1.0, rice_paddy: 1.0, wine_barrel: 0.55,
            rain_shelter: 1.8,
            sunbed: 0.9,
            picnic_mat: 1.0, picnic_mat_sky: 1.0, picnic_mat_orange: 1.0, picnic_mat_mint: 1.0, picnic_mat_lemon: 1.0,
            orange_mat: 0.9,
            camping_chair: 0.7,
            camping_table: 0.9,
            picnic_table_small: 1.6, picnic_table_bistro: 1.6, picnic_table_gingham: 1.6, picnic_table_log: 1.6,
            campfire: 0.6,
            beach_pool: 2.3, lily_phonograph: 0.45, gingham_diary: 0.42, birthday_cake: 0.55,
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
                radius: (radiusMap[item.itemId] ?? 0.6) * saunaScale(item)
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
        // Candy-pastel daylight: bright, slightly cool fill so the toon shadow band stays light and clean.
        let ambInt = 0.55;
        let dirInt = 1.25;
        let dirColor = "#fffaf0";
        let skyFill = "#cfe8ff";
        let fillInt = 0.6;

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
        if (actionMenu.type === 'pet') {
            const pet = gameState.pets.find(p => p.id === actionMenu.id);
            if (!pet) return null;
            const hungry = isPetHungry(pet);
            return {
                options: [
                    { label: `${pet.name} · 애정 ${pet.love ?? 0}${hungry ? ' · 배고파요' : ''}`, onSelect: () => setActionMenu(null) },
                    { label: `밥 주기 (조개 ${PET_CARE.feed.cost})`, onSelect: () => startPetCare(pet.id, 'feed') },
                    { label: `간식 주기 (조개 ${PET_CARE.treat.cost})`, onSelect: () => startPetCare(pet.id, 'treat') },
                    { label: '쓰다듬기', onSelect: () => startPetCare(pet.id, 'pat') },
                    { label: '말 걸어보기', onSelect: () => talkToPet(pet) },
                ],
                yOffset: 1.1,
            };
        }
        if (actionMenu.type === 'friend') {
            const hearts = gameState.friendship?.[actionMenu.id] ?? 0;
            return {
                options: [
                    ...SOCIAL_OPTIONS.map(o => ({ label: o.label, onSelect: () => startSocial(actionMenu.id, o.kind) })),
                    { label: `${gameState.partners.find(p => p.id === actionMenu.id)?.name ?? '친구'} · 우정 ${hearts}`, onSelect: () => setActionMenu(null) },
                ],
                yOffset: 1.9,
            };
        }
        if (actionMenu.type === 'sea') {
            const go = (course: string) => { setGameState((prev: GameState) => startActivity(prev, 'sea', course, actionMenu.id)); setActionMenu(null); };
            const shore = Math.hypot(actionMenu.position[0], actionMenu.position[2]);
            return { options: [
                { label: '🏊 수영하기', onSelect: () => go('swim') },
                { label: '🤿 스노클링', onSelect: () => go('snorkel') },
                { label: '🛟 튜브 타기', onSelect: () => go('float') },
                { label: '🚶 물가로 걷기', onSelect: () => { const k = (ISLAND_RADIUS - 1.5) / shore; setMoveTarget([Math.round(actionMenu.position[0] * k * 2) / 2, 0, Math.round(actionMenu.position[2] * k * 2) / 2]); setActionMenu(null); } },
            ], yOffset: 0.8 };
        }
        if (actionMenu.type === 'cake') {
            const cake = gameState.placedItems.find((item: GameItem) => item.id === actionMenu.id);
            const slices = cake?.itemState?.slices ?? 8;
            const patchCake = (patch: any) => setGameState((prev: GameState) => ({ ...prev, placedItems: prev.placedItems.map(item => item.id === actionMenu.id ? { ...item, itemState: { ...item.itemState, ...patch } } : item) }));
            const cheer = (text: string) => { setBirthdayCheer({ pos: actionMenu.position, text }); window.setTimeout(() => setBirthdayCheer(null), 4000); };
            return { options: [
                { label: '🎉 파티하기', onSelect: () => { patchCake({ party: Date.now() }); setJoyUntil(Date.now() + 4000); cheer('🎉 생일 축하합니다~ 🎶'); setActionMenu(null); } },
                ...(slices > 0 ? [{ label: `🍰 한 조각 먹기 (${slices}/8)`, onSelect: () => {
                    patchCake({ slices: slices - 1 });
                    setGameState((prev: GameState) => ({ ...prev, stats: addRest(prev, 5, Date.now()) }));
                    setJoyUntil(Date.now() + 2500);
                    cheer(slices === 1 ? '😋 마지막 조각까지 냠! 휴식 +5' : '😋 달콤해! 휴식 +5');
                    setActionMenu(null);
                } }] : []),
                { label: '🧹 치우기', onSelect: () => {
                    cheer('✨ 반짝반짝 깨끗해졌어요');
                    setGameState((prev: GameState) => ({ ...prev, placedItems: prev.placedItems.filter(item => item.id !== actionMenu.id) }));
                    setActionMenu(null);
                } },
            ], yOffset: 1.6 };
        }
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
                    { label: '앉기', onSelect: () => applyActionPose('SIT', actionMenu.position, { faceY: actionMenu.rotation?.[1] ?? 0 }) },
                    { label: '눕기', onSelect: () => applyActionPose('LIE', liePosition, { faceY: actionMenu.rotation?.[1] ?? 0 }) }
                ],
                yOffset: actionMenuOffsets.picnic
            };
        }
        return {
            options: [
                { label: '앉아서 쉬기', onSelect: () => applyActionPose('SIT', actionMenu.position, { openTent: true, tentId: actionMenu.id }) },
                { label: '누워서 쉬기', onSelect: () => applyActionPose('LIE', actionMenu.position, { openTent: true, tentId: actionMenu.id }) },
                { label: '🛏️ 침대에서 잠자기', onSelect: () => sleepInTent(actionMenu.id) },
                ...(gameState.tents.find((tent: TentState) => tent.id === actionMenu.id)?.tv ? [{ label: '📺 TV 보며 쉬기', onSelect: () => applyActionPose('SIT', actionMenu.position, { openTent: true, tentId: actionMenu.id }) }] : []),
                { label: gameState.tents.find((tent: TentState) => tent.id === actionMenu.id)?.tv ? 'TV 치우기' : '📺 TV 설치하기', onSelect: () => {
                    setGameState((prev: GameState) => ({ ...prev, tents: prev.tents.map(tent => tent.id === actionMenu.id ? { ...tent, tv: !tent.tv } : tent) }));
                    setActionMenu(null);
                } },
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

    // Catalog/picker pictures: items, the character in an outfit/shoes/hair/accessory, or a tent pattern.
    const thumbRef = useRef<THREE.Group>(null);
    const renderThumb = (key: string, item: GameItem) => {
        const [kind, id] = key.includes(':') ? key.split(':') : ['item', key];
        if (kind === 'item') return renderItemVisual(item);
        if (kind === 'tent') {
            const base = gameState.tents[0];
            return base ? <TentMesh tent={{ ...base, position: [0, 0, 0], rotation: [0, 0.4, 0], pattern: id as any }} /> : null;
        }
        const a = gameState.avatar;
        const avatar: AvatarState = { ...a, pose: 'IDLE', position: [0, 0, 0], rotation: [0, 0.35, 0],
            ...(kind === 'outfit' ? { outfit: id as any } : kind === 'top' ? { outfit: 'MIX' as any, top: id as any, bottom: 'shorts_white' as any } : kind === 'bottom' ? { outfit: 'MIX' as any, top: 'tee_white' as any, bottom: id as any } : kind === 'shoes' ? { shoes: id as any } : kind === 'hair' ? { hairstyle: id as any } : kind === 'acc' ? { accessories: [id as any] } : {}) };
        return <Player avatar={avatar} playerRef={thumbRef} isPartner getGroundY={() => 0} />;
    };

    // What a placed item looks like (shared by the island and the decorate-catalog thumbnails).
    const renderItemVisual = (item: GameItem) => <>
                            {item.itemId === 'tree_pine' && <Tree type={0} />}
                            {item.itemId === 'tree_zelkova' && <Tree type={1} />}
                            {item.itemId === 'tree_round' && <Tree type={2} />}
                            {item.itemId === 'tree_birch' && <Tree type={3} />}
                            {item.itemId === 'tree_palm' && (() => {
                                // Each palm gets its own height and lean from its id, so groves look natural (Bali style).
                                let h = 0; for (const ch of item.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
                                const k = (h % 1000) / 1000;
                                return <PalmTree height={2.3 + k * 2.2} lean={0.18 + ((h >> 10) % 100) / 100 * 0.45} seed={h % 97} />;
                            })()}
                            {item.itemId === 'tree_lemon' && <Tree type={5} />}
                            {item.itemId === 'tree_baobab' && <Tree type={6} />}

                            {TROPICAL_PLANT_IDS.includes(item.itemId) && <TropicalPlant kind={item.itemId} />}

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
                            {ACTIVITY_ITEMS.includes(item.itemId) && <group scale={saunaScale(item)}><RetreatModel item={item} cooking={gameState.cookingJob?.stationId === item.id || gameState.activityJob?.stationId === item.id} recipe={gameState.cookingJob?.stationId === item.id ? gameState.cookingJob.recipeId : gameState.activityJob?.stationId === item.id ? gameState.activityJob.courseId : undefined} /></group>}
                            {COASTAL_ITEM_IDS.includes(item.itemId) && <CoastalItem kind={item.itemId} lit={item.itemState?.isLit !== false} />}
                            {ISLAND_DECOR_IDS.includes(item.itemId) && <IslandDecor kind={item.itemId} lit={item.itemState?.isLit !== false} />}
                            {REGIONAL_PLANT_IDS.includes(item.itemId) && <RegionalPlant kind={item.itemId} />}
                            {TRAVEL_PROP_IDS.includes(item.itemId) && <TravelProp kind={item.itemId} lit={item.itemState?.isLit !== false} active={gameState.activityJob?.stationId === item.id} drinks={item.itemState?.drinks as string[] | undefined} />}
                            {BALI_ITEM_IDS.includes(item.itemId) && <BaliItem kind={item.itemId} lit={item.itemState?.isLit !== false} />}
                            {SCENIC_ITEM_IDS.includes(item.itemId) && <ScenicItem kind={item.itemId} />}
                            {ONSEN_VARIANT_IDS.includes(item.itemId) && <OnsenVariant kind={item.itemId} />}
                            {SAUNA_VARIANT_IDS.includes(item.itemId) && <SaunaVariant kind={item.itemId} active={gameState.activityJob?.stationId === item.id && gameState.activityJob?.courseId === 'loyly'} />}
                            {SMALL_LIGHT_IDS.includes(item.itemId) && <SmallLight kind={item.itemId} lit={item.itemState?.isLit !== false} />}
                            {HEALING_DECOR_IDS.includes(item.itemId) && <HealingDecorItem kind={item.itemId} />}
                            {COZY_ITEM_IDS.includes(item.itemId) && <CozyItem kind={item.itemId} state={item.itemState} />}
                            {item.itemId === 'rain_shelter' && <RainShelter lit={!!item.itemState?.isLit} />}
                            {item.itemId === 'sunbed' && <Sunbed />}
                            
                            
                            {CHRISTMAS_ITEM_IDS.includes(item.itemId) && <ChristmasItem kind={item.itemId} />}
                            {UPGRADED_PROP_IDS.includes(item.itemId) && <UpgradedProp kind={item.itemId} />}
                            

                            {item.itemId === 'campfire' && <Campfire />}
                            
                            {item.itemId === 'wood_lamp' && <WoodenStreetLamp />}
                            {item.itemId === 'candle' && <Candle />}
                            {item.itemId === 'flashlight' && <Flashlight />}
                            
                            
                            {item.itemId === 'picnic_table_small' && <SmallPicnicTable />}
                            {PICNIC_TABLE_VARIANTS.includes(item.itemId) && <PicnicTableVariant id={item.itemId} />}
                            
                            {item.itemId === 'duck_float' && <DuckFloat />}
                            {item.itemId === 'duck_feet' && <DuckFeet />}
                            
                            {item.itemId === 'sandcastle' && <Sandcastle />}
                            {item.itemId === 'surfboard' && <Surfboard />}
                            {item.itemId === 'mailbox' && <PrettyMailbox isOpen={!!item.itemState?.isOpen} />}
                            
                            {item.itemId === 'coffee_pot' && <CoffeePot />}
                            {item.itemId === 'camping_burner' && <CampingBurner />}
                            {item.itemId === 'ramen_pot' && <RamenPot />}
                            {item.itemId === 'spoon_chopsticks' && <SpoonChopsticksSet />}
                            {item.itemId === 'choco_cookie' && <ChocoCookie />}
                            
                            {item.itemId === 'tteokbokki' && <Tteokbokki />}
                            {item.itemId === 'pineapple_skewer' && <PineappleSkewer />}
                            {item.itemId === 'asparagus_skewer' && <AsparagusSkewer />}
                            {item.itemId === 'coconut_juice' && <CoconutJuice />}
                            {item.itemId === 'white_lounger' && <WhiteLounger />}
                            {item.itemId === 'coconut_stall' && <CoconutStall />}
                            {item.itemId === 'vintage_stall' && <VintageStall />}
                            
                            {item.itemId === 'laptop' && <Laptop />}
                            {item.itemId === 'music_desk' && <MusicDesk albums={gameState.myAlbums} podCover={gameState.nowPlaying?.cover ?? gameState.myAlbums?.[0]?.cover} />}
                            {item.itemId === 'memory_board' && <MemoryBoard memories={gameState.memories} />}
                            {item.itemId === 'cover_bookshelf' && <CoverBookshelf books={gameState.myBooks} />}
                            {item.itemId === 'smartphone' && !gameState.phoneDetox && <Smartphone />}
                            {item.itemId === 'phone_jail' && <PhoneJail locked={!!gameState.phoneDetox} />}
                            {item.itemId === 'suitcase' && <Suitcase />}
                            
                            {item.itemId === 'tangerine' && <Tangerine />}
                            
                            
    </>;

    return (
        <div className="w-full h-full relative">
            <KeyboardControls map={map}>
                {/* Render at the screen's native pixel ratio (up to 3x on iPhones) so phones look sharp */}
                <Canvas frameloop={paused ? 'never' : 'always'} shadows dpr={[1, 2]} gl={{ powerPreference: 'high-performance', antialias: true }} camera={{ position: [0, 8, 12], fov: 45 }} onPointerMissed={handleBackgroundClick}>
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
                    <hemisphereLight args={[skyFill, "#d8c6a6", fillInt]} />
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

                    {/* Candy-pastel sky (style concept 12): gradient dome and puffy pink-bellied clouds */}
                    <GradientSky mood={isNight ? 'night' : isSunset ? 'sunset' : isPink ? 'pink' : isDawn ? 'dawn' : isSunrise ? 'sunrise' : 'day'} overcast={gameState.weather === WeatherType.RAINY ? 0.6 : gameState.weather === WeatherType.CLOUDY ? 0.35 : gameState.weather === WeatherType.SNOWY ? 0.4 : 0} />
                    {!isNight && gameState.weather !== WeatherType.RAINY && <PuffyClouds tint={isSunset ? '#ffc6a8' : '#ffd6ea'} />}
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
                    <WaterPlane vivid={isFriendIslandTheme(gameState.islandTheme)}
                        textures={waterTextures}
                        color={waterStyle.color}
                        roughness={waterStyle.roughness}
                        metalness={waterStyle.metalness}
                        bumpScale={waterStyle.bumpScale}
                        displacementScale={waterStyle.displacementScale}
                        opacity={snorkeling ? 0.45 : waterStyle.opacity}
                        onTap={handleSeaTap}
                    />
                    {!isNight && <WaterGlitter />}
                    <ShoreWater night={isNight} />
                    {!isNight && <StarSparkles />}
                    {!isFriendIslandTheme(gameState.islandTheme) && <DistantIslets />}
                    <Seabed topColor={groundColor} map={isSand ? sandTextures.map : undefined} bump={isSand ? sandTextures.bump : undefined} />
                    {gameState.islandTheme === KAIKOURA_THEME && <KaikouraScenery />}
                    {gameState.islandTheme === KAIKOURA_THEME && <KaikouraCritters />}
                    {gameState.islandTheme === REDSEA_THEME && <RedSeaFish />}
                    {gameState.islandTheme === GREEK_THEME && isNight && <SantoriniNightLights />}
                    {gameState.islandTheme === ICELAND_THEME && <IcelandScenery night={isNight} />}
                    {gameState.islandTheme === BORA_THEME && <BoraBoraScenery />}
                    {gameState.islandTheme === PHUKET_THEME && <PhuketScenery />}
                    {gameState.islandTheme === REDSEA_THEME && <RedSeaScenery />}
                    {gameState.islandTheme === GILI_THEME && <GiliScenery />}
                    {gameState.islandTheme === OLUDENIZ_THEME && <AntalyaScenery />}
                    {gameState.islandTheme === GREEK_THEME && <GreekScenery />}
                    {gameState.islandTheme === MALDIVES_THEME && <MaldivesScenery />}
                    {gameState.islandTheme === HAWAII_THEME && <HawaiiScenery />}
                    <TropicalFishSchools />
                    {!isFriendIslandTheme(gameState.islandTheme) && <BeachCrabs groundY={getIslandSurfaceY} />}
                    <SeaTurtle orbit={{ radius: 33.5, speed: 0.045, phase: 0.6 }} />
                    <SeaOtter angle={0.9} />
                    <Dolphins />
                    <BeachShells taken={gameState.beachShellsTakenAt} disabled={isEditMode} onCollect={collectBeachShell} />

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
                            <TentMesh tent={tent} watching={!!tent.tv && gameState.restingTentId === tent.id && gameState.cameraMode === 'TENT_INTERIOR' && gameState.avatar.pose === 'SIT'} />
                        </DraggableObject>
                    ))}

                    {gameState.cookingJob && <CookingBubble job={gameState.cookingJob} playerRef={playerRef} setGame={setGameState} />}
                    {gameState.activityJob && <ActivityBubble job={gameState.activityJob} playerRef={playerRef} setGame={setGameState} />}
                    {gameState.avatar.pose === 'SNORKEL' && !diveOn && <SnorkelEffects playerRef={playerRef} />}
                    {!diveOn && <WindLeaves followRef={playerRef} />}
                    {snorkeling && !diveOn && <ReefLife center={gameState.avatar.position} playerRef={playerRef} onBite={onReefBite} onDodge={onReefDodge} />}
                    {diveOn && <><DiveWorld cx={gameState.avatar.position[0]} cz={gameState.avatar.position[2]} onFloorTap={(x, z) => { swimTap.x = x; swimTap.z = z; swimTap.at = performance.now(); }} /><ReefLife deep center={[gameState.avatar.position[0], 0, gameState.avatar.position[2]]} playerRef={playerRef} onBite={onReefBite} onDodge={onReefDodge} /></>}
                    {(gameState.avatar.pose === 'FLOAT' || gameState.avatar.pose === 'SURF' || gameState.avatar.pose === 'PADDLE' || gameState.avatar.pose === 'BOAT' || gameState.avatar.pose === 'SWIM') && <SnorkelEffects playerRef={playerRef} snorkel={false} />}
                    {gameState.avatar.pose === 'FISH' && <FishingLine playerRef={playerRef} />}
                    {gameState.avatar.pose === 'UKE' && <MusicNotes playerRef={playerRef} />}
                    {gameState.activityJob?.activityId === 'volunteer' && gameState.activityJob.courseId === 'turtles' && <BabyTurtles playerRef={playerRef} />}
                    {gameState.activityJob?.activityId === 'quick' && gameState.activityJob.courseId === 'beach_shower' && <ShowerDrops playerRef={playerRef} />}
                    {gameState.activityJob?.activityId === 'plankton' && <PlanktonGlow playerRef={playerRef} />}
                    {gameState.activityJob?.activityId === 'kite' && <FlyingKite playerRef={playerRef} id={gameState.activityJob.courseId} />}
                    {gameState.activityJob?.activityId === 'boat' && gameState.activityJob.courseId === 'jetski' && <WakeSpray playerRef={playerRef} />}
                    {/* 한상차림: dishes carried to a table sit on its top in a neat grid (and stay while you eat them) */}
                    {gameState.placedItems.filter((t: GameItem) => TABLE_ITEM_IDS.includes(t.itemId) && ((t.itemState?.spread?.length ?? 0) > 0 || (gameState.activityJob?.activityId === 'eat' && gameState.activityJob.stationId === t.id && (t.itemState?.eatingSpread?.length ?? 0) > 1))).map((t: GameItem) => {
                        const eating = !(t.itemState?.spread?.length);
                        const dishes: string[] = eating ? t.itemState.eatingSpread.slice(1) : t.itemState.spread;
                        const topY = t.itemId === 'camping_table' ? 0.54 : 0.56;
                        const n = dishes.length, cols = Math.min(3, n), rows = Math.ceil(n / 3);
                        return <group key={`spread-${t.id}`} position={[t.position[0], topY, t.position[2]]} rotation={[0, t.rotation?.[1] ?? 0, 0]}>
                            {dishes.map((d, i) => { const r = Math.floor(i / 3), c = i % 3, inRow = r === rows - 1 ? n - r * 3 : cols;
                                return <group key={i} position={[(c - (inRow - 1) / 2) * 0.36, 0, (r - (rows - 1) / 2) * 0.32 + (eating ? 0.12 : 0)]} scale={0.82}><FoodModel meal={d} /></group>; })}
                        </group>;
                    })}
                    {gameState.activityJob?.activityId === 'listen' && (() => {
                        // The record player sits on the ground in front of her while she listens.
                        const j = gameState.activityJob!, a = gameState.avatar.rotation[1], [ax, , az] = gameState.avatar.position;
                        const mine = findMyAlbum(gameState, j.courseId), kind = mine?.kind ?? (j.courseId.includes('cd') ? 'CD' : 'LP');
                        return <group position={[ax + Math.sin(a) * 0.62, 0, az + Math.cos(a) * 0.62]} rotation={[0, a + Math.PI, 0]} scale={1.3}>
                            {kind === 'LP' ? <Turntable cover={mine?.cover} playing /> : <CDPlayer cover={mine?.cover} playing />}
                        </group>;
                    })()}
                    {gameState.activityJob?.activityId === 'tea' && (() => {
                        const j = gameState.activityJob!;
                        teaSession.start = j.startedAt; teaSession.end = j.finishAt;
                        const table = gameState.placedItems.find(i => i.id === j.stationId);
                        if (!table) return null;
                        return <TeaSet teaId={j.courseId} position={table.position} rotationY={table.rotation?.[1] ?? 0} topY={table.itemId === 'camping_table' ? 0.54 : 0.56} />;
                    })()}
                    {gameState.tableCook && (() => {
                        const tc = gameState.tableCook;
                        const table = gameState.placedItems.find(i => i.id === tc.tableId);
                        if (!table) return null;
                        const topY = table.itemId === 'camping_table' ? 0.54 : 0.56;
                        return <TableCookSet session={tc} position={table.position} rotationY={table.rotation?.[1] ?? 0} topY={topY} />;
                    })()}
                    {gameState.activityJob?.activityId === 'boat' && ['cruise', 'glass'].includes(gameState.activityJob.courseId) && <BoatCompanions playerRef={playerRef} kind={gameState.activityJob.courseId} />}
                    {gameState.activityJob?.activityId === 'selfcare' && !gameState.activityJob.courseId.startsWith('bomb_') && gameState.activityJob.courseId !== 'mirror' && <>
                        {gameState.activityJob.courseId !== 'scrub' && <ShowerDrops playerRef={playerRef} />}
                        <SelfCareSuds playerRef={playerRef} course={gameState.activityJob.courseId} />
                    </>}
                    {gameState.activityJob?.activityId === 'photo' && (() => {
                        const booth = gameState.placedItems.find((i: GameItem) => i.id === gameState.activityJob?.stationId);
                        return booth ? <PhotoCapture job={gameState.activityJob!} booth={booth} onFlash={() => { setFlash(true); window.setTimeout(() => setFlash(false), 350); }}
                            onCapture={(src) => setGameState((prev: GameState) => ({ ...prev, photos: [{ src, at: Date.now(), pose: prev.activityJob?.courseId ?? '' }, ...(prev.photos ?? [])].slice(0, MAX_PHOTOS) }))} /> : null;
                    })()}
                    <OutfitPoof targetRef={playerRef} trigger={poofCount} />
                    {gameState.avatar.pose === 'SNORKEL' && !diveOn && <SeaTurtle followRef={playerRef} orbit={{ radius: 1.7, speed: -0.32, phase: 2 }} scale={0.8} />}
                    <group onClick={e => { if (isEditMode || gameState.activityJob || gameState.cookingJob) return; e.stopPropagation(); setMoveTarget(null); window.dispatchEvent(new CustomEvent('zc-player-tap')); }}>
                    <Player 
                        cookingRecipe={gameState.cookingJob?.recipeId}
                        socialKind={gameState.avatar.pose === 'SOCIAL' ? social?.kind : undefined}
                        umbrella={!!gameState.umbrella}
                        freeSwim={gameState.activityJob?.activityId === 'sea'}
                        injured={!!gameState.injury && gameState.injury.until > Date.now()}
                        eyeMood={playerMood} flushSpan={flushSpan}
                        mealId={gameState.tableCook ? `table:${gameState.tableCook.cooker}` : gameState.activityJob?.activityId === 'tea' ? `tea:${gameState.activityJob.courseId}` : petCare && !gameState.activityJob ? (petCare.kind === 'pat' ? 'act:pet' : 'act:crouch') : gameState.activityJob?.activityId === 'volunteer' ? `act:${VOLUNTEER_TASKS.find(v => v.id === gameState.activityJob!.courseId)?.kind ?? 'crouch'}` : gameState.activityJob?.activityId === 'soda' ? `soda:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'quick' ? `act:${QUICK_ACTIONS[gameState.activityJob.courseId]?.kind ?? ''}` : gameState.activityJob?.activityId === 'paddle' ? `paddle:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'boat' ? `boat:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'beachcomb' ? (gameState.activityJob.courseId === 'treasure' ? 'act:dig' : 'act:crouch') : gameState.activityJob?.activityId === 'tidepool' ? 'act:crouch' : gameState.activityJob?.activityId === 'plankton' ? 'act:wade' : gameState.activityJob?.activityId === 'kite' ? `kite:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'paint' ? `paint:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'sandbath' ? 'act:crouch' : gameState.activityJob?.activityId === 'yoga' ? `roll:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'dance' ? `dance:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'selfcare' ? `act:${SELFCARE_KINDS[gameState.activityJob.courseId] ?? 'shower'}` : gameState.activityJob?.activityId === 'roast' ? `roast:${['tteok', 'sweet_potato', 'salmon'].includes(gameState.activityJob.courseId) ? gameState.activityJob.courseId : 'marshmallow'}` : gameState.activityJob?.activityId === 'craftshow' ? `show:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'craft' ? `craft:${CRAFT_GOODS.find(g => g.id === gameState.activityJob!.courseId)?.tag ?? 'hand'}` : gameState.activityJob?.activityId === 'uke' ? `uke:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'photo' ? `photo:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'eat' ? gameState.activityJob.courseId : gameState.activityJob?.activityId === 'sip' ? `cocktail:${gameState.activityJob.courseId}` : gameState.activityJob?.activityId === 'snack' ? `snack:${gameState.activityJob.courseId}` : gameState.restingTentId && gameState.avatar.pose === 'NAP' ? 'bed' : undefined}
                        avatar={dressedAvatar} 
                        playerRef={playerRef}
                        moveTarget={isEditMode ? null : moveTarget}
                        setMoveTarget={setMoveTarget}
                        obstacles={obstacleData}
                        getGroundY={getIslandSurfaceY}
                    />
                    </group>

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
 
                                socialKind={social?.partnerId === partner.id ? social.kind : undefined}
                                // The DraggableObject already places the friend; the inner Player stays at its origin
                                // (passing the world position here drew friends at twice their real offset).
                                avatar={{ ...partner, position: [0, 0, 0] }} 
                                playerRef={{ current: null } as any} 
                                isPartner={true} 
                                getGroundY={getIslandSurfaceY}
                            />
                        </DraggableObject>
                    ))}

                    {(isEditMode || thumbsWanted) && <ThumbBaker render={renderThumb} />}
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
                                ACTIVITY_ITEMS.includes(item.itemId) || TABLE_ITEM_IDS.includes(item.itemId) || item.itemId === 'birthday_cake' || ISLAND_LIGHT_IDS.includes(item.itemId) || item.itemId === 'rain_shelter' || item.itemId === 'sunbed' || PICNIC_MAT_IDS.includes(item.itemId) || item.itemId === 'mailbox'
                                    ? () => handleItemInteract(item)
                                    : undefined
                            }
                            isEditMode={isEditMode}
                        >
                            {renderItemVisual(item)}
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
                            hungry={isPetHungry(pet)}
                            feeding={petCare?.petId === pet.id && petCare.kind !== 'pat' ? petCare.kind : undefined}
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

                    <CameraController playerRef={playerRef} controlsRef={controlsRef} isEditMode={isEditMode} interior={interiorTent ? { x: interiorTent.position[0], z: interiorTent.position[2], s: getTentScale(interiorTent.size), fromBack: gameState.avatar.pose === 'SIT' } : null} focus={cameraFocus} dressFocus={dressFocus} editFocus={isEditMode && selectedItemId ? (gameState.placedItems.find((i: GameItem) => i.id === selectedItemId)?.position ?? null) : null} />
                    {gooseTarget && <GooseDelivery target={gooseTarget} load={gooseLoad} onDone={() => setGooseTarget(null)} onDrop={() => {
                        if (gooseLoad === 'letter') { setBirthdayCheer({ pos: gooseTarget, text: '💌 흰 기러기가 편지를 가져왔어요!' }); window.setTimeout(() => setBirthdayCheer(null), 5000); setGameState((prev: GameState) => prev.gooseMail ? { ...prev, gooseMail: { ...prev.gooseMail, unread: false } } : prev); window.dispatchEvent(new Event('zc-letter-open')); return; }
                        const bp = GIFT_ITEMS[0];
                        localStorage.setItem('zoey-cake-year', String(new Date().getFullYear()));
                        setGameState((prev: GameState) => ({ ...prev, placedItems: [...prev.placedItems, { ...bp, itemId: bp.id, id: `birthday_cake_${Date.now()}`, position: [gooseTarget[0], 0, gooseTarget[2]], rotation: [0, 0, 0] }] }));
                        setBirthdayCheer({ pos: gooseTarget, text: '🎂 생일 축하해요! 흰 기러기가 케이크를 배달했어요' }); window.setTimeout(() => setBirthdayCheer(null), 6000);
                    }} />}
                    {birthdayCheer && <Html position={[birthdayCheer.pos[0], 1.9, birthdayCheer.pos[2]]} center zIndexRange={[20, 0]}><div className="whitespace-nowrap rounded-full bg-white/95 px-4 py-2 text-sm font-black text-pink-500 shadow-lg">{birthdayCheer.text}</div></Html>}
                    <DebugSceneStats />
                    <ShadowThrottle />
                    <OrbitControls 
                        ref={controlsRef} 
                        enablePan={false} 
                        enableRotate={true}
                        enableZoom={true}
                        autoRotate={false}
                        rotateSpeed={comfortSettings.sens}
                        zoomSpeed={0.4 + comfortSettings.sens * 0.6}
                        enableDamping
                        dampingFactor={comfortSettings.comfort ? 0.06 : 0.1}
                        maxPolarAngle={Math.PI / 2 - 0.1} 
                        minDistance={5} 
                        maxDistance={isMobile ? 44 : 32} 
                    />
                </Canvas>
            </KeyboardControls>
            <MovementControls game={gameState} onStop={stopMovementActivity} />
            {flash && <div className="photo-flash" aria-hidden="true" />}
            {snorkeling && <div className="absolute left-1/2 -translate-x-1/2 top-20 z-20 flex flex-col items-center gap-2 pointer-events-none">
                <div className="flex gap-2">
                    <button type="button" onClick={toggleDive} className="pointer-events-auto rounded-full bg-white/90 shadow px-3.5 py-2 text-sm font-black text-sky-800">{diving ? '🏝️ 물 위에서 보기' : '🤿 물속 시점'}</button>
                    {diveOn && <button type="button" onClick={() => setDeepDive(v => !v)} className="pointer-events-auto rounded-full bg-white/90 shadow px-3.5 py-2 text-sm font-black text-sky-800">{deepDive ? '⬆️ 수면 가까이' : '⬇️ 산호까지 잠수'}</button>}
                </div>
                <div className="rounded-2xl bg-sky-900/70 text-white text-[11px] font-bold px-3 py-1.5 text-center">{diveOn ? '방향키나 바닥을 눌러 헤엄쳐요' : '방향키나 바다를 눌러 헤엄쳐요'} · 트리거피쉬 둥지(빨간 고리) 안으로만 안 들어가면 안 물려요!</div>
            </div>}
            {reefMsg && <div className="absolute left-1/2 -translate-x-1/2 top-44 z-20 rounded-2xl bg-white/95 text-sky-900 text-xs font-black px-3 py-2 shadow pointer-events-none max-w-[85vw] text-center">{reefMsg}</div>}
            {diveFade > 0 && <div key={diveFade} className="dive-fade pointer-events-none absolute inset-0 z-10" aria-hidden="true" />}
            {diveOn && <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true" style={{ background: deepDive
                ? 'radial-gradient(ellipse at 50% 40%, rgba(40,140,255,0.14) 0%, rgba(10,70,190,0.32) 70%, rgba(5,40,130,0.55) 100%)'
                : 'linear-gradient(to bottom, rgba(220,250,255,0.18) 0%, rgba(60,170,255,0.06) 30%, rgba(20,110,210,0.22) 75%, rgba(10,70,170,0.4) 100%)' }} />}
            {interiorTent && <div className="tent-sheet" role="region" aria-label="텐트에서 쉬는 중">
                <div className="tent-sheet-title"><strong>🏕️ 텐트에서 쉬는 중</strong><small>{gameState.avatar.pose === 'NAP' ? '포근하게 자는 중이에요' : '바깥 소리를 들으며 쉬고 있어요'}</small></div>
                <button type="button" className="tent-exit rd-main" onClick={() => applyActionPose('IDLE', [interiorTent.position[0], 0, interiorTent.position[2] + 2.2 * getTentScale(interiorTent.size)])}>나가기</button>
            </div>}
            {gameState.activityJob?.activityId === 'uke' && <UkuleleAudio songId={gameState.activityJob.courseId} />}
        </div>
    );
};

export default GameCanvas;

// Exported for the #poselab debugging page.
export { Player };

/** Debug page (#sealab): just the island edge, lagoon water, seabed and fish, viewed from above the shore. */
export const SeaLab = () => {
    const textures = useMemo(() => createWaterTextures(WaterTheme.EMERALD), []);
    return <div style={{ position: 'fixed', inset: 0, background: '#9fd6f2' }}>
        <Canvas camera={{ position: [0, 20, 50], fov: 45 }}>
            <ambientLight intensity={0.55} />
            <directionalLight position={[10, 20, 10]} intensity={1.25} color="#fffaf0" />
            <hemisphereLight args={['#cfe8ff', '#d8c6a6', 0.6]} />
            <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[ISLAND_RADIUS, ISLAND_RADIUS + 0.5, 0.8, 96]} /><meshStandardMaterial color="#f7e2b0" /></mesh>
            <WaterPlane textures={textures} color="#58e0d8" roughness={0.22} metalness={0.05} bumpScale={0.07} displacementScale={0.03} opacity={0.8} />
            <WaterGlitter />
            <ShoreWater />
            <StarSparkles />
            <Seabed topColor="#f7e2b0" />
            <TropicalFishSchools />
            <SeaTurtle orbit={{ radius: 25, speed: 0.05, phase: 1.4 }} />
            <OrbitControls target={[0, -0.5, 20]} />
        </Canvas>
    </div>;
};
export type { SocialKind };
