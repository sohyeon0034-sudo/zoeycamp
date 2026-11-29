import { decorateBaliRetreat, BALI_RETREAT_THEME } from './services/baliRetreat';
import React, { useState, useEffect, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import ControlPanel from './components/ControlPanel';
import IslandJourney from './components/IslandJourney';
import RetreatActivities from './components/RetreatActivities';
import IslandStories from './components/IslandStories';
import GameHUD from './components/GameHUD';
import './ui.css';
import { decorateFriendIsland, FRIEND_ISLAND_VERSION } from './services/friendIslands';
import { GameState, WeatherType, TimeOfDay, FloorType, WaterTheme, ItemCategory } from './types';
import { Save, Check, Sun, Volume2, VolumeX } from 'lucide-react';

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
  return outfit;
};
const normalizeHairstyle = (hairstyle: any) => {
  if (ALLOWED_HAIRSTYLES.includes(hairstyle)) return hairstyle;
  return 'SHORT';
};

const createDefaultGameState = (): GameState => decorateBaliRetreat({
  weather: WeatherType.RAINY,
  time: TimeOfDay.SUNSET,
  floor: FloorType.GRASS,
  waterTheme: WaterTheme.BLUE,
  islandTheme: 'forest',
  cameraMode: 'ISLAND',
  tents: [
    {
      id: 'tent_1',
      type: 'TRIANGLE',
      size: 'MEDIUM',
      pattern: 'HEARTS',
      rug: 'ETHNIC',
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
    outfit: 'BLACK_ONEPIECE',
    shoes: 'BAREFOOT',
    hairstyle: 'PONYTAIL',
    blush: 'NONE',
    accessories: ['EARRINGS_HOOP', 'FLOWER_PIN'],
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
        rug: tent?.rug ?? 'ETHNIC',
        isLit: tent?.isLit ?? false,
        isDoorOpen: tent?.isDoorOpen ?? true,
        position: normalizeVector3(tent?.position, [4, 0, -4]),
      }))
    : fallback.tents;

  next.cameraMode = 'ISLAND';
  next.activeBikeId = null;
  next.waterTheme = next.waterTheme ?? WaterTheme.BLUE;
  next.floor = next.floor ?? FloorType.GRASS;

  const rawAvatar = next.avatar ?? {};
  next.avatar = {
    ...fallback.avatar,
    ...rawAvatar,
    skinTone: rawAvatar.skinTone ?? 'TONE1',
    outfit: normalizeOutfit(rawAvatar.outfit ?? fallback.avatar.outfit),
    hairstyle: normalizeHairstyle(rawAvatar.hairstyle),
    position: [0, 0, 0],
    rotation: normalizeVector3(rawAvatar.rotation, fallback.avatar.rotation),
    pose: next.cookingJob ? 'COOK' : 'IDLE',
    ...(next.cookingJob ? { position: normalizeVector3(rawAvatar.position, [0, 0, 0]) } : {}),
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

const loadGameStateForUser = (username: string): GameState => {
  if (!canUseStorage()) return createDefaultGameState();
  const saved = localStorage.getItem(getUserSaveKey(username));
  if (!saved) return createDefaultGameState();

  try {
    return normalizeLoadedGameState(JSON.parse(saved));
  } catch (error) {
    console.error('Failed to load user save', error);
    return createDefaultGameState();
  }
};

const saveGameStateForUser = (username: string, gameState: GameState) => {
  if (!canUseStorage()) return;
  localStorage.setItem(getUserSaveKey(username), JSON.stringify(gameState));
};

const loadInitialGameState = (): GameState => {
  if (!canUseStorage()) return createDefaultGameState();
  if (localStorage.getItem(getUserSaveKey(DEFAULT_PROFILE_ID))) {
    return loadGameStateForUser(DEFAULT_PROFILE_ID);
  }

  const legacy = localStorage.getItem(LEGACY_SAVE_STORAGE_KEY);
  if (!legacy) return createDefaultGameState();

  try {
    const migratedState = normalizeLoadedGameState(JSON.parse(legacy));
    saveGameStateForUser(DEFAULT_PROFILE_ID, migratedState);
    return migratedState;
  } catch (error) {
    console.error('Failed to migrate legacy save', error);
    return createDefaultGameState();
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
    const persist = () => {
      try {
        if (!visiting) saveGameStateForUser(DEFAULT_PROFILE_ID, gameState);
        else localStorage.setItem(`zoey-visit:${visiting}`, JSON.stringify(gameState));
      } catch (error) { console.error('Auto save failed', error); }
    };
    const timer = window.setTimeout(persist, 1500);
    window.addEventListener('pagehide', persist);
    return () => { window.clearTimeout(timer); window.removeEventListener('pagehide', persist); };
  }, [gameState, visiting]);

  const returnHome = () => {
    if (gameState.activeBikeId) { alert('먼저 자전거에서 내려주세요.'); return; }
    if (gameState.cookingJob) { alert('요리를 마치거나 취소한 뒤 이동해 주세요.'); return; }
    if (!visiting || !homeRef.current) return;
    localStorage.setItem(`zoey-visit:${visiting}`, JSON.stringify(gameState));
    setGameState({ ...homeRef.current, activeBikeId: null, storyMemories: gameState.storyMemories, storyEvents: gameState.storyEvents, avatar: { ...gameState.avatar, position: [0, 0, 17], pose: 'IDLE' }, cameraMode: 'ISLAND' });
    setVisiting(null);
    resetOverlayState();
  };

  const travelTo = (name: string) => {
    if (gameState.activeBikeId) { alert('먼저 자전거에서 내려주세요.'); return; }
    if (gameState.cookingJob) { alert('요리를 마치거나 취소한 뒤 이동해 주세요.'); return; }
    if (!visiting) {
      homeRef.current = gameState;
      saveGameStateForUser(DEFAULT_PROFILE_ID, gameState);
    } else localStorage.setItem(`zoey-visit:${visiting}`, JSON.stringify(gameState));
    const saved = localStorage.getItem(`zoey-visit:${name}`);
    let island = decorateFriendIsland(createDefaultGameState(), name);
    if (saved) {
      try {
        const previous = normalizeLoadedGameState(JSON.parse(saved));
        if (previous.islandTheme === FRIEND_ISLAND_VERSION) island = previous;
        else {
          // Refresh the old starter layout while preserving items the player added.
          island.placedItems.push(...previous.placedItems.filter(item => !item.id.startsWith('start_tree_') && item.id !== 'host-shelter'));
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

  const resetOverlayState = () => {
    setActivityItemId(null);
    setSelectedItemId(null);
    setIsEditMode(false);
    setIsWeatherPanelOpen(false);
    setIsBgmMenuOpen(false);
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
    if (gameState.activeBikeId) { alert('먼저 자전거에서 내려주세요.'); return; }
    if (gameState.cookingJob) { alert('요리를 마치거나 취소한 뒤 편집해 주세요.'); return; }
    if (isEditMode) {
      exitEditMode();
    } else {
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
          onActivityInteract={(id: string) => { setSelectedItemId(null); setActivityItemId(id); }}
          boatReady={boatReady}
          onTentMusic={() => { handleBgmSelect('PEACEFUL'); setIsBgmMenuOpen(true); }}
          onDockInteract={() => setDockOpen(true)}
        />
      </div>

      {saveStatus === 'saved' && <div role="status" aria-live="polite" className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-800 text-white px-5 py-3 rounded-full shadow-lg text-sm font-bold">✓ 저장 완료! 편안한 순간을 담았어요.</div>}
      <IslandStories game={gameState} setGame={setGameState} visiting={visiting} openRequest={storyRequest} hideTrigger />
      <RetreatActivities game={gameState} setGame={setGameState} selectedId={activityItemId} onClose={() => setActivityItemId(null)} />
      <IslandJourney hideTriggers tutorialRequest={helpRequest} open={dockOpen} onClose={() => setDockOpen(false)} visiting={visiting} onTravel={travelTo} onHome={returnHome} onBoatChange={setBoatReady} />
      <GameHUD game={gameState} editing={isEditMode} weatherOpen={isWeatherPanelOpen} musicOpen={isBgmMenuOpen} musicOn={isBgmOn} saved={saveStatus === 'saved'} visiting={visiting}
        onLife={resetOverlayState}
        onBuild={() => { setActivityItemId(null); setIsBgmMenuOpen(false); if (!isEditMode) handleEditButton(); else setSelectedItemId(null); }}
        onStory={() => { resetOverlayState(); setStoryRequest(n => n + 1); }}
        onTravel={() => { resetOverlayState(); setDockOpen(true); }}
        onHelp={() => { resetOverlayState(); setHelpRequest(n => n + 1); }}
        onWeather={() => { setActivityItemId(null); handleWeatherButton(); }}
        onMusic={() => { setIsWeatherPanelOpen(false); handleBgmToggle(); }}
        onSave={saveGame} onHome={returnHome}
        musicMenu={<div className="absolute right-0 top-full mt-3 w-48 rounded-2xl border border-white bg-[#fffdf6] shadow-xl p-2" role="group" aria-label="배경음악 선택">
          <p className="text-xs font-bold text-teal-900 px-3 py-2">섬의 소리</p>
          {([['CUSTOM_1','음악 1'],['CUSTOM_2','음악 2'],['WAVE','파도 소리'],['PEACEFUL','잔잔한 음악'],['RAIN','빗소리'],['OFF','음악 끄기']] as const).map(([id,label]) => <button key={id} onClick={() => handleBgmSelect(id)} className={`w-full px-3 py-3 rounded-xl flex justify-between text-xs ${id === 'OFF' ? (!isBgmOn ? 'bg-emerald-100' : '') : isBgmOn && bgmType === id ? 'bg-emerald-100 text-teal-900 font-bold' : 'text-slate-600 hover:bg-slate-50'}`} aria-pressed={id === 'OFF' ? !isBgmOn : isBgmOn && bgmType === id}><span>{label}</span>{(id === 'OFF' ? !isBgmOn : isBgmOn && bgmType === id) && <Check size={14} />}</button>)}
        </div>}
      >
        {(isEditMode || isWeatherPanelOpen) && <ControlPanel gameState={gameState} setGameState={setGameState} selectedItemId={selectedItemId} setSelectedItemId={setSelectedItemId} onRemoveItem={handleRemoveItem} onRotateItem={handleRotateItem} isEditMode={isEditMode} setIsEditMode={setIsEditMode} panelMode={isEditMode ? 'FULL' : 'WEATHER'} />}
      </GameHUD>
    </div>
  );
}

export default App;
