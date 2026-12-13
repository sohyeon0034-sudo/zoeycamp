import { decorateBaliRetreat, BALI_RETREAT_THEME } from './services/baliRetreat';
import { GILI_EXTRAS, GILI_LAYOUT, GILI_TENT_POSITION, OCEAN_PLAY_IDS } from './services/giliLayout';
import { AVAILABLE_ITEMS } from './constants';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import ControlPanel from './components/ControlPanel';
import IslandJourney from './components/IslandJourney';
import FriendInvite from './components/FriendInvite';
import { decodeCard, decodeSave, extractCode, friendFromCard, islandFromCard } from './services/shareLinks';
import PhoneDetox from './components/PhoneDetox';
import ShellShop from './components/ShellShop';
import ProfileSheet from './components/ProfileSheet';
import RunSheet from './components/RunSheet';
import BagSheet from './components/BagSheet';
import RetreatActivities from './components/RetreatActivities';
import TableCookPanel from './components/TableCookPanel';
import { addRest, cancelActivity, findActivity, findCourse, getShells, HERE_STATION, isBusy, startActivity } from './services/timedActivities';
import { RUN_REWARD, RUN_SECONDS, runSession } from './services/running';
import { applySunscreen, rollSunDays } from './services/sun';
import { rollGooseMail } from './services/gooseMail';
import { syncMyMedia } from './services/myMedia';
import MyTasteSheet, { type TasteTab } from './components/MyTasteSheet';
import MemoryBoardSheet from './components/MemoryBoardSheet';
import GooseLetterSheet from './components/GooseLetterSheet';
import { createActivitySpots, createChristmasDecor, createHealingSpots, createHealingCorner, createOrchardItems, createPalmGroves, createTropicalPlaza, CHRISTMAS_PROP_IDS, missingEssentials, createScentedBaths, STARTER_PANTRY, tidyHomeIsland } from './services/retreatActivities';
import IslandStories from './components/IslandStories';
import DuckStory from './components/DuckStory';
import GameHUD from './components/GameHUD';
import { isShopVisible, OPEN_SHOP_EVENT } from './services/wellnessShop';
import { toyFor } from './services/wishStore';
import SoundScape from './components/SoundScape';
const WellnessShop = React.lazy(() => import('./components/WellnessShop'));
import './ui.css';
import { decorateFriendIsland, isFriendIslandTheme, LEGACY_ISLAND_NAMES, FRIEND_ISLAND_VERSION } from './services/friendIslands';
import { GameState, WeatherType, TimeOfDay, FloorType, WaterTheme, ItemCategory } from './types';
import { Save, Check, Sun, Volume2, VolumeX, X } from 'lucide-react';

type BgmType = 'WAVE' | 'PEACEFUL' | 'RAIN' | 'JAZZ' | 'NEWAGE' | 'CUSTOM_1' | 'CUSTOM_2';

const CUSTOM_BGM_FILES: Record<'CUSTOM_1' | 'CUSTOM_2', string> = {
  CUSTOM_1: 'audio/bgm1.mp3',
  CUSTOM_2: 'audio/bgm2.mp3'
};
const DEFAULT_PROFILE_ID = 'default';
const LEGACY_SAVE_STORAGE_KEY = 'yaloo-camp-save';
const ALLOWED_HAIRSTYLES = ['SHORT', 'LONG', 'PONYTAIL', 'PONYTAIL_PINK', 'BUN_GREEN', 'HIPPIE'] as const;

const resolveAssetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;
const canUseStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
const getUserSaveKey = (username: string) => `yaloo-camp-save:${username}`;
const normalizeVector3 = (value: any, fallback: [number, number, number]): [number, number, number] => [
  typeof value?.[0] === 'number' ? value[0] : fallback[0],
  typeof value?.[1] === 'number' ? value[1] : fallback[1],
  typeof value?.[2] === 'number' ? value[2] : fallback[2],
];
const normalizeOutfit = (outfit: any) => {
  if (outfit === 'PINK_DRESS') return 'JEANS_BLOUSE';
  if (outfit === 'YELLOW_MIDI_DRESS') return 'GREEN_ONEPIECE';
  if (outfit === 'WHITE_FLOWER_DRESS') return 'GREEN_ONEPIECE';
  // Retired outfits.
  if (outfit === 'WHITE_SPA_ROBE') return 'WHITE_TOWEL_WRAP';
  if (outfit === 'YELLOW_RAINCOAT') return 'GPP_HOODIE';
  return outfit;
};
const normalizeHairstyle = (hairstyle: any) => {
  if (ALLOWED_HAIRSTYLES.includes(hairstyle)) return hairstyle;
  return 'SHORT';
};

const createDefaultGameState = (): GameState => decorateBaliRetreat({
  weather: WeatherType.RAINY,
  time: TimeOfDay.SUNSET,
  floor: FloorType.CORAL_SAND,
  waterTheme: WaterTheme.BLUE,
  islandTheme: 'forest',
  cameraMode: 'ISLAND',
  tents: [
    {
      id: 'tent_1',
      type: 'TRIANGLE',
      size: 'MEDIUM',
      pattern: 'MINT_STRIPES',
      rug: 'CLOUD_SHAG',
      isLit: false,
      isDoorOpen: true,
      position: [4, 0, -4],
    }
  ],
  placedItems: [
    { id: 'start_tree_1', itemId: 'tree_pine', name: 'Pine Tree', icon: '🌲', category: ItemCategory.PLANT, position: [0, 0, -6], rotation: [0, 0, 0] },
    { id: 'start_tree_2', itemId: 'tree_zelkova', name: 'Zelkova', icon: '🥦', category: ItemCategory.PLANT, position: [-8, 0, -5], rotation: [0, 0, 0] },
    { id: 'start_tree_3', itemId: 'tree_round', name: 'Round Tree', icon: '🌳', category: ItemCategory.PLANT, position: [9, 0, 2], rotation: [0, 0, 0] },
  ],
  avatar: {
    id: 'main_avatar',
    gender: 'FEMALE',
    skinTone: 'TONE1',
    // Signature look from the style concept: long hair with a cream ribbon, lavender crop cardigan,
    // ivory satin skirt, headphones around the neck and cosy cream boots.
    outfit: 'LAVENDER_CARDIGAN',
    shoes: 'CREAM_FLUFFY_BOOTS',
    hairstyle: 'LONG',
    blush: 'SOFT_PINK',
    accessories: ['RIBBON_BOW', 'HEADPHONES_NECK'],
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    pose: 'IDLE'
  },
  partners: [],
  pets: [
    {
      id: 'pet_initial',
      name: 'Cloudy',
      type: 'Maltese',
      mood: 'Happy',
      lastThought: '',
      icon: '🐶',
      position: [-3, 0, 5],
      rotation: [0, 0, 0]
    }
  ]
});

const normalizeLoadedGameState = (parsed: any): GameState => {
  const fallback = createDefaultGameState();
  if (!parsed || !parsed.avatar) return fallback;

  const next: any = { ...fallback, ...parsed };

  if (!next.tents && next.tent) {
    next.tents = [{ ...next.tent }];
  }

  next.tents = Array.isArray(next.tents)
    ? next.tents.map((tent: any, idx: number) => ({
        id: tent?.id ?? `tent_${idx + 1}`,
        type: tent?.type ?? 'TRIANGLE',
        size: tent?.size ?? 'MEDIUM',
        pattern: tent?.pattern ?? 'ORANGE',
        rug: tent?.rug ?? 'CLOUD_SHAG',
        isLit: tent?.isLit ?? false,
        isDoorOpen: tent?.isDoorOpen ?? true,
        ...(tent?.tv ? { tv: true } : {}),
        position: normalizeVector3(tent?.position, [4, 0, -4]),
      }))
    : fallback.tents;

  next.cameraMode = 'ISLAND';
  next.activeBikeId = null;
  next.waterTheme = next.waterTheme ?? WaterTheme.BLUE;
  next.floor = next.floor ?? FloorType.CORAL_SAND;
  // Once: the home island's default ground becomes the Gili white coral sand (still changeable under 지면).
  if (!next.storyEvents?.coralSandV1) {
    if (next.floor === FloorType.SAND || next.floor === FloorType.GRASS) next.floor = FloorType.CORAL_SAND;
    next.storyEvents = { ...next.storyEvents, coralSandV1: true };
  }

  const rawAvatar = next.avatar ?? {};
  next.avatar = {
    ...fallback.avatar,
    ...rawAvatar,
    skinTone: rawAvatar.skinTone ?? 'TONE1',
    outfit: normalizeOutfit(rawAvatar.outfit ?? fallback.avatar.outfit),
    hairstyle: normalizeHairstyle(rawAvatar.hairstyle),
    position: [0, 0, 0],
    rotation: normalizeVector3(rawAvatar.rotation, fallback.avatar.rotation),
    pose: next.cookingJob ? 'COOK' : next.activityJob ? (findCourse(next.activityJob)?.pose ?? findActivity(next.activityJob.activityId)?.pose ?? 'IDLE') : 'IDLE',
    ...(next.cookingJob || next.activityJob ? { position: normalizeVector3(rawAvatar.position, [0, 0, 0]) } : {}),
  };

  next.partners = Array.isArray(next.partners)
    ? next.partners.map((partner: any, idx: number) => {
        const basePartner = {
          ...fallback.avatar,
          id: `friend_${idx + 1}`,
          gender: 'FEMALE' as const,
          outfit: 'SKY_BIKINI_SKIRT' as const,
          shoes: 'RED_CANVAS' as const,
          hairstyle: 'LONG' as const,
          accessories: [],
          position: [0, 0, 0] as [number, number, number],
          rotation: [0, 0, 0] as [number, number, number],
          pose: 'IDLE' as const,
          blush: 'NONE' as const,
        };
        return {
          ...basePartner,
          ...partner,
          skinTone: partner?.skinTone ?? 'TONE1',
          outfit: normalizeOutfit(partner?.outfit ?? basePartner.outfit),
          hairstyle: normalizeHairstyle(partner?.hairstyle),
          accessories: Array.isArray(partner?.accessories) ? partner.accessories : [],
          position: normalizeVector3(partner?.position, basePartner.position),
          rotation: normalizeVector3(partner?.rotation, basePartner.rotation),
          pose: partner?.pose ?? 'IDLE',
        };
      })
    : [];

  next.pets = Array.isArray(next.pets)
    ? next.pets.map((pet: any, idx: number) => ({
        id: pet?.id ?? `pet_${idx + 1}`,
        name: pet?.name ?? 'Cloudy',
        type: pet?.type ?? 'Maltese',
        mood: pet?.mood ?? 'Happy',
        lastThought: pet?.lastThought ?? '',
        icon: pet?.icon ?? '🐶',
        position: [typeof pet?.position?.[0] === 'number' ? pet.position[0] : 0, 0, typeof pet?.position?.[2] === 'number' ? pet.position[2] : 0],
        rotation: normalizeVector3(pet?.rotation, [0, 0, 0]),
      }))
    : fallback.pets;

  next.placedItems = Array.isArray(next.placedItems)
    ? next.placedItems.map((item: any) => ({
        ...item,
        position: normalizeVector3(item?.position, [0, 0, 0]),
        rotation: normalizeVector3(item?.rotation, [0, 0, 0]),
      }))
    : fallback.placedItems;

  const firstMailboxIndex = next.placedItems.findIndex((item: any) => item?.itemId === 'mailbox');
  if (firstMailboxIndex !== -1) {
    next.placedItems = next.placedItems.filter((item: any, idx: number) => item?.itemId !== 'mailbox' || idx === firstMailboxIndex);
  }

  return next as GameState;
};

/** One-time: plant the harvest orchard on islands that don't have it yet. */
const seedOrchard = (state: GameState): GameState => {
  let next = state;
  const add = (flag: string, items: unknown[]) => {
    if (next.storyEvents?.[flag]) return;
    const existing = new Set(next.placedItems.map(i => i.id));
    const fresh = (items as GameState['placedItems']).filter(i => !existing.has(i.id));
    next = { ...next, placedItems: [...next.placedItems, ...fresh], storyEvents: { ...next.storyEvents, [flag]: true } };
  };
  add('orchardSeeded', createOrchardItems());
  add('activitySpotsSeeded', createActivitySpots());
  add('healingSpotsSeeded', createHealingSpots());
  add('christmasSeeded', createChristmasDecor());
  // Islands seeded before the photo zone existed get just the booth.
  add('photoZoneSeeded', createChristmasDecor().filter(i => i.itemId === 'photo_zone'));
  add('palmGrovesV1', createPalmGroves());
  add('healingCornerV1', createHealingCorner());
  add('volunteerSeeded', createChristmasDecor().filter(i => i.itemId === 'volunteer_hut'));
  add('ukuleleSeeded', createChristmasDecor().filter(i => i.itemId === 'ukulele_stool'));
  // Saves made before newer recipes lack their staples (beef, mushrooms, noodles…): add any missing ones.
  if (next.pantry) {
    const missing = Object.fromEntries(Object.entries(STARTER_PANTRY).filter(([k]) => next.pantry![k] === undefined));
    if (Object.keys(missing).length) next = { ...next, pantry: { ...missing, ...next.pantry } };
  }
  // One-time tidy-up of the home layout (a backup of the previous layout is kept).
  if (!next.storyEvents?.tidyV1 && next.placedItems.some(i => i.id === 'bali_home_21')) {
    try { if (!localStorage.getItem('zoey-before-tidy-v1')) localStorage.setItem('zoey-before-tidy-v1', JSON.stringify(next)); } catch { /* backup is best effort */ }
    next = { ...tidyHomeIsland(next), storyEvents: { ...next.storyEvents, tidyV1: true } };
  }
  // Season's end: pack away the Christmas props (backup kept) and dress the plaza for a tropical healing island.
  if (!next.storyEvents?.xmasPackedV1) {
    try { if (!localStorage.getItem('zoey-before-xmas-pack-v1')) localStorage.setItem('zoey-before-xmas-pack-v1', JSON.stringify(next)); } catch { /* backup is best effort */ }
    next = { ...next, placedItems: next.placedItems.filter(i => !CHRISTMAS_PROP_IDS.includes(i.itemId)), storyEvents: { ...next.storyEvents, xmasPackedV1: true } };
    add('tropicalPlazaV1', createTropicalPlaza());
  }
  // Performance: thin the palm groves to one palm per cluster (they were 2–3 each).
  if (!next.storyEvents?.palmThinV1) {
    next = { ...next, placedItems: next.placedItems.filter(i => !/^grove_palm_\d+_[12]$/.test(i.id)), storyEvents: { ...next.storyEvents, palmThinV1: true } };
  }
  // Make sure every island has the main activity spots (phones start fresh without hand-placed ones).
  add('essentialsV1', missingEssentials(next.placedItems));
  add('essentialsV2', missingEssentials(next.placedItems));
  add('essentialsV3', missingEssentials(next.placedItems));
  add('essentialsV4', missingEssentials(next.placedItems));
  add('essentialsV5', missingEssentials(next.placedItems));
  add('essentialsV6', missingEssentials(next.placedItems));
  add('scentedBathsV1', createScentedBaths(next.placedItems));
  // Re-arrange the home island in a Gili-island style (backup kept).
  if (!next.storyEvents?.giliLayoutV1 && next.placedItems.some(i => i.id === 'bali_home_21' || i.id === 'spot_nomad_desk')) {
    try { if (!localStorage.getItem('zoey-before-gili-v1')) localStorage.setItem('zoey-before-gili-v1', JSON.stringify(next)); } catch { /* backup is best effort */ }
    next = { ...applyGiliLayout(next, false), storyEvents: { ...next.storyEvents, giliLayoutV1: true } };
  }
  // Ocean play spots (kayak, boat tours, beachcombing, swim race, tide pools, plankton, volleyball, kites, easel).
  add('oceanPlayV1', (() => {
    const have = new Set(next.placedItems.map(i => i.id));
    return GILI_LAYOUT.filter(([id]) => OCEAN_PLAY_IDS.includes(id) && !have.has(id)).flatMap(([id, itemId, x, z, rot]) => {
      const bp = AVAILABLE_ITEMS.find(b => b.id === itemId);
      return bp ? [{ ...bp, id, itemId, position: [x, 0, z] as [number, number, number], rotation: [0, rot, 0] as [number, number, number], itemState: { isLit: true } }] : [];
    });
  })());
  // Back to the no-guest island: a save opened in the tourism build had its objects cleared (backed up). Bring them back once,
  // keeping anything placed since that this version knows.
  if (next.storyEvents?.tourismFreshV1 && !next.storyEvents?.tourismUndoneV1) {
    let backup: GameState['placedItems'] = [];
    try { backup = JSON.parse(localStorage.getItem('zoey-before-tourism-fresh') ?? '[]'); } catch { backup = []; }
    const known = new Set(AVAILABLE_ITEMS.map(b => b.id));
    const restored = Array.isArray(backup) ? backup.filter(i => known.has(i.itemId)) : [];
    const ids = new Set(restored.map(i => i.id));
    const kept = next.placedItems.filter(i => known.has(i.itemId) && !ids.has(i.id));
    next = { ...next, placedItems: [...restored, ...kept], storyEvents: { ...next.storyEvents, tourismUndoneV1: true } };
  }
  // One-time gift requested by the player: top shells up to 300 for trying out recipes.
  if (!next.storyEvents?.shellGift300) next = { ...next, shells: Math.max(next.shells ?? 0, 300), storyEvents: { ...next.storyEvents, shellGift300: true } };
  return next;
};

/**
 * Gili-island layout (services/giliLayout.ts). `strict` (new players): the island becomes exactly the layout —
 * missing objects are created and anything else is removed. Otherwise objects are only moved (and the ocean swing added).
 */
const applyGiliLayout = (state: GameState, strict: boolean): GameState => {
  const byId = new Map(state.placedItems.map(i => [i.id, i]));
  const placed: GameState['placedItems'] = [];
  GILI_LAYOUT.forEach(([id, itemId, x, z, rot]) => {
    const existing = byId.get(id);
    if (existing) { placed.push({ ...existing, position: [x, existing.position[1] ?? 0, z], rotation: [0, rot, 0] }); return; }
    if (!strict && !GILI_EXTRAS.includes(id)) return;
    const bp = AVAILABLE_ITEMS.find(b => b.id === itemId);
    if (!bp) return;
    placed.push({ ...bp, id, itemId, position: [x, 0, z], rotation: [0, rot, 0], itemState: { isLit: true } });
  });
  const inLayout = new Set(GILI_LAYOUT.map(r => r[0]));
  const others = strict ? [] : state.placedItems.filter(i => !inLayout.has(i.id));
  return { ...state, placedItems: [...placed, ...others], floor: FloorType.CORAL_SAND, waterTheme: WaterTheme.EMERALD, tents: state.tents.map((t, i) => i === 0 ? { ...t, position: GILI_TENT_POSITION } : t) };
};

/** A brand-new player's island: the Gili layout in bright daylight. */
/** Every one-time seeding step (seedOrchard): a minimal island marks them all done so nothing is added on later loads. */
const SEED_FLAGS = ['orchardSeeded', 'activitySpotsSeeded', 'healingSpotsSeeded', 'christmasSeeded', 'photoZoneSeeded', 'palmGrovesV1', 'healingCornerV1', 'volunteerSeeded', 'ukuleleSeeded', 'tidyV1', 'xmasPackedV1', 'tropicalPlazaV1', 'palmThinV1', 'essentialsV1', 'essentialsV2', 'essentialsV3', 'essentialsV4', 'essentialsV5', 'essentialsV6', 'scentedBathsV1', 'giliLayoutV1', 'oceanPlayV1'];
const MINIMAL_TABLE = (): GameState['placedItems'][number] => {
  const bp = AVAILABLE_ITEMS.find(b => b.id === 'picnic_table_small')!;
  return { ...bp, id: 'start_table', itemId: bp.id, position: [1.6, 0, -1.2], rotation: [0, 0.4, 0], itemState: { isLit: true } };
};
/** The quiet starting island: sunset, soft rain, a tent and one table. Everything else is placed by the player. */
const minimalIsland = (base: GameState): GameState => ({
  ...base, weather: WeatherType.RAINY, time: TimeOfDay.SUNSET,
  placedItems: [MINIMAL_TABLE()],
  tents: base.tents.length ? [base.tents[0]] : createDefaultGameState().tents,
  storyEvents: { ...base.storyEvents, ...Object.fromEntries(SEED_FLAGS.map(f => [f, true])), shellGift300: true, minimalStartV1: true },
  shells: Math.max(base.shells ?? 0, 300),
});
const freshIsland = (): GameState => minimalIsland(createDefaultGameState());

/**
 * One-off links for this device: ?fresh=1 resets my island to the minimal one (the old island is backed up),
 * ?fresh=undo puts the backup back. The address is cleaned afterwards so a reload doesn't repeat it.
 */
const FRESH_PARAM = (() => {
  try {
    const url = new URL(window.location.href), q = url.searchParams.get('fresh');
    if (q) { url.searchParams.delete('fresh'); window.history.replaceState(null, '', url.toString()); }
    return q;
  } catch { return null; }
})();
let freshResult: GameState | null = null;
const applyFreshLink = (state: GameState): GameState => {
  if (!FRESH_PARAM) return state;
  if (freshResult) return freshResult; // start-up code can run twice: do the reset (and the backup) once
  try {
    if (FRESH_PARAM === 'undo') { const b = localStorage.getItem('zoey-before-minimal'); freshResult = b ? seedOrchard(normalizeLoadedGameState(JSON.parse(b))) : state; }
    else { localStorage.setItem('zoey-before-minimal', JSON.stringify(state)); freshResult = minimalIsland(state); }
    saveGameStateForUser(DEFAULT_PROFILE_ID, freshResult);
    return freshResult;
  } catch { return state; }
};

const loadGameStateForUser = (username: string): GameState => {
  if (!canUseStorage()) return freshIsland();
  const saved = localStorage.getItem(getUserSaveKey(username));
  if (!saved) return freshIsland();

  try {
    return seedOrchard(normalizeLoadedGameState(JSON.parse(saved)));
  } catch (error) {
    console.error('Failed to load user save', error);
    return freshIsland();
  }
};

const saveGameStateForUser = (username: string, gameState: GameState) => {
  if (!canUseStorage()) return;
  localStorage.setItem(getUserSaveKey(username), JSON.stringify(gameState));
};

const loadInitialGameState = (): GameState => {
  if (!canUseStorage()) return freshIsland();
  if (localStorage.getItem(getUserSaveKey(DEFAULT_PROFILE_ID))) {
    return applyFreshLink(loadGameStateForUser(DEFAULT_PROFILE_ID));
  }

  const legacy = localStorage.getItem(LEGACY_SAVE_STORAGE_KEY);
  if (!legacy) return freshIsland();

  try {
    const migratedState = normalizeLoadedGameState(JSON.parse(legacy));
    saveGameStateForUser(DEFAULT_PROFILE_ID, migratedState);
    return migratedState;
  } catch (error) {
    console.error('Failed to migrate legacy save', error);
    return freshIsland();
  }
};

function App() {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isWeatherPanelOpen, setIsWeatherPanelOpen] = useState(false);
  const [isBgmOn, setIsBgmOn] = useState(true);
  const [bgmType, setBgmType] = useState<BgmType>('CUSTOM_2');
  const [isBgmMenuOpen, setIsBgmMenuOpen] = useState(false);
  const [storyRequest, setStoryRequest] = useState(0);
  const [helpRequest, setHelpRequest] = useState(0);
  const [activityItemId, setActivityItemId] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [boatReady, setBoatReady] = useState(false);
  const [visiting, setVisiting] = useState<string | null>(null);
  useEffect(() => { document.body.dataset.visiting = visiting ? '1' : ''; }, [visiting]);
  const homeRef = useRef<GameState | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const bgmRef = useRef<{
    type: BgmType;
    ctx: AudioContext;
    gain: GainNode;
    play?: () => void;
    stop: () => void;
  } | null>(null);
  const saveResetTimerRef = useRef<number | null>(null);

  const [gameState, setGameState] = useState<GameState>(loadInitialGameState);

  useEffect(() => {
    setGameState(prev => {
      if (prev.islandTheme === BALI_RETREAT_THEME) return prev;
      // Keep a recoverable copy before applying the requested furnished home.
      try { if (!localStorage.getItem('zoey-before-bali-v1')) localStorage.setItem('zoey-before-bali-v1', JSON.stringify(prev)); }
      catch (error) { console.error('Could not back up the previous island', error); return prev; }
      return decorateBaliRetreat(prev);
    });
  }, []);


  useEffect(() => {
    latestSaveRef.current = { state: gameState, visiting, dirty: true };
  }, [gameState, visiting]);

  // Autosave: at most every 2 seconds while something changed, and on page exit. (A debounce never fired
  // because pets keep updating the state more often than the debounce delay.)
  const latestSaveRef = useRef<{ state: GameState; visiting: string | null; dirty: boolean } | null>(null);
  useEffect(() => {
    const persist = () => {
      const latest = latestSaveRef.current;
      if (!latest?.dirty) return;
      try {
        if (!latest.visiting) saveGameStateForUser(DEFAULT_PROFILE_ID, latest.state);
        else localStorage.setItem(`zoey-visit:${latest.visiting}`, JSON.stringify(latest.state));
        latest.dirty = false;
      } catch (error) { console.error('Auto save failed', error); }
    };
    const timer = window.setInterval(persist, 2000);
    window.addEventListener('pagehide', persist);
    return () => { window.clearInterval(timer); window.removeEventListener('pagehide', persist); persist(); };
  }, []);

  const returnHome = () => {
    if (gameState.activeBikeId) { alert('먼저 자전거에서 내려주세요.'); return; }
    if (isBusy(gameState)) { alert('하고 있는 일을 마치거나 취소한 뒤 이동해 주세요.'); return; }
    if (!visiting || !homeRef.current) return;
    localStorage.setItem(`zoey-visit:${visiting}`, JSON.stringify(gameState));
    setGameState({ ...homeRef.current, activeBikeId: null, storyMemories: gameState.storyMemories, storyEvents: gameState.storyEvents, avatar: { ...gameState.avatar, position: [0, 0, 17], pose: 'IDLE' }, cameraMode: 'ISLAND' });
    setVisiting(null);
    resetOverlayState();
  };

  // --- Invite links (#island=… / #friend=…)
  const [inviteOpen, setInviteOpen] = useState(false);
  // 섬 웰니스 가게 (prototype, admin-only until SHOP_ENABLED). Anything can open it with openShop(productId).
  const [shop, setShop] = useState<{ open: boolean; focus?: string }>({ open: false });
  const shopVisible = useMemo(() => isShopVisible(), []);
  useEffect(() => {
    const onOpen = (e: Event) => { if (shopVisible) setShop({ open: true, focus: (e as CustomEvent).detail?.focus }); };
    window.addEventListener(OPEN_SHOP_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SHOP_EVENT, onOpen);
  }, [shopVisible]);
  const closeShop = useCallback(() => setShop({ open: false }), []);
  // Shop try-on: wear the toy version for a moment, then put her own look back.
  const [tryOn, setTryOn] = useState<{ prev: GameState['avatar']; itemId: string; name: string } | null>(null);
  const startTryOn = useCallback((item: import('./services/wishStore').StoreItem) => {
    const toy = toyFor(item.toyItemId); if (!toy || toy.kind === 'place') return;
    setGameState(prev => {
      setTryOn(t => t ?? { prev: prev.avatar, itemId: item.id, name: item.name });
      const a = prev.avatar;
      const next = toy.kind === 'accessory' ? { ...a, accessories: a.accessories.includes(toy.id) ? a.accessories : [...a.accessories, toy.id] } : toy.kind === 'outfit' ? { ...a, outfit: toy.id as typeof a.outfit } : { ...a, shoes: toy.id as typeof a.shoes };
      return { ...prev, avatar: next };
    });
    setShop({ open: false });
  }, []);
  const endTryOn = useCallback((back: boolean) => {
    setTryOn(t => { if (t) { setGameState(prev => ({ ...prev, avatar: { ...t.prev, position: prev.avatar.position, rotation: prev.avatar.rotation, pose: prev.avatar.pose } })); if (back) setShop({ open: true, focus: t.itemId }); } return null; });
  }, []);
  const [toast, setToast] = useState<string | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [taste, setTaste] = useState<{ open: boolean; tab: TasteTab }>({ open: false, tab: 'books' });
  const [boardOpen, setBoardOpen] = useState(false);
  // My books and albums join the reading / listening lists.
  useEffect(() => { syncMyMedia(gameState); }, [gameState.myBooks, gameState.myAlbums]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const open = (e: Event) => setTaste({ open: true, tab: ((e as CustomEvent).detail as TasteTab) ?? 'books' });
    window.addEventListener('zc-taste-open', open);
    return () => window.removeEventListener('zc-taste-open', open);
  }, []);
  useEffect(() => { if (!toast) return; const t = window.setTimeout(() => setToast(null), 4000); return () => window.clearTimeout(t); }, [toast]);

  const openShared = async (text: string) => {
    const found = extractCode(text);
    if (found?.kind === 'save') {
      const saved = await decodeSave(found.code);
      if (!saved) { setToast('섬 옮기기 링크를 읽지 못했어요. 링크 전체를 복사했는지 확인해 주세요.'); return; }
      if (!window.confirm('이 기기의 섬을 링크에 담긴 섬으로 바꿀까요? 지금 이 기기의 섬은 백업해 둘게요.')) return;
      try { localStorage.setItem('zoey-before-import-v1', JSON.stringify(visiting && homeRef.current ? homeRef.current : gameState)); } catch { /* best effort */ }
      const imported = normalizeLoadedGameState({ ...saved, photos: gameState.photos ?? [] });
      saveGameStateForUser(DEFAULT_PROFILE_ID, imported);
      homeRef.current = null;
      setVisiting(null);
      setGameState(imported);
      resetOverlayState();
      setInviteOpen(false);
      setToast('📦 섬을 옮겨 왔어요! 이어서 즐겨요.');
      return;
    }
    const card = found ? await decodeCard(found.code) : null;
    if (!card) { setToast('링크를 읽지 못했어요. 링크 전체를 복사했는지 확인해 주세요.'); return; }
    if (card.t === 'friend') {
      const guest = friendFromCard(card, gameState.avatar);
      const addGuest = (s: GameState): GameState => ({ ...s, partners: [...s.partners.filter(p => p.id !== guest.id), guest] });
      if (visiting && homeRef.current) {
        homeRef.current = addGuest(homeRef.current);
        saveGameStateForUser(DEFAULT_PROFILE_ID, homeRef.current);
        setToast(`🙋 ${card.n}님이 내 섬에 놀러 왔어요! 집에 돌아가면 만날 수 있어요.`);
      } else {
        setGameState(addGuest);
        setToast(`🙋 ${card.n}님이 섬에 놀러 왔어요! 눌러서 인사해 보세요.`);
      }
      setInviteOpen(false);
      return;
    }
    if (gameState.activeBikeId || isBusy(gameState)) { setToast('하고 있는 일을 마친 뒤 링크를 다시 열어 주세요.'); return; }
    const name = `${card.n}의 섬`;
    if (!visiting) {
      homeRef.current = gameState;
      saveGameStateForUser(DEFAULT_PROFILE_ID, gameState);
    } else localStorage.setItem(`zoey-visit:${visiting}`, JSON.stringify(gameState));
    const island = islandFromCard(card, createDefaultGameState(), gameState.avatar);
    island.storyMemories = gameState.storyMemories;
    island.storyEvents = { ...gameState.storyEvents, visited: true };
    setGameState(island);
    setVisiting(name);
    resetOverlayState();
    setInviteOpen(false);
    setToast(`🏝️ ${name}에 도착했어요! ${card.n}님이 광장에서 기다려요.`);
  };

  // Links opened from outside: handle once on load, then whenever the hash changes.
  useEffect(() => {
    const handle = () => {
      const hash = window.location.hash;
      if (!/^#(island|friend|save)=/.test(hash)) return;
      history.replaceState(null, '', window.location.pathname + window.location.search);
      openShared(hash);
    };
    const timer = window.setTimeout(handle, 300);
    window.addEventListener('hashchange', handle);
    return () => { window.clearTimeout(timer); window.removeEventListener('hashchange', handle); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const travelTo = (name: string) => {
    if (gameState.activeBikeId) { alert('먼저 자전거에서 내려주세요.'); return; }
    if (isBusy(gameState)) { alert('하고 있는 일을 마치거나 취소한 뒤 이동해 주세요.'); return; }
    if (!visiting) {
      homeRef.current = gameState;
      saveGameStateForUser(DEFAULT_PROFILE_ID, gameState);
    } else localStorage.setItem(`zoey-visit:${visiting}`, JSON.stringify(gameState));
    const legacy = LEGACY_ISLAND_NAMES[name];
    const saved = localStorage.getItem(`zoey-visit:${name}`) ?? (legacy ? localStorage.getItem(`zoey-visit:${legacy}`) : null);
    let island = decorateFriendIsland(createDefaultGameState(), name);
    if (saved) {
      try {
        const previous = normalizeLoadedGameState(JSON.parse(saved));
        // Keep a saved visit as it was, unless the island's starter layout has been updated since.
        if (isFriendIslandTheme(previous.islandTheme) && previous.islandLayout === FRIEND_ISLAND_VERSION) island = previous;
        else {
          // Refresh the old starter layout while preserving items the player added.
          // Starter pieces (prefix_N ids) come from the new layout; keep only what the player placed.
          island.placedItems.push(...previous.placedItems.filter(item => !item.id.startsWith('start_tree_') && item.id !== 'host-shelter' && !/^[a-z]+_\d+$/.test(item.id)));
        }
      } catch { /* Keep the new retreat layout if the older save cannot be read. */ }
    }
    island.storyMemories = gameState.storyMemories;
    island.storyEvents = { ...gameState.storyEvents, visited: true };
    island.avatar = { ...gameState.avatar, position: [0, 0, 17], pose: 'IDLE' };
    setGameState(island);
    setVisiting(name);
    resetOverlayState();
  };
  // Dev only: lets a test tab jump to any island (window.__zcTravel('이집트 홍해')).
  if (import.meta.env.DEV) (window as any).__zcTravel = travelTo;
  if (import.meta.env.DEV) (window as any).__zcDock = () => setDockOpen(true);
  if (import.meta.env.DEV) (window as any).__zcAvatar = (a: Partial<GameState['avatar']>) => setGameState(p => ({ ...p, avatar: { ...p.avatar, ...a } }));
  if (import.meta.env.DEV) (window as any).__zcGame = setGameState;

  useEffect(() => {
    return () => {
      if (saveResetTimerRef.current !== null) {
        window.clearTimeout(saveResetTimerRef.current);
      }
    };
  }, []);

  const showSaveSuccess = () => {
    setSaveStatus('saved');
    if (saveResetTimerRef.current !== null) {
      window.clearTimeout(saveResetTimerRef.current);
    }
    saveResetTimerRef.current = window.setTimeout(() => {
      setSaveStatus('idle');
      saveResetTimerRef.current = null;
    }, 1500);
  };

  const [dressOpen, setDressOpen] = useState(false);
  const [phoneSheet, setPhoneSheet] = useState<'phone' | 'jail' | null>(null);
  const [shellShopOpen, setShellShopOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  useEffect(() => { const o = () => setProfileOpen(true); window.addEventListener('zc-profile-open', o); return () => window.removeEventListener('zc-profile-open', o); }, []);
  // Running: a one-minute jog loop (services/running.ts); the pill shows time left and ends it early.
  const [runLeft, setRunLeft] = useState(0);
  const [runSheet, setRunSheet] = useState<{ open: boolean; latest: NonNullable<GameState['runLog']>[number] | null }>({ open: false, latest: null });
  const beginRun = () => {
    setRunSheet({ open: false, latest: null });
    if (runSession.active) return;
    Object.assign(runSession, { active: true, start: Date.now(), until: Date.now() + RUN_SECONDS * 1000, meters: 0, path: [], lastSample: 0 });
    setRunLeft(RUN_SECONDS);
  };
  const endRun = useCallback((finished: boolean) => {
    if (!runSession.active) return;
    runSession.active = false;
    setRunLeft(0);
    if (finished) {
      const run = { at: Date.now(), seconds: Math.round((Date.now() - runSession.start) / 1000), meters: Math.round(runSession.meters * 10) / 10, path: runSession.path.slice(), island: visiting ?? undefined };
      setGameState(prev => ({ ...prev, stats: addRest(prev, RUN_REWARD.rest, Date.now()), shells: getShells(prev) + RUN_REWARD.shells, runLog: [...(prev.runLog ?? []), run].slice(-60), questCounts: { ...(prev.questCounts ?? {}), 'act:run': (prev.questCounts?.['act:run'] ?? 0) + 1 } }));
      setRunSheet({ open: true, latest: run });
    }
  }, [visiting]);
  useEffect(() => {
    const start = () => setRunSheet({ open: true, latest: null });
    window.addEventListener('zc-run-start', start);
    const tick = window.setInterval(() => {
      if (!runSession.active) return;
      const left = Math.ceil((runSession.until - Date.now()) / 1000);
      if (left <= 0) endRun(true); else setRunLeft(left);
    }, 500);
    return () => { window.removeEventListener('zc-run-start', start); window.clearInterval(tick); };
  }, [endRun]);
  // Sunscreen: settle passed days (gentle tan when a day ends without it) and apply from the character menu.
  useEffect(() => {
    if (visiting) return;
    const roll = () => setGameState(prev => rollGooseMail(rollSunDays(prev)));
    roll();
    const t = window.setInterval(roll, 60_000);
    const apply = () => {
      setGameState(prev => applySunscreen(prev));
      setToast('🧴 썬크림을 꼼꼼히 발랐어요! 오늘은 햇볕에 타지 않아요.');
    };
    window.addEventListener('zc-sunscreen', apply);
    const letter = () => setLetterOpen(true);
    window.addEventListener('zc-letter-open', letter);
    return () => { window.clearInterval(t); window.removeEventListener('zc-sunscreen', apply); window.removeEventListener('zc-letter-open', letter); };
  }, [visiting]);
  useEffect(() => {
    const bag = () => setBagOpen(true), phone = () => setPhoneSheet('phone');
    window.addEventListener('zc-bag-open', bag); window.addEventListener('zc-phone-open', phone);
    return () => { window.removeEventListener('zc-bag-open', bag); window.removeEventListener('zc-phone-open', phone); };
  }, []);
  useEffect(() => { const on = () => setShellShopOpen(true); window.addEventListener('zc-shell-shop', on); return () => window.removeEventListener('zc-shell-shop', on); }, []);
  const resetOverlayState = () => {
    setActivityItemId(null);
    setSelectedItemId(null);
    setIsEditMode(false);
    setIsWeatherPanelOpen(false);
    setIsBgmMenuOpen(false);
    setDressOpen(false);
  };

  useEffect(() => {
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setActivityItemId(null); setDockOpen(false); setIsBgmMenuOpen(false); setIsWeatherPanelOpen(false); setSelectedItemId(null);
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, []);

  const saveGame = () => {
    try {
      if (visiting) {
        localStorage.setItem(`zoey-visit:${visiting}`, JSON.stringify(gameState));
      } else saveGameStateForUser(DEFAULT_PROFILE_ID, gameState);
      showSaveSuccess();
    } catch (error) {
      console.error('Save failed', error);
      alert('Could not save game (storage full?)');
    }
  };

  const createNoiseBuffer = (ctx: AudioContext, seconds = 2, level = 0.6) => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * level;
    }
    return buffer;
  };

  const createWaveBgm = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const buffer = createNoiseBuffer(ctx, 2, 0.6);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.12;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 280;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    lfo.start();
    source.start();

    return {
      type: 'WAVE' as const,
      ctx,
      gain,
      stop: () => {
        try { source.stop(); } catch {}
        try { lfo.stop(); } catch {}
        ctx.close();
      }
    };
  };

  const createPeacefulBgm = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.4;

    const freqs = [196, 246.94, 293.66]; // G major chord
    const oscillators = freqs.map((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.04;
      osc.connect(oscGain).connect(filter);
      osc.start();
      return { osc, oscGain };
    });

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();

    filter.connect(gain);
    gain.connect(ctx.destination);

    return {
      type: 'PEACEFUL' as const,
      ctx,
      gain,
      stop: () => {
        oscillators.forEach(({ osc }) => {
          try { osc.stop(); } catch {}
        });
        try { lfo.stop(); } catch {}
        ctx.close();
      }
    };
  };

  const createRainBgm = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const buffer = createNoiseBuffer(ctx, 3, 0.35);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 320;
    high.Q.value = 0.2;

    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 2800;
    low.Q.value = 0.3;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    source.connect(high);
    high.connect(low);
    low.connect(gain);
    gain.connect(ctx.destination);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.015;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
    source.start();

    return {
      type: 'RAIN' as const,
      ctx,
      gain,
      stop: () => {
        try { source.stop(); } catch {}
        try { lfo.stop(); } catch {}
        ctx.close();
      }
    };
  };

  const createJazzBgm = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.6;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc3.type = 'sine';

    const oscGain1 = ctx.createGain();
    const oscGain2 = ctx.createGain();
    const oscGain3 = ctx.createGain();
    oscGain1.gain.value = 0.035;
    oscGain2.gain.value = 0.03;
    oscGain3.gain.value = 0.02;

    osc1.connect(oscGain1).connect(filter);
    osc2.connect(oscGain2).connect(filter);
    osc3.connect(oscGain3).connect(filter);

    filter.connect(gain);
    gain.connect(ctx.destination);

    const chords: Array<[number, number, number]> = [
      [261.63, 329.63, 493.88], // Cmaj7 (C, E, B)
      [220.0, 277.18, 392.0],   // Am7  (A, C#, G)
      [293.66, 349.23, 440.0],  // Dm7  (D, F, A)
      [196.0, 246.94, 349.23],  // G7   (G, B, F)
    ];

    const setChord = (index: number) => {
      const [f1, f2, f3] = chords[index % chords.length];
      const now = ctx.currentTime;
      osc1.frequency.setTargetAtTime(f1, now, 0.15);
      osc2.frequency.setTargetAtTime(f2, now, 0.15);
      osc3.frequency.setTargetAtTime(f3, now, 0.15);
    };

    setChord(0);
    osc1.start();
    osc2.start();
    osc3.start();

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();

    let step = 1;
    const intervalId = window.setInterval(() => {
      setChord(step);
      step += 1;
    }, 4800);

    return {
      type: 'JAZZ' as const,
      ctx,
      gain,
      stop: () => {
        try { osc1.stop(); } catch {}
        try { osc2.stop(); } catch {}
        try { osc3.stop(); } catch {}
        try { lfo.stop(); } catch {}
        window.clearInterval(intervalId);
        ctx.close();
      }
    };
  };

  const createNewAgeBgm = () => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.4;

    const pad = ctx.createOscillator();
    const bell = ctx.createOscillator();
    pad.type = 'sine';
    bell.type = 'triangle';

    const padGain = ctx.createGain();
    const bellGain = ctx.createGain();
    padGain.gain.value = 0.05;
    bellGain.gain.value = 0.02;

    pad.connect(padGain).connect(filter);
    bell.connect(bellGain).connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    const tones = [220, 246.94, 293.66, 329.63, 392.0];
    let idx = 0;

    const setTone = () => {
      const now = ctx.currentTime;
      const base = tones[idx % tones.length];
      pad.frequency.setTargetAtTime(base, now, 0.3);
      bell.frequency.setTargetAtTime(base * 2, now, 0.3);
      idx += 1;
    };

    setTone();
    pad.start();
    bell.start();

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.04;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const intervalId = window.setInterval(setTone, 5200);

    return {
      type: 'NEWAGE' as const,
      ctx,
      gain,
      stop: () => {
        try { pad.stop(); } catch {}
        try { bell.stop(); } catch {}
        try { lfo.stop(); } catch {}
        window.clearInterval(intervalId);
        ctx.close();
      }
    };
  };

  const createFileBgm = (type: 'CUSTOM_1' | 'CUSTOM_2') => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const gain = ctx.createGain();
    gain.gain.value = 0;

    const audio = new Audio(resolveAssetUrl(CUSTOM_BGM_FILES[type]));
    audio.loop = true;
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';

    const source = ctx.createMediaElementSource(audio);
    source.connect(gain);
    gain.connect(ctx.destination);

    const play = () => {
      audio.play().catch(() => {});
    };
    play();

    return {
      type,
      ctx,
      gain,
      play,
      stop: () => {
        try { audio.pause(); } catch {}
        try { source.disconnect(); } catch {}
        ctx.close();
      }
    };
  };

  const ensureBgm = (type: BgmType) => {
    if (bgmRef.current?.type === type) return bgmRef.current;
    if (bgmRef.current) {
      bgmRef.current.stop();
      bgmRef.current = null;
    }
    const next = type === 'WAVE'
      ? createWaveBgm()
      : (type === 'PEACEFUL'
        ? createPeacefulBgm()
        : (type === 'RAIN'
          ? createRainBgm()
          : (type === 'JAZZ'
            ? createJazzBgm()
            : (type === 'NEWAGE'
              ? createNewAgeBgm()
              : createFileBgm(type)
            )
          )
        )
      );
    if (next) bgmRef.current = next;
    return bgmRef.current;
  };

  const setBgmEnabled = (enabled: boolean, type: BgmType) => {
    if (!enabled) {
      if (bgmRef.current) {
        const node = bgmRef.current;
        const now = node.ctx.currentTime;
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setTargetAtTime(0, now, 0.2);
        window.setTimeout(() => {
          if (bgmRef.current === node) {
            node.stop();
            bgmRef.current = null;
          }
        }, 700);
      }
      return;
    }

    const node = ensureBgm(type);
    if (!node) return;
    const now = node.ctx.currentTime;
    node.gain.gain.cancelScheduledValues(now);
    node.ctx.resume().catch(() => {});
    const target = type === 'WAVE'
      ? 0.16
      : (type === 'PEACEFUL'
        ? 0.12
        : (type === 'RAIN'
          ? 0.07
          : (type === 'JAZZ'
            ? 0.1
            : (type === 'NEWAGE' ? 0.11 : 0.14)
          )
        )
      );
    node.gain.gain.setTargetAtTime(target, now, 0.25);
  };

  useEffect(() => {
    return () => {
      if (bgmRef.current) {
        bgmRef.current.gain.gain.value = 0;
        bgmRef.current.stop();
        bgmRef.current = null;
      }
    };
  }, []);
  
  useEffect(() => {
    setBgmEnabled(isBgmOn, bgmType);
  }, [isBgmOn, bgmType]);

  useEffect(() => {
    if (!isBgmOn) return;
    const kickstart = () => {
      const node = ensureBgm(bgmType);
      if (!node) return;
      node.ctx.resume().catch(() => {});
      node.play?.();
    };
    window.addEventListener('pointerdown', kickstart, { once: true });
    window.addEventListener('keydown', kickstart, { once: true });
    return () => {
      window.removeEventListener('pointerdown', kickstart);
      window.removeEventListener('keydown', kickstart);
    };
  }, [isBgmOn, bgmType]);

  const handleRemoveItem = (id: string) => {
    // Check if it's an item, pet, or friend (handled in ControlPanel mostly, but good to have here)
    if (gameState.pets.find(p => p.id === id)) {
        setGameState(prev => ({
            ...prev,
            pets: prev.pets.filter(p => p.id !== id)
        }));
    } else if (gameState.partners.find(p => p.id === id)) {
        setGameState(prev => ({
            ...prev,
            partners: prev.partners.filter(p => p.id !== id)
        }));
    } else {
        setGameState(prev => ({
            ...prev,
            placedItems: prev.placedItems.filter(item => item.id !== id)
        }));
    }
    if (selectedItemId === id) setSelectedItemId(null);
  };

  const handleMoveItem = (id: string, newPosition: [number, number, number]) => {
    setGameState(prev => ({
      ...prev,
      placedItems: prev.placedItems.map(item => 
        item.id === id ? { ...item, position: newPosition } : item
      )
    }));
  };

  const handleMovePet = (id: string, newPosition: [number, number, number]) => {
    setGameState(prev => ({
      ...prev,
      pets: prev.pets.map(p => p.id === id ? { ...p, position: [newPosition[0], 0, newPosition[2]] } : p)
    }));
  };

  const handleMovePartner = (id: string, newPosition: [number, number, number]) => {
      setGameState(prev => ({
          ...prev,
          partners: prev.partners.map(p => p.id === id ? { ...p, position: newPosition } : p)
      }));
  };

  const handleRotateItem = (id: string, angleDelta: number) => {
    setGameState(prev => {
        // Check if partner/friend
        if (prev.partners.find(p => p.id === id)) {
            return { 
                ...prev, 
                partners: prev.partners.map(p => 
                    p.id === id ? { ...p, rotation: [0, (p.rotation ? p.rotation[1] : 0) + angleDelta, 0] } : p
                ) 
            };
        }
        
        // Check if pet
        if (prev.pets.find(p => p.id === id)) {
            return {
                ...prev,
                pets: prev.pets.map(p => p.id === id ? { ...p, rotation: [0, (p.rotation ? p.rotation[1] : 0) + angleDelta, 0] } : p)
            }
        }
        
        // Else item
        return {
            ...prev,
            placedItems: prev.placedItems.map(item => 
                item.id === id ? { ...item, rotation: [0, item.rotation[1] + angleDelta, 0] } : item
            )
        }
    });
  };

  const handleMoveTent = (id: string, newPosition: [number, number, number]) => {
    setGameState(prev => ({
      ...prev,
      tents: prev.tents.map(tent => tent.id === id ? { ...tent, position: newPosition } : tent)
    }));
  };

  const exitEditMode = () => {
    setSelectedItemId(null);
    setIsEditMode(false);
  };

  const handleEditButton = () => {
    if (isEditMode) {
      exitEditMode();
    } else {
      // Opening the decorate panel just wraps up whatever the character is doing (bike, activity,
      // table cooking) instead of refusing with a pop-up. A pot on the stove keeps cooking.
      setGameState(prev => {
        let next = prev;
        if (next.activityJob) next = cancelActivity(next);
        if (next.tableCook) next = { ...next, tableCook: null, avatar: { ...next.avatar, pose: 'IDLE' } };
        if (next.activeBikeId || next.avatar.pose === 'RIDE') next = { ...next, activeBikeId: null, avatar: { ...next.avatar, pose: 'IDLE' } };
        return next;
      });
      setIsWeatherPanelOpen(false);
      setIsEditMode(true);
    }
  };

  const handleWeatherButton = () => {
    setSelectedItemId(null);
    setIsEditMode(false);
    setIsWeatherPanelOpen(prev => !prev);
    setIsBgmMenuOpen(false);
  };
  
  const handleBgmToggle = () => {
    setIsBgmMenuOpen(prev => !prev);
  };
  
  const handleBgmSelect = (type: BgmType | 'OFF') => {
    if (type === 'OFF') {
      setIsBgmOn(false);
    } else {
      setBgmType(type);
      setIsBgmOn(true);
    }
    setIsBgmMenuOpen(false);
  };

  return (
    <div className="w-full h-full relative overflow-hidden">
      
      {/* 3D Game Layer */}
      <div className="absolute inset-0 z-0">
        <GameCanvas 
          gameState={gameState} 
          setGameState={setGameState} 
          onRemoveItem={handleRemoveItem}
          onMoveItem={handleMoveItem}
          onMovePet={handleMovePet}
          onMovePartner={handleMovePartner}
          onMoveTent={handleMoveTent}
          onRotateItem={handleRotateItem}
          selectedItemId={selectedItemId}
          setSelectedItemId={setSelectedItemId}
          isEditMode={isEditMode}
          onActivityInteract={(id: string) => { setSelectedItemId(null); const it = gameState.placedItems.find(i => i.id === id)?.itemId; if (it === 'smartphone' || it === 'phone_jail') { setPhoneSheet(it === 'smartphone' ? 'phone' : 'jail'); return; } if (it === 'books' || it === 'cover_bookshelf') { setTaste({ open: true, tab: 'books' }); return; } if (it === 'music_desk') { setTaste({ open: true, tab: 'albums' }); return; } if (it === 'memory_board') { setBoardOpen(true); return; } setActivityItemId(id); }}
          boatReady={boatReady}
          onTentMusic={() => { handleBgmSelect('PEACEFUL'); setIsBgmMenuOpen(true); }}
          onDockInteract={() => setDockOpen(true)}
        />
      </div>

      {saveStatus === 'saved' && <div role="status" aria-live="polite" className="toast-bottom toast-pill bg-emerald-800 text-white px-5 py-3 rounded-full shadow-lg text-sm font-bold">✓ 저장 완료! 편안한 순간을 담았어요.</div>}
      <IslandStories game={gameState} setGame={setGameState} visiting={visiting} openRequest={storyRequest} hideTrigger onHelp={() => { resetOverlayState(); setHelpRequest(n => n + 1); }} />
      <DuckStory game={gameState} setGame={setGameState} visiting={visiting} />
      <RetreatActivities game={gameState} setGame={setGameState} selectedId={activityItemId} onClose={() => setActivityItemId(null)} />
      <TableCookPanel game={gameState} setGame={setGameState} />
      <BagSheet game={gameState} open={bagOpen} onClose={() => setBagOpen(false)} />
      <MyTasteSheet game={gameState} setGame={setGameState} open={taste.open} tab={taste.tab} setTab={t => setTaste({ open: true, tab: t })} onClose={() => setTaste(s => ({ ...s, open: false }))} onToast={setToast} />
      <MemoryBoardSheet game={gameState} setGame={setGameState} open={boardOpen} onClose={() => setBoardOpen(false)} onToast={setToast} />
      {gameState.nowPlaying && !visiting && !taste.open && !boardOpen && !letterOpen && !bagOpen && !phoneSheet && !profileOpen && !runSheet.open && <div className="np-pill" role="status" aria-label={`지금 듣는 곡 ${gameState.nowPlaying.title}`}>
        <span className="np-art" style={gameState.nowPlaying.cover ? { backgroundImage: `url(${gameState.nowPlaying.cover})` } : undefined} aria-hidden="true" />
        <button type="button" className="np-text" onClick={() => setTaste({ open: true, tab: 'playlist' })}><b>{gameState.nowPlaying.title}</b>{gameState.nowPlaying.artist && <small>{gameState.nowPlaying.artist}</small>}</button>
        <span className="np-eq" aria-hidden="true"><i /><i /><i /></span>
        <button type="button" className="np-x" aria-label="음악 끄기" onClick={() => setGameState(prev => ({ ...prev, nowPlaying: null }))}><X size={13} /></button>
      </div>}
      <RunSheet game={gameState} open={runSheet.open} latest={runSheet.latest} onStart={beginRun} onClose={() => setRunSheet({ open: false, latest: null })} />
      <GooseLetterSheet game={gameState} setGame={setGameState} open={letterOpen} onClose={() => { setLetterOpen(false); setGameState(prev => prev.gooseMail?.unread ? { ...prev, gooseMail: { ...prev.gooseMail, unread: false } } : prev); }} onToast={setToast} />
      <ProfileSheet game={gameState} setGame={setGameState} open={profileOpen} onClose={() => setProfileOpen(false)} />
      <ShellShop game={gameState} setGame={setGameState} open={shellShopOpen} onClose={() => setShellShopOpen(false)} />
      <PhoneDetox game={gameState} setGame={setGameState} kind={phoneSheet} onClose={() => setPhoneSheet(null)} />
      <IslandJourney hideTriggers tutorialRequest={helpRequest} open={dockOpen} onClose={() => setDockOpen(false)} visiting={visiting} onTravel={travelTo} onHome={returnHome} onBoatChange={setBoatReady} onInvite={() => { setDockOpen(false); setInviteOpen(true); }} />
      <SoundScape game={gameState} visiting={visiting} />
      {tryOn && !shop.open && <div className="tryon-pill" role="status"><span>{tryOn.name} 입어보는 중</span><button type="button" onClick={() => endTryOn(false)}>원래대로</button><button type="button" className="main" onClick={() => endTryOn(true)}>숍으로</button></div>}
      {shop.open && <React.Suspense fallback={null}><WellnessShop open focus={shop.focus} onClose={closeShop} game={gameState} setGame={setGameState} onTryOn={startTryOn} visiting={visiting} onTravel={name => { closeShop(); travelTo(name); }} /></React.Suspense>}
      <FriendInvite open={inviteOpen} game={gameState} setGame={setGameState} onClose={() => setInviteOpen(false)} onOpenCode={openShared} visiting={visiting} />
      {runLeft > 0 && <div className="run-pill" role="status"><span>🏃 러닝 중</span><b>{Math.floor(runLeft / 60)}:{String(runLeft % 60).padStart(2, '0')}</b><button type="button" onClick={() => endRun(false)}>그만</button></div>}
      {toast && <div role="status" aria-live="polite" className="toast-bottom bg-teal-900 text-white px-4 py-3 rounded-2xl shadow-xl text-sm">{toast}</div>}
      <GameHUD game={gameState} editing={isEditMode} weatherOpen={isWeatherPanelOpen} musicOpen={isBgmMenuOpen} musicOn={isBgmOn} saved={saveStatus === 'saved'} visiting={visiting}
        onLife={resetOverlayState}
        onBuild={() => { setActivityItemId(null); setIsBgmMenuOpen(false); setDressOpen(false); if (!isEditMode) handleEditButton(); else setSelectedItemId(null); }}
        onDress={() => { const was = dressOpen; resetOverlayState(); setDressOpen(!was); }} dressOpen={dressOpen}
        onStory={() => { resetOverlayState(); setStoryRequest(n => n + 1); }}
        onTravel={() => { resetOverlayState(); setDockOpen(true); }}
        onHelp={() => { resetOverlayState(); setHelpRequest(n => n + 1); }}
        onWeather={() => { setActivityItemId(null); handleWeatherButton(); }}
        onMusic={() => { setIsWeatherPanelOpen(false); handleBgmToggle(); }}
        onSave={saveGame} onHome={returnHome}
        onDance={id => setGameState(prev => startActivity(prev, 'dance', id, HERE_STATION))}
        onUmbrella={() => setGameState(prev => ({ ...prev, umbrella: !prev.umbrella }))}
        onShop={shopVisible ? () => { resetOverlayState(); setShop({ open: true }); } : undefined}
        musicMenu={<div className="absolute right-0 top-full mt-3 w-48 rounded-2xl border border-white bg-white shadow-xl p-2" role="group" aria-label="배경음악 선택">
          <p className="text-xs font-bold text-[#191f28] px-3 py-2">섬의 소리</p>
          {([['CUSTOM_1','음악 1'],['CUSTOM_2','음악 2'],['WAVE','파도 소리'],['PEACEFUL','잔잔한 음악'],['RAIN','빗소리'],['OFF','음악 끄기']] as const).map(([id,label]) => <button key={id} onClick={() => handleBgmSelect(id)} className={`w-full px-3 py-3 rounded-xl flex justify-between text-xs ${id === 'OFF' ? (!isBgmOn ? 'bg-emerald-100' : '') : isBgmOn && bgmType === id ? 'bg-emerald-100 text-[#191f28] font-bold' : 'text-slate-600 hover:bg-slate-50'}`} aria-pressed={id === 'OFF' ? !isBgmOn : isBgmOn && bgmType === id}><span>{label}</span>{(id === 'OFF' ? !isBgmOn : isBgmOn && bgmType === id) && <Check size={14} />}</button>)}
        </div>}
      >
        {dressOpen && !isEditMode && <ControlPanel key="dress" gameState={gameState} setGameState={setGameState} selectedItemId={selectedItemId} setSelectedItemId={setSelectedItemId} onRemoveItem={handleRemoveItem} onRotateItem={handleRotateItem} isEditMode={false} setIsEditMode={setIsEditMode} panelMode="DRESS" onClose={() => setDressOpen(false)} />}
        {!dressOpen && (isEditMode || isWeatherPanelOpen) && <ControlPanel gameState={gameState} setGameState={setGameState} selectedItemId={selectedItemId} setSelectedItemId={setSelectedItemId} onRemoveItem={handleRemoveItem} onRotateItem={handleRotateItem} isEditMode={isEditMode} setIsEditMode={setIsEditMode} panelMode={isEditMode ? 'FULL' : 'WEATHER'} onClose={() => setIsWeatherPanelOpen(false)} />}
      </GameHUD>
    </div>
  );
}

export default App;
