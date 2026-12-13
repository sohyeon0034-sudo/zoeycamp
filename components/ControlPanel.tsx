import { TOPS, BOTTOMS, LEGACY_SETS, SWIM_OUTFITS, UNDERWEAR } from '../services/wardrobe';
import { isUnlocked } from '../services/entitlements';
import UnlockSheet from './UnlockSheet';
import { BANG_STYLES, BROW_SHAPES, EYE_SHAPES, FACE_SHAPES, IRIS_COLORS, LASH_SHAPES, MOUTH_SHAPES } from '../services/face';
import { decorateBaliRetreat } from '../services/baliRetreat';
import { COASTAL_LIGHT_IDS, COASTAL_ITEM_IDS } from './CoastalItems';
import React, { useState, useEffect, useRef } from 'react';
import { GameState, WeatherType, TimeOfDay, GameItem, ItemBlueprint, PetState, AvatarState, ItemCategory, FloorType, WaterTheme, TentState, TentSize } from '../types';
import { 
    AVAILABLE_ITEMS, 
    AVATAR_OUTFITS, AVATAR_SHOES, AVATAR_HAIRSTYLES, AVATAR_ACCESSORIES, AVATAR_BLUSH, 
    PARTNER_OUTFITS, PARTNER_SHOES, PARTNER_HAIRSTYLES, PARTNER_ACCESSORIES,
    PET_TYPES, TENT_PATTERNS, RUG_OPTIONS, FLOOR_OPTIONS
} from '../constants';
import * as THREE from 'three';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ItemIcon, requestThumbs } from './ItemThumbs';
import { rugTexture, RUG_SHAPE } from './TentLooks';
import { applySaunaIslandLayout } from '../services/saunaIslandLayout';
/** Asks the game canvas to bake pictures for the items shown in the catalog. */
const CatalogThumbs = ({ ids }: { ids: string[] }) => { const key = ids.join(','); useEffect(() => { requestThumbs(ids); }, [key]); return null; };

interface ControlPanelProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  selectedItemId: string | null;
  setSelectedItemId: (id: string | null) => void;
  onRemoveItem: (id: string) => void;
  onRotateItem: (id: string, angleDelta: number) => void;
  isEditMode: boolean;
  setIsEditMode: (value: boolean) => void;
  panelMode?: 'FULL' | 'WEATHER' | 'DRESS';
  /** Close the weather panel entirely. */
  onClose?: () => void;
}

const WATER_THEME_OPTIONS = [
  { id: WaterTheme.BLUE, name: 'Blue', color: '#3a9ed6', icon: '🌊' },
  { id: WaterTheme.EMERALD, name: 'Emerald', color: '#39c6b2', icon: '🟢' }
];
const SKIN_TONE_OPTIONS = [
  { id: 'TONE1', name: '1', color: '#ffdecb' },
  { id: 'TONE2', name: '2', color: '#f2c4a4' },
  { id: 'TONE3', name: '3', color: '#d79a7a' },
  { id: 'TONE4', name: '4', color: '#b87958' }
];
const TENT_SIZE_OPTIONS: { id: TentSize; name: string; short: string }[] = [
  { id: 'SMALL', name: '소형', short: 'S' },
  { id: 'MEDIUM', name: '중형', short: 'M' },
  { id: 'LARGE', name: '대형', short: 'L' }
];

const ControlPanel: React.FC<ControlPanelProps> = ({ 
  gameState, 
  setGameState, 
  selectedItemId, 
  setSelectedItemId,
  onRemoveItem,
  onRotateItem,
  isEditMode,
  setIsEditMode,
  panelMode = 'FULL',
  onClose
}) => {
  // Start decorating from scratch: remove every placed object (tents stay). The previous layout is kept for undo.
  /** Finer furniture groups for the decorate catalog, by item id. */
function furnitureKind(id: string): 'SPA' | 'TABLE' | 'SEAT' | 'MAT' | null {
  // Whole-word "spa" only: asparagus_skewer must not count as a sauna item.
  if ((/onsen|sauna|pool|bath|lagoon|jacuzzi|hot_tub|shower/.test(id) || /(^|_)spa($|_)/.test(id)) && id !== 'tide_pool') return 'SPA';
  if (/mat|rug|blanket/.test(id)) return 'MAT';
  if (/table|desk|counter|_bar|kitchen/.test(id)) return 'TABLE';
  if (/chair|sofa|bench|stool|hammock|sunbed|daybed|swing|bed|beanbag|throne/.test(id)) return 'SEAT';
  return null;
}

/** Things to do on the beach and in the sea. */
const BEACH_ACTIVITY_IDS = ['snorkel_spot', 'kayak_stand', 'surfboard_rack', 'swim_ring_stand', 'sea_slide', 'volleyball_court', 'kite_stand', 'tide_pool', 'plankton_cove', 'fishing_spot', 'boat_pier', 'treasure_sign', 'swim_buoys', 'outrigger_canoe', 'ocean_swing', 'sand_bath', 'bicycle', 'rocky_point', 'beach_shower', 'lifeguard_tower', 'surfboard', 'duck_float', 'sandcastle', 'sea_easel', 'beach_pool'];
/** Places that earn shells (work, selling, harvests). */
const EARN_IDS = ['nomad_desk', 'laptop', 'bungeoppang_cart', 'coconut_stall', 'vintage_stall', 'fishing_spot', 'volunteer_hut', 'craft_table', 'vegetable_patch', 'fruit_tree', 'grape_vine', 'rice_paddy', 'wine_barrel', 'treasure_sign', 'cocktail_bar', 'tide_pool'];

const CLEAR_BACKUP_KEY = 'zoey-before-clear-island';
  const [hasClearBackup, setHasClearBackup] = useState(() => { try { return !!localStorage.getItem(CLEAR_BACKUP_KEY); } catch { return false; } });
  // Asked inside the panel (two taps) instead of window.confirm, which some in-app browsers silently block.
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [confirmSauna, setConfirmSauna] = useState(false);
  const layoutSauna = () => {
    if (!confirmSauna) { setConfirmSauna(true); return; }
    setConfirmSauna(false);
    try { localStorage.setItem(CLEAR_BACKUP_KEY, JSON.stringify(gameState.placedItems)); setHasClearBackup(true); } catch { /* undo is best effort */ }
    setSelectedItemId(null);
    setGameState(prev => applySaunaIslandLayout({ ...prev, activityJob: null, cookingJob: null, tableCook: null }));
  };
  const clearIsland = () => {
    if (!confirmClear) { setConfirmClear(true); return; }
    setConfirmClear(false);
    try { localStorage.setItem(CLEAR_BACKUP_KEY, JSON.stringify(gameState.placedItems)); setHasClearBackup(true); } catch { /* undo is best effort */ }
    setSelectedItemId(null);
    setGameState(prev => ({ ...prev, activityJob: null, cookingJob: null, tableCook: null, placedItems: [] }));
  };
  const restoreIsland = () => {
    let saved: GameItem[] | null = null;
    try { saved = JSON.parse(localStorage.getItem(CLEAR_BACKUP_KEY) ?? 'null'); } catch { saved = null; }
    if (!Array.isArray(saved)) return;
    if (gameState.placedItems.length && !confirmRestore) { setConfirmRestore(true); return; }
    setConfirmRestore(false);
    setSelectedItemId(null);
    setGameState(prev => ({ ...prev, placedItems: saved! }));
    try { localStorage.removeItem(CLEAR_BACKUP_KEY); } catch { /* ignore */ }
    setHasClearBackup(false);
  };
  const [activeTab, setActiveTab] = useState<'ENV' | 'YOU' | 'FRIEND' | 'PETS' | 'DECOR' | 'TENT' | 'NATURE'>(panelMode === 'WEATHER' ? 'ENV' : panelMode === 'DRESS' ? 'YOU' : 'DECOR');
  // While dressing the character, ask the camera to close in on them (cleared when leaving the tab or panel).
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('zc-dress-focus', { detail: activeTab === 'YOU' }));
    return () => { window.dispatchEvent(new CustomEvent('zc-dress-focus', { detail: false })); };
  }, [activeTab]);
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [selectedTentId, setSelectedTentId] = useState<string | null>(null);
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogFilter, setCatalogFilter] = useState('ALL');
  const isWeatherOnly = panelMode === 'WEATHER';
  // The wardrobe (outfits for me and friends) is its own panel, apart from island decorating.
  const isDress = panelMode === 'DRESS';
  useEffect(() => { if (!isDress) return; window.dispatchEvent(new CustomEvent('zc-thumbs-wanted', { detail: true })); return () => { window.dispatchEvent(new CustomEvent('zc-thumbs-wanted', { detail: false })); }; }, [isDress]);

  // If an item/pet is selected, we want to show the Edit Interface, overriding normal tabs
  const selectedItem = gameState.placedItems.find(i => i.id === selectedItemId);
  const selectedPet = gameState.pets.find(p => p.id === selectedItemId);
  // Check if partner is selected (using 'friend_' prefix)
  const isPartnerSelected = selectedItemId?.startsWith('friend_');
  const selectedPartner = gameState.partners.find(p => p.id === selectedItemId);
  const selectedTentFromSelection = selectedItemId && gameState.tents.some(t => t.id === selectedItemId) ? selectedItemId : null;
  const activeTentId = selectedTentFromSelection ?? selectedTentId ?? gameState.tents[0]?.id;
  const activeTent = gameState.tents.find(t => t.id === activeTentId);

  const prevEditModeRef = useRef(isEditMode);

  useEffect(() => {
    if (isWeatherOnly || isDress) return;
    const prev = prevEditModeRef.current;
    if (isEditMode && !prev) {
      setIsMinimized(false);
    }
    if (!isEditMode && prev) {
      setIsMinimized(true);
      if (selectedItemId) setSelectedItemId(null);
    }
    prevEditModeRef.current = isEditMode;
  }, [isEditMode, selectedItemId, setSelectedItemId, isWeatherOnly]);

  useEffect(() => {
    if (isWeatherOnly) {
      if (activeTab !== 'ENV') setActiveTab('ENV');
      setIsMinimized(false);
      return;
    }
    if (isDress) {
      if (activeTab !== 'YOU' && activeTab !== 'FRIEND') setActiveTab('YOU');
      setIsMinimized(false);
      return;
    }
    if (activeTab === 'ENV' || activeTab === 'YOU' || activeTab === 'FRIEND') setActiveTab('DECOR');
  }, [isWeatherOnly, isDress, activeTab]);

  useEffect(() => {
    if (selectedTentFromSelection) {
      setSelectedTentId(selectedTentFromSelection);
    }
  }, [selectedTentFromSelection]);

  useEffect(() => {
    if (!selectedTentId && gameState.tents[0]) {
      setSelectedTentId(gameState.tents[0].id);
    }
  }, [gameState.tents, selectedTentId]);

  const handleTogglePanel = () => {
    const next = !isMinimized;
    setIsMinimized(next);
    if (!next && !isWeatherOnly && !isDress) {
      setIsEditMode(true);
    }
  };

  const [unlockId, setUnlockId] = useState<string | null>(null);
  const addItem = (item: ItemBlueprint) => {
    if (item.id === 'mailbox') {
      const existing = gameState.placedItems.find(existingItem => existingItem.itemId === 'mailbox');
      if (existing) {
        setSelectedItemId(existing.id);
        return;
      }
    }
    const x = (Math.random() - 0.5) * 6; // Spread slightly wider
    const z = (Math.random() - 0.5) * 6;
    
    // Snap to grid initially
    const snappedX = Math.round(x / 0.5) * 0.5;
    const snappedZ = Math.round((z + 2) / 0.5) * 0.5;

    const newItem: GameItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9), // Unique instance ID
      itemId: item.id, // Preserve the blueprint type ID
      position: [snappedX, 0, snappedZ],
      rotation: [0, 0, 0]
    };
    
    setGameState(prev => ({
      ...prev,
      placedItems: [...prev.placedItems, newItem]
    }));
    setSelectedItemId(newItem.id); 
  };

  const updateTent = (updates: Partial<TentState>) => {
    if (!activeTentId) return;
    setGameState(prev => ({
      ...prev,
      tents: prev.tents.map(tent => tent.id === activeTentId ? { ...tent, ...updates } : tent)
    }));
  };

  const addTent = () => {
    const newTent: TentState = {
      id: `tent_${Date.now()}`,
      type: 'TRIANGLE',
      size: 'MEDIUM',
      pattern: 'PEACH_SCALLOP',
      rug: 'CLOUD_SHAG',
      isLit: false,
      isDoorOpen: true,
      position: [(Math.random() - 0.5) * 6, 0, (Math.random() - 0.5) * 6]
    };
    setGameState(prev => ({
      ...prev,
      tents: [...prev.tents, newTent]
    }));
    setSelectedTentId(newTent.id);
    setSelectedItemId(newTent.id);
  };

  const removeTent = (id: string) => {
    const remaining = gameState.tents.filter(tent => tent.id !== id);
    if (remaining.length === 0) return;
    setGameState(prev => ({
      ...prev,
      tents: prev.tents.filter(tent => tent.id !== id)
    }));
    const nextId = remaining[0]?.id ?? null;
    setSelectedTentId(nextId);
    const nextSelectedItemId = selectedItemId === id ? nextId : selectedItemId;
    setSelectedItemId(nextSelectedItemId);
  };

  // Adoption: pick an animal, give it a name, then welcome it to the island.
  const [adopting, setAdopting] = useState<string | null>(null);
  const [petName, setPetName] = useState('');
  const addPet = (type: string, icon: string, name?: string) => {
      const newPet: PetState = {
          id: Math.random().toString(36).substr(2, 9),
          name: name?.trim() || type,
          type: type,
          icon: icon,
          mood: 'Happy',
          lastThought: '',
          position: [-2 + Math.random(), 0, 3 + Math.random()],
          rotation: [0, 0, 0]
      };
      setGameState(prev => ({
          ...prev,
          pets: [...prev.pets, newPet]
      }));
      setSelectedItemId(newPet.id);
  };

  const addFriend = (gender: 'MALE' | 'FEMALE') => {
      if (gameState.partners.length >= 3) return;

      const newFriend: AvatarState = {
          id: `friend_${Date.now()}`,
          gender: gender,
          skinTone: 'TONE1',
          outfit: gender === 'MALE' ? 'BLACK_SUIT' : 'SKY_BIKINI_SKIRT',
          shoes: gender === 'MALE' ? 'BLACK_SNEAKERS_M' : 'RED_CANVAS',
          hairstyle: gender === 'MALE' ? 'SHORT' : 'LONG',
          blush: 'NONE',
          accessories: [],
          position: [-2 + Math.random(), 0, 3 + Math.random()],
          rotation: [0, 0, 0],
          pose: 'IDLE'
      };

      setGameState(prev => ({
          ...prev,
          partners: [...prev.partners, newFriend]
      }));
      setSelectedFriendId(newFriend.id);
      setSelectedItemId(newFriend.id);
  };

  const removeFriend = (id: string) => {
      setGameState(prev => ({
          ...prev,
          partners: prev.partners.filter(p => p.id !== id)
      }));
      setSelectedFriendId(null);
      setSelectedItemId(null);
  };

  const toggleAccessory = (id: string, targetId?: string) => {
    setGameState(prev => {
      const isFriend = !!targetId;
      const target = isFriend ? prev.partners.find(p => p.id === targetId) : prev.avatar;
      
      if (!target) return prev;

      const current = target.accessories;
      const isEquipped = current.includes(id);
      const newAccessories = isEquipped ? current.filter(a => a !== id) : [...current, id];

      if (isFriend) {
          return {
              ...prev,
              partners: prev.partners.map(p => p.id === targetId ? { ...p, accessories: newAccessories } : p)
          };
      } else {
          return { ...prev, avatar: { ...prev.avatar, accessories: newAccessories } };
      }
    });
  };

  const togglePose = (targetId?: string) => {
      setGameState(prev => {
          const isFriend = !!targetId;
          const target = isFriend ? prev.partners.find(p => p.id === targetId) : prev.avatar;
          if (!target) return prev;

          const currentPose = target.pose;
          let nextPose: 'IDLE' | 'SIT' | 'LIE' = 'IDLE';
          let pos: [number, number, number] = target.position;

          if (currentPose === 'IDLE') {
              nextPose = 'SIT'; 
              // If main avatar, sit by tent logic. If friend, simple sit where they are (or shift slightly)
              if (!isFriend) {
                  pos = [3, 0, -3];
              }
          } else if (currentPose === 'SIT') {
              nextPose = 'LIE';
              if (!isFriend) {
                  pos = [3.5, 0, -3.5];
              }
          } else {
              nextPose = 'IDLE'; 
              if (!isFriend) {
                  pos = [2, 0, 4];
              }
          }

          if (isFriend) {
              return {
                  ...prev,
                  partners: prev.partners.map(p => p.id === targetId ? { ...p, pose: nextPose } : p)
              };
          } else {
              return {
                  ...prev,
                  cameraMode: 'ISLAND',
                  avatar: {
                      ...prev.avatar,
                      pose: nextPose,
                      position: pos
                  }
              }
          }
      });
  };

  // --- Render Edit Mode if Item Selected ---
  if (isEditMode && (selectedItem || selectedPet || isPartnerSelected)) {
    const isPet = !!selectedPet;
    const isFriend = isPartnerSelected;
    
    let name = "Unknown";
    let icon = "❓";

    if (selectedItem) {
        name = selectedItem.name;
        icon = selectedItem.icon;
    } else if (selectedPet) {
        name = selectedPet.name;
        icon = selectedPet.icon;
    } else if (isFriend && selectedPartner) {
        name = selectedPartner.gender === 'MALE' ? "Male Friend" : "Female Friend";
        icon = selectedPartner.gender === 'MALE' ? "👦" : "👧";
    }

    return (
      <div className="w-80 max-w-[20rem] min-w-[20rem] bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl flex flex-col overflow-hidden border-2 border-orange-100 animate-pop shrink-0">
          <div className="bg-orange-50 px-3 py-2 border-b border-orange-100 flex items-center justify-between">
            <div className="w-5" /> {/* Spacer for centering */}
            <h2 className="text-base font-black text-orange-600 tracking-wide text-center">
               {isPet ? '동물 이동' : (isFriend ? '친구 이동' : '사물 배치')}
            </h2>
            <button onClick={() => setSelectedItemId(null)} aria-label="배치 완료하고 목록으로" className="panel-done-button">
               <span>✓ 배치 완료</span>
            </button>
          </div>

          <div className="px-3 pt-3 pb-5 flex flex-col items-center justify-start gap-4">
              <div className="flex items-center gap-3 w-full">
                 <div className="text-3xl">{icon}</div>
                 <div className="text-left">
                   <div className="text-sm font-bold text-slate-700">{name}</div>
                   <div className="text-[11px] text-slate-400">
                     화면에서 끌어서 위치를 바꿔요
                   </div>
                 </div>
              </div>

              <div className="flex gap-3 w-full justify-center">
                  <button 
                      onClick={() => onRotateItem(selectedItemId!, -Math.PI / 4)}
                      className="p-2 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-blue-500 shadow-sm active:scale-95 transition-all"
                      title="Rotate Left"
                  >
                      <span className="text-lg">↺</span><span className="text-[10px] block">왼쪽 회전</span>
                  </button>
                  <button 
                      onClick={() => onRotateItem(selectedItemId!, Math.PI / 4)}
                      className="p-2 bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-blue-500 shadow-sm active:scale-95 transition-all"
                      title="Rotate Right"
                  >
                      <span className="text-lg">↻</span><span className="text-[10px] block">오른쪽 회전</span>
                  </button>
                  <div className="w-px bg-slate-200 mx-1"></div>

                  <button 
                    onClick={() => isFriend ? removeFriend(selectedItemId!) : onRemoveItem(selectedItemId!)}
                    className="flex-1 py-2 bg-red-50 border border-red-100 text-red-500 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 hover:scale-105 active:scale-95 transition-all shadow-sm"
                  >
                    <span className="text-base">🗑️</span> {isPet ? '돌려보내기' : (isFriend ? '돌려보내기' : '삭제')}
                  </button>
              </div>
          </div>
      </div>
    );
  }

  // Render Styling Controls Helper
  const renderStyleControls = (targetFriendId?: string) => {
      const isFriend = !!targetFriendId;
      const target = isFriend ? gameState.partners.find(p => p.id === targetFriendId) : gameState.avatar;
      
      if (!target) return null;

      const isMale = target.gender === 'MALE';

      // Select data source based on gender
      const outfits = isMale ? PARTNER_OUTFITS : AVATAR_OUTFITS;
      const shoes = isMale ? PARTNER_SHOES : AVATAR_SHOES;
      const hairstyles = isMale ? PARTNER_HAIRSTYLES : AVATAR_HAIRSTYLES;
      const accessories = isMale ? PARTNER_ACCESSORIES : AVATAR_ACCESSORIES;

      const updateTarget = (updates: any) => {
          setGameState(prev => {
              if (isFriend) {
                  return {
                      ...prev,
                      partners: prev.partners.map(p => p.id === targetFriendId ? { ...p, ...updates } : p)
                  };
              } else {
                  return { ...prev, avatar: { ...prev.avatar, ...updates } };
              }
          });
      };

      return (
        <div className="space-y-6 animate-pop">
            <div>
              <CatalogThumbs ids={[...outfits.map(o => `outfit:${o.id}`), ...shoes.map(x => `shoes:${x.id}`), ...hairstyles.map(h => `hair:${h.id}`), ...accessories.map(a => `acc:${a.id}`), ...TOPS.map(t => `top:${t.id}`), ...BOTTOMS.map(b => `bottom:${b.id}`)]} />
              {!isMale && (() => {
                const cur = target.outfit === 'MIX' ? [target.top, target.bottom] : LEGACY_SETS[target.outfit] ?? [undefined, undefined];
                const swim = SWIM_OUTFITS.includes(target.outfit);
                // Over a swimsuit, tops and bottoms layer on (tap again to take off); otherwise they form a MIX outfit.
                // Tapping what you already wear takes it off; with nothing left you are in the white underwear.
                const pick = (top?: string, bottom?: string) => {
                  if (swim) return updateTarget(top ? { top: target.top === top ? undefined : top } : { bottom: target.bottom === bottom ? undefined : bottom });
                  if (top && cur[0] === top) return updateTarget({ outfit: UNDERWEAR, top: undefined, bottom: cur[1] });
                  if (bottom && cur[1] === bottom) return updateTarget({ outfit: UNDERWEAR, top: cur[0], bottom: undefined });
                  return updateTarget({ outfit: 'MIX', top: top ?? cur[0] ?? TOPS[0].id, bottom: bottom ?? cur[1] ?? BOTTOMS[0].id });
                };
                const row = (label: string, list: { id: string; name: string; icon: string; color: string }[], on: (id: string) => boolean, choose: (id: string) => void) => <div className="mb-3">
                  <span className="text-[10px] font-bold text-slate-400 block mb-2">{label}</span>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">{list.map(o => <button key={o.id} onClick={() => choose(o.id)} className={`min-w-[70px] py-2 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${(target.outfit === 'MIX' || SWIM_OUTFITS.includes(target.outfit)) && on(o.id) ? 'border-pink-300 bg-pink-50' : 'border-slate-100 bg-white'}`}>
                    <span className="w-11 h-11 rounded-full flex items-center justify-center text-xl overflow-hidden" style={{ background: o.color }}><ItemIcon id={`${label === '상의' ? 'top' : 'bottom'}:${o.id}`} icon={o.icon} size={44} /></span>
                    <span className="text-[9px] font-bold text-slate-500 truncate w-full text-center px-1">{o.name}</span>
                  </button>)}</div>
                </div>;
                return <>{swim ? <p className="text-[11px] text-sky-700 mb-2">{target.outfit === UNDERWEAR ? '🤍 속옷 위에 입어요' : '👙 수영복 위에 겹쳐 입어요'} · 한 번 더 누르면 벗어요</p> : <p className="text-[11px] text-slate-500 mb-2">입고 있는 옷을 한 번 더 누르면 벗어요</p>}{row('상의', TOPS, id => target.top === id, id => pick(id, undefined))}{row('하의', BOTTOMS, id => target.bottom === id, id => pick(undefined, id))}</>;
              })()}
              <span className="text-[10px] font-bold text-slate-400 block mb-2">{isMale ? '옷' : '원피스 · 수영복'}</span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {outfits.filter(o => isMale || !LEGACY_SETS[o.id]).map(o => (
                  <button
                    key={o.id}
                    onClick={() => target.outfit === o.id && o.id !== UNDERWEAR ? updateTarget({ outfit: UNDERWEAR, top: undefined, bottom: undefined }) : updateTarget({ outfit: o.id, ...(SWIM_OUTFITS.includes(o.id) ? {} : { top: undefined, bottom: undefined }) })}
                    className={`min-w-[70px] py-2 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${
                        target.outfit === o.id ? 'border-pink-300 bg-pink-50' : 'border-slate-100 bg-white'
                    }`}
                  >
                     <ItemIcon id={`outfit:${o.id}`} icon={o.icon} size={52} />
                     <span className="text-[9px] font-bold text-slate-500 truncate w-full text-center px-1">{o.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 block mb-2">신발</span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {shoes.map(s => (
                  <button
                    key={s.id}
                    onClick={() => updateTarget({ shoes: s.id })}
                    className={`min-w-[70px] py-2 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${
                        target.shoes === s.id ? 'border-blue-300 bg-blue-50' : 'border-slate-100 bg-white'
                    }`}
                  >
                     <ItemIcon id={`shoes:${s.id}`} icon={s.icon} size={44} />
                     <span className="text-[9px] font-bold text-slate-500 truncate w-full text-center px-1">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 block mb-2">악세서리</span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {accessories.map(a => (
                  <button
                    key={a.id}
                    onClick={() => toggleAccessory(a.id, targetFriendId)}
                    className={`w-10 h-10 bg-white rounded-lg flex items-center justify-center text-lg shrink-0 border border-slate-100 transition-all ${target.accessories.includes(a.id) ? 'bg-purple-50 ring-2 ring-purple-300' : 'opacity-70'}`}
                    title={a.name}
                  >
                    <ItemIcon id={`acc:${a.id}`} icon={a.icon} size={36} />
                  </button>
                ))}
              </div>
            </div>

            {(() => {
              // 얼굴: eye shape, iris colour, brows, lashes, mouth and face shape.
              const face = target.face ?? {};
              const setFace = (patch: Record<string, string>) => updateTarget({ face: { ...face, ...patch } });
              const row = (label: string, key: 'eyes' | 'brows' | 'lashes' | 'mouth' | 'shape', list: { id: string; name: string; icon: string }[], def: string) => <div className="mb-2">
                <span className="text-[10px] font-bold text-slate-400 block mb-1.5">{label}</span>
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">{list.map(o => { const on = (face[key] ?? def) === o.id; return <button key={o.id} type="button" onClick={() => setFace({ [key]: o.id })} className={`shrink-0 rounded-xl border-2 px-2.5 py-1.5 text-[11px] font-bold ${on ? 'border-pink-300 bg-pink-50 text-pink-700' : 'border-slate-100 bg-white text-slate-500'}`}>{o.icon} {o.name}</button>; })}</div>
              </div>;
              return <div>
                {row('얼굴형', 'shape', FACE_SHAPES, 'round')}
                {row('눈 모양', 'eyes', EYE_SHAPES, 'round')}
                <div className="mb-2"><span className="text-[10px] font-bold text-slate-400 block mb-1.5">눈동자 색</span>
                  <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">{IRIS_COLORS.map(c => <button key={c.id} type="button" aria-label={c.name} title={c.name} onClick={() => setFace({ iris: c.id })} className={`shrink-0 w-8 h-8 rounded-full border-2 ${(face.iris ?? '#7b4a2a') === c.id ? 'border-pink-400 scale-110' : 'border-white'}`} style={{ background: c.id }} />)}</div></div>
                {row('눈썹', 'brows', BROW_SHAPES, 'basic')}
                {row('속눈썹', 'lashes', LASH_SHAPES, 'flick')}
                {row('입 모양', 'mouth', MOUTH_SHAPES, 'cat')}
              </div>;
            })()}

            {!isMale && (
             <div>
              <span className="text-[10px] font-bold text-slate-400 block mb-2">볼터치</span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {AVATAR_BLUSH.map(b => (
                  <button
                    key={b.id}
                    onClick={() => updateTarget({ blush: b.id })}
                    className={`px-3 py-2 bg-white rounded-lg flex flex-col items-center justify-center shrink-0 border border-slate-100 ${target.blush === b.id ? 'ring-2 ring-red-300 bg-red-50' : ''}`}
                  >
                    <span className="text-lg">{b.icon}</span>
                    <span className="text-[9px] text-slate-500 font-bold">{b.name}</span>
                  </button>
                ))}
              </div>
            </div>
            )}

            <div>
              <span className="text-[10px] font-bold text-slate-400 block mb-2">헤어</span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {hairstyles.map(h => (
                  <button
                    key={h.id}
                    onClick={() => updateTarget({ hairstyle: h.id })}
                    className={`px-3 py-2 bg-white rounded-lg flex flex-col items-center justify-center shrink-0 border border-slate-100 ${target.hairstyle === h.id ? 'ring-2 ring-orange-300 bg-orange-50' : ''}`}
                  >
                    <ItemIcon id={`hair:${h.id}`} icon={h.icon} size={40} />
                    <span className="text-[9px] text-slate-500 font-bold">{h.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-2">
              <span className="text-[10px] font-bold text-slate-400 block mb-2">앞머리</span>
              <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
                {BANG_STYLES.map(b => { const cur = target.face?.bangs ?? (target.hairstyle === 'PIXIE_BLACK' || target.hairstyle === 'SCURL_SOFT' ? 'none' : 'antenna'); return (
                  <button key={b.id} type="button" onClick={() => updateTarget({ face: { ...(target.face ?? {}), bangs: b.id } })}
                    className={`shrink-0 px-2.5 py-1.5 bg-white rounded-xl border-2 flex flex-col items-center ${cur === b.id ? 'border-orange-300 bg-orange-50' : 'border-slate-100'}`}>
                    <span className="text-base leading-none">{b.icon}</span>
                    <span className="text-[9px] text-slate-500 font-bold mt-0.5 whitespace-nowrap">{b.name}</span>
                  </button>); })}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 block mb-2">스킨톤</span>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {SKIN_TONE_OPTIONS.map(s => (
                  <button
                    key={s.id}
                    onClick={() => updateTarget({ skinTone: s.id })}
                    className={`px-3 py-2 bg-white rounded-lg flex items-center justify-center shrink-0 border border-slate-100 ${target.skinTone === s.id ? 'ring-2 ring-amber-300 bg-amber-50' : ''}`}
                    title={`Tone ${s.name}`}
                  >
                    <span className="w-5 h-5 rounded-full border border-white shadow-sm" style={{ backgroundColor: s.color }} />
                    <span className="text-[9px] text-slate-500 font-bold ml-2">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>
        </div>
      );
  }

  // Adjusted Height Logic for Mobile: use percentage height (e.g. 55vh) instead of fixed pixel on small screens
  // to ensure the bottom navigation bar is visible.
  return (
    <div className={`w-80 max-w-[20rem] min-w-[20rem] bg-white/80 backdrop-blur-md rounded-3xl shadow-xl flex flex-col overflow-hidden border border-white/50 transition-all duration-300 ease-in-out shrink-0 ${isMinimized ? 'h-16' : isDress ? 'h-[calc(44vh-30px)] md:h-[420px]' : 'h-[calc(55vh-30px)] md:h-[470px]'}`}>
      
      {/* Header */}
      <div 
        className="bg-slate-100/50 px-3 py-2 border-b border-white/50 flex justify-between items-center cursor-pointer hover:bg-slate-100/80 transition-colors"
        onClick={handleTogglePanel}
      >
        <div className="w-5" /> {/* Spacer for centering */}
        <h2 className="text-sm font-black text-slate-700 text-center tracking-wide">{isWeatherOnly ? '날씨와 분위기' : isDress ? '옷장' : '나의 섬 꾸미기'}</h2>
        {(isWeatherOnly || isDress) && onClose
          ? <button type="button" aria-label="닫기" className="w-7 h-7 rounded-full text-slate-500 hover:bg-white/70 font-black" onClick={e => { e.stopPropagation(); onClose(); }}>✕</button>
          : <button className="text-slate-400 hover:text-slate-600">
          {isMinimized ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>}
      </div>

      {/* Screen Content */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        
        {/* Environment Controls */}
        {isWeatherOnly && activeTab === 'ENV' && (
          <div className="space-y-6 animate-pop">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">섬의 분위기</h3>
            <button onClick={() => setGameState(prev => { localStorage.setItem('zoey-before-bali-v1', JSON.stringify(prev)); return decorateBaliRetreat(prev); })} className="w-full rounded-xl bg-teal-800 text-white py-3 px-4 text-xs font-bold">🌴 발리 스파 기본 섬으로 꾸미기</button>
            
            <div className="space-y-3">
              <div className="bg-blue-50/80 p-3 rounded-2xl">
                <span className="text-xs font-bold text-blue-400 block mb-2">날씨</span>
                <div className="grid grid-cols-4 gap-1">
                  {[WeatherType.SUNNY, WeatherType.CLOUDY, WeatherType.RAINY, WeatherType.SNOWY].map(w => (
                    <button
                      key={w}
                      onClick={() => setGameState(prev => ({ ...prev, weather: w }))}
                      className={`flex flex-col items-center justify-center py-2 rounded-lg transition-all ${
                        gameState.weather === w 
                        ? 'bg-white shadow-sm scale-105 ring-2 ring-blue-100' 
                        : 'text-slate-400 hover:bg-white/50'
                      }`}
                      title={w}
                    >
                      {w === WeatherType.SUNNY ? <span className="text-lg">☀️</span> : 
                       w === WeatherType.RAINY ? <span className="text-lg">🌧️</span> : 
                       w === WeatherType.SNOWY ? <span className="text-lg">❄️</span> : 
                       <span className="text-lg">☁️</span>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-indigo-50/80 p-3 rounded-2xl">
                <span className="text-xs font-bold text-indigo-400 block mb-2">Time</span>
                <div className="grid grid-cols-6 gap-1">
                  {[TimeOfDay.DAY, TimeOfDay.SUNSET, TimeOfDay.PINK, TimeOfDay.NIGHT, TimeOfDay.DAWN, TimeOfDay.SUNRISE].map(t => (
                    <button
                      key={t}
                      onClick={() => setGameState(prev => ({ ...prev, time: t }))}
                      className={`flex flex-col items-center justify-center py-2 rounded-lg transition-all ${
                        gameState.time === t
                        ? 'bg-white text-indigo-600 shadow-sm scale-105 ring-2 ring-indigo-100' 
                        : 'text-slate-400 hover:bg-white/50'
                      }`}
                      title={t}
                    >
                       {t === TimeOfDay.DAY ? <span className="text-lg">☀️</span> :
                        t === TimeOfDay.SUNSET ? <span className="text-lg">🌇</span> :
                        t === TimeOfDay.PINK ? <span className="text-lg">💗</span> :
                        t === TimeOfDay.DAWN ? <span className="text-lg">🌅</span> :
                        t === TimeOfDay.SUNRISE ? <span className="text-lg">🌄</span> :
                        <span className="text-lg">🌙</span>}
                       <span className="text-[9px] font-bold mt-1">
                         {t === TimeOfDay.DAY ? 'DAY' :
                          t === TimeOfDay.SUNSET ? 'SET' :
                          t === TimeOfDay.PINK ? 'PNK' :
                          t === TimeOfDay.DAWN ? 'DAW' :
                          t === TimeOfDay.SUNRISE ? 'RSE' : 'NGT'}
                       </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-50/80 p-3 rounded-2xl">
                <span className="text-xs font-bold text-emerald-500 block mb-2">지면</span>
                <div className="grid grid-cols-5 gap-1">
                  {FLOOR_OPTIONS.map(f => (
                    <button
                      key={f.id}
                      onClick={() => setGameState(prev => ({ ...prev, floor: f.id }))}
                      className={`flex flex-col items-center justify-center py-2 rounded-lg transition-all ${
                        gameState.floor === f.id
                        ? 'bg-white text-emerald-600 shadow-sm scale-105 ring-2 ring-emerald-100' 
                        : 'text-slate-400 hover:bg-white/50'
                      }`}
                      title={f.name}
                    >
                       <span className="text-lg">{f.icon}</span>
                       <span className="text-[9px] font-bold mt-1 truncate w-full text-center px-1">{f.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-cyan-50/80 p-3 rounded-2xl">
                <span className="text-xs font-bold text-cyan-500 block mb-2">바다</span>
                <div className="grid grid-cols-2 gap-2">
                  {WATER_THEME_OPTIONS.map(w => (
                    <button
                      key={w.id}
                      onClick={() => setGameState(prev => ({ ...prev, waterTheme: w.id }))}
                      className={`flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${
                        gameState.waterTheme === w.id
                        ? 'bg-white text-cyan-700 shadow-sm scale-105 ring-2 ring-cyan-100'
                        : 'text-slate-400 hover:bg-white/50'
                      }`}
                      title={w.name}
                    >
                      <span className="text-base">{w.icon}</span>
                      <span className="text-[10px] font-bold">{w.name}</span>
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: w.color }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tent Controls */}
        {activeTab === 'TENT' && (
           <div className="space-y-6 animate-pop">
             <div className="flex items-center justify-between">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">우리 섬의 텐트</h3>
               <button
                 onClick={addTent}
                 className="text-[10px] font-bold text-orange-500 bg-orange-50 border border-orange-100 px-3 py-1 rounded-full hover:bg-orange-100 transition-all"
               >
                 ➕ 추가
               </button>
             </div>

             {gameState.tents.length > 0 && (
               <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                 {gameState.tents.map((tent, index) => {
                   const isActive = tent.id === activeTentId;
                   const sizeLabel = tent.size === 'SMALL' ? 'S' : tent.size === 'MEDIUM' ? 'M' : 'L';
                   const tentIcon = tent.type === 'TRIANGLE' ? '⛺️' : tent.type === 'SQUARE' ? '🏠' : tent.type === 'OUTDOOR' ? '🧗' : tent.type === 'CAMPER' ? '🚐' : '🏕️';
                   return (
                     <button
                       key={tent.id}
                       onClick={() => {
                         setSelectedTentId(tent.id);
                         setSelectedItemId(tent.id);
                       }}
                       className={`min-w-[70px] h-[62px] rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${isActive ? 'border-orange-400 bg-orange-50 ring-2 ring-orange-200' : 'border-slate-100 bg-white hover:bg-slate-50'}`}
                     >
                       <span className="text-lg">{tentIcon}</span>
                       <span className="text-[9px] font-bold text-slate-500">#{index + 1} · {sizeLabel}</span>
                     </button>
                   );
                 })}
               </div>
             )}

             {!activeTent && (
               <div className="text-xs text-slate-400 text-center py-6">
                 Add a tent to customize its style.
               </div>
             )}

             {activeTent && (
               <>
             
             {/* Type Selection */}
             <div className="bg-slate-50 p-3 rounded-2xl">
                <span className="text-xs font-bold text-slate-400 block mb-2">텐트 형태</span>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide [&>button]:min-w-[86px] [&>button]:whitespace-nowrap">
                   <button 
                      onClick={() => updateTent({ type: 'TRIANGLE' })}
                      className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${activeTent.type === 'TRIANGLE' ? 'bg-orange-100 text-orange-600 border border-orange-200' : 'bg-white text-slate-400'}`}
                   >
                     <span className="text-lg">⛺️</span> 돔형
                   </button>
                   <button 
                      onClick={() => updateTent({ type: 'SQUARE' })}
                      className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${activeTent.type === 'SQUARE' ? 'bg-orange-100 text-orange-600 border border-orange-200' : 'bg-white text-slate-400'}`}
                   >
                     <span className="text-lg">🏠</span> 캐빈형
                   </button>
                   <button 
                      onClick={() => updateTent({ type: 'WINDOW' })}
                      className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${activeTent.type === 'WINDOW' ? 'bg-orange-100 text-orange-600 border border-orange-200' : 'bg-white text-slate-400'}`}
                   >
                     <span className="text-lg">🏕️</span> Window
                   </button>
                   <button 
                      onClick={() => updateTent({ type: 'OUTDOOR' })}
                      className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${activeTent.type === 'OUTDOOR' ? 'bg-orange-100 text-orange-600 border border-orange-200' : 'bg-white text-slate-400'}`}
                   >
                     <span className="text-lg">🧗</span> 아웃도어
                   </button>
                   <button 
                      onClick={() => updateTent({ type: 'CAMPER' })}
                      className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${activeTent.type === 'CAMPER' ? 'bg-orange-100 text-orange-600 border border-orange-200' : 'bg-white text-slate-400'}`}
                   >
                     <span className="text-lg">🚐</span> 캠핑카
                   </button>
                </div>
             </div>

             {/* Size Selection */}
             <div className="bg-amber-50/80 p-3 rounded-2xl">
                <span className="text-xs font-bold text-amber-500 block mb-2">크기</span>
                <div className="grid grid-cols-3 gap-2">
                  {TENT_SIZE_OPTIONS.map(size => (
                    <button
                      key={size.id}
                      onClick={() => updateTent({ size: size.id })}
                      className={`py-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${
                        activeTent.size === size.id
                        ? 'bg-amber-100 text-amber-700 border-amber-200'
                        : 'bg-white text-slate-400 border-transparent'
                      }`}
                    >
                      <span className="text-base font-black">{size.short}</span>
                      <span className="text-[9px] font-bold">{size.name}</span>
                    </button>
                  ))}
                </div>
             </div>

             <div className="bg-emerald-50 p-3 rounded-2xl">
               <span className="text-xs font-bold text-teal-800 block mb-2">텐트 출입문</span>
               <div className="grid grid-cols-2 gap-2">
                 <button onClick={() => updateTent({ isDoorOpen: true })} aria-pressed={activeTent.isDoorOpen} className={`py-3 rounded-xl text-xs font-bold ${activeTent.isDoorOpen ? 'bg-teal-800 text-white' : 'bg-white text-slate-500'}`}>문 활짝 열기</button>
                 <button onClick={() => updateTent({ isDoorOpen: false })} aria-pressed={!activeTent.isDoorOpen} className={`py-3 rounded-xl text-xs font-bold ${!activeTent.isDoorOpen ? 'bg-teal-800 text-white' : 'bg-white text-slate-500'}`}>문 닫기</button>
               </div>
             </div>
             {/* Patterns */}
             <div className="bg-orange-50/80 p-3 rounded-2xl">
                <CatalogThumbs ids={TENT_PATTERNS.map(p => `tent:${p.id}`)} />
                <span className="text-xs font-bold text-orange-400 block mb-2">무늬</span>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {TENT_PATTERNS.map(pat => (
                    <button
                      key={pat.id}
                      onClick={() => updateTent({ pattern: pat.id as any })}
                      className={`min-w-[95px] min-h-[72px] flex-col gap-1 p-2 rounded-xl border-2 flex items-center justify-center text-xl transition-all ${
                        activeTent.pattern === pat.id ? 'border-orange-400 bg-white scale-105' : 'border-transparent bg-white/50'
                      }`}
                      title={pat.name}
                    >
                      <ItemIcon id={`tent:${pat.id}`} icon={pat.icon} size={48} /><span className="text-[9px] font-bold text-slate-600">{pat.name}</span>
                    </button>
                  ))}
                </div>
             </div>

            {/* Rug Patterns */}
             <div className="bg-pink-50/80 p-3 rounded-2xl">
                <span className="text-xs font-bold text-pink-400 block mb-2">러그</span>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                  {RUG_OPTIONS.map(rug => (
                    <button
                      key={rug.id}
                      onClick={() => updateTent({ rug: rug.id as any })}
                      className={`min-w-[70px] py-2 rounded-xl border-2 flex flex-col items-center gap-1 transition-all ${
                        activeTent.rug === rug.id ? 'border-pink-400 bg-white' : 'border-white bg-white/50'
                      }`}
                    >
                      <img src={(rugTexture(rug.id).image as HTMLCanvasElement).toDataURL()} alt="" className={`w-11 h-11 object-cover ${RUG_SHAPE[rug.id] === 'round' ? 'rounded-full' : 'rounded-md'}`} />
                      <span className="text-[9px] font-bold text-pink-500 truncate w-full text-center px-1">{rug.name}</span>
                    </button>
                  ))}
                </div>
             </div>

             {/* Light Toggle */}
             <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between">
                <span className="text-sm font-bold text-slate-600">실내 조명</span>
                <button 
                  onClick={() => updateTent({ isLit: !activeTent.isLit })}
                  className={`px-4 py-2 rounded-full font-bold text-xs transition-colors ${
                    activeTent.isLit ? 'bg-yellow-400 text-white shadow-lg shadow-yellow-200' : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {activeTent.isLit ? 'ON' : 'OFF'}
                </button>
             </div>

             {gameState.tents.length > 1 && (
               <button
                 onClick={() => removeTent(activeTent.id)}
                 className="w-full py-2 text-xs font-bold text-red-500 border border-red-100 bg-red-50 rounded-xl hover:bg-red-100 transition-all"
               >
                 선택한 텐트 삭제
               </button>
             )}
             </>
             )}
           </div>
        )}

        {/* Nature Controls */}
        {activeTab === 'NATURE' && (
          <div className="space-y-3 animate-pop">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">나무와 텃밭</h3>
            <CatalogThumbs ids={AVAILABLE_ITEMS.filter(i => i.category === ItemCategory.PLANT).map(i => i.id)} />
            <div className="grid grid-cols-4 gap-1.5">
              {AVAILABLE_ITEMS.filter(i => i.category === ItemCategory.PLANT).map(item => (
                <button
                  key={item.id}
                  onClick={() => addItem(item)}
                  className="aspect-square bg-green-50 rounded-lg flex flex-col items-center justify-center gap-0.5 hover:bg-green-100 transition-all border border-green-100 hover:border-green-300 active:scale-95"
                >
                  <ItemIcon id={item.id} icon={item.icon} size={40} />
                  <span className="text-[8px] text-green-700 font-bold truncate w-full text-center px-1 leading-tight">{item.name}</span>
                </button>
              ))}
            </div>
            
            <p className="text-[10px] text-slate-400 text-center pt-2">Plant trees to customize your forest</p>
          </div>
        )}

        {/* Searchable build catalog */}
        {activeTab === 'DECOR' && (() => {
          const lights = [...COASTAL_LIGHT_IDS, 'fairy_jar','tea_lights','glow_mushrooms','solar_stake','paper_lantern_mini','shell_lamp', 'stone_lantern','festoon_lights','bamboo_torch','lantern','wood_lamp','candle','flashlight','campfire'];
          const healing = ['kayak_stand','boat_pier','treasure_sign','swim_buoys','tide_pool','plankton_cove','volleyball_court','kite_stand','sea_easel','ocean_swing','sand_bath','selfcare_bath','outdoor_cinema','craft_table','sea_slide','photo_zone_flower','zen_garden','stepping_stones','shishi_odoshi','herb_planter','volunteer_hut','onsen_hinoki','onsen_rock_pool','onsen_milky','onsen_yuzu','onsen_greentea','onsen_sakura','onsen_lavender','onsen_rose','onsen_foot','ukulele_stool','photo_zone','bungeoppang_cart','star_blanket','fishing_spot','singing_bowl','campfire','mailbox','blue_lagoon','palm_hammock','swim_ring_stand','cocktail_bar','fruit_tree','snorkel_spot','reading_nook','nomad_desk','yoga_mat','bicycle','nordic_sauna','sauna_barrel','sauna_smoke','sauna_sento','sauna_kiln','japanese_onsen','rain_shelter','bali_daybed','bali_parasol','flower_bowl','sunbed','bamboo_screen'];
          const items = AVAILABLE_ITEMS.filter(item => item.category !== ItemCategory.PLANT).filter(item => {
            if (catalogFilter === 'COAST' && !COASTAL_ITEM_IDS.includes(item.id)) return false;
            if (catalogFilter === 'LIGHT' && !lights.includes(item.id)) return false;
            if (catalogFilter === 'HEAL' && !healing.includes(item.id)) return false;
            if (catalogFilter === 'ACTIVITY' && !BEACH_ACTIVITY_IDS.includes(item.id)) return false;
            if (catalogFilter === 'EARN' && !EARN_IDS.includes(item.id)) return false;
            if (catalogFilter === 'COOK' && item.category !== ItemCategory.FOOD && item.id !== 'outdoor_kitchen') return false;
            const kind = furnitureKind(item.id);
            if (catalogFilter === 'SPA' && kind !== 'SPA') return false;
            if (catalogFilter === 'TABLE' && kind !== 'TABLE') return false;
            if (catalogFilter === 'SEAT' && kind !== 'SEAT') return false;
            if (catalogFilter === 'MAT' && kind !== 'MAT') return false;
            if (catalogFilter === 'FURNITURE' && (item.category !== ItemCategory.FURNITURE || kind)) return false;
            if (catalogFilter === 'XMAS' && !['photo_zone','xmas_tree','xmas_gifts','xmas_wreath','candy_cane_lights','xmas_reindeer','xmas_sleigh','gingerbread_house','snow_globe','snowman','snow_pile'].includes(item.id)) return false;
            const aliases = `${COASTAL_ITEM_IDS.includes(item.id) ? '시드니 해변 바닷가 서핑' : ''} ${lights.includes(item.id) ? '조명 불빛 전등' : ''} ${healing.includes(item.id) ? '힐링 휴식' : ''} ${item.id === 'snorkel_spot' ? '스노클링 바다 수영 물고기 해변' : ''} ${item.id === 'reading_nook' ? '독서 책 읽기 지식 소설' : ''} ${item.id === 'nomad_desk' ? '노마드 일 노트북 조개 돈' : ''} ${item.id === 'swim_ring_stand' ? '튜브 수영 바다 물놀이' : ''} ${item.id === 'outrigger_canoe' || item.id === 'palm_hammock' ? '보라보라 해변 바닷가 휴양' : ''} ${item.id === 'cocktail_bar' ? '칵테일 음료 과일' : ''} ${item.id === 'fruit_tree' ? '과일 수확 레몬 라임 오렌지 체리' : ''} ${item.category === ItemCategory.FOOD || item.id === 'outdoor_kitchen' ? '요리 음식 커피' : ''}`;
            return `${item.name} ${item.id} ${aliases}`.toLowerCase().includes(catalogQuery.trim().toLowerCase());
          });
          return <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {confirmClear
                ? <><span className="text-[11px] font-bold text-rose-700 self-center">물건 {gameState.placedItems.length}개를 모두 치울까요? (텐트는 남아요)</span>
                    <button type="button" onClick={clearIsland} className="rounded-lg bg-rose-500 px-2.5 py-1 text-[11px] font-bold text-white">치우기</button>
                    <button type="button" onClick={() => setConfirmClear(false)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600">취소</button></>
                : <button type="button" onClick={clearIsland} disabled={gameState.placedItems.length === 0} className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 disabled:opacity-40">🧹 처음부터 꾸미기</button>}
              {confirmSauna
                ? <><span className="text-[11px] font-bold text-teal-700 self-center">섬 전체를 사우나 섬으로 바꿀까요? (되돌리기 가능)</span>
                    <button type="button" onClick={layoutSauna} className="rounded-lg bg-teal-500 px-2.5 py-1 text-[11px] font-bold text-white">배치하기</button>
                    <button type="button" onClick={() => setConfirmSauna(false)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600">취소</button></>
                : <button type="button" onClick={layoutSauna} className="rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700">🧖 사우나 섬으로 꾸미기</button>}
              {hasClearBackup && <button type="button" onClick={restoreIsland} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600">{confirmRestore ? '지금 배치를 치우고 되돌리기' : '↩️ 되돌리기'}</button>}
            </div>
            <label htmlFor="catalog-search" className="sr-only">아이템 검색</label>
            <input id="catalog-search" className="catalog-search" placeholder="아이템 검색 · 조명, 사우나, 커피…" value={catalogQuery} onChange={e => setCatalogQuery(e.target.value)} />
            <div className="catalog-filters" role="group" aria-label="아이템 분류">{[['ALL','전체'],['SPA','사우나·수영장'],['ACTIVITY','해변 액티비티'],['COOK','요리'],['TABLE','테이블'],['HEAL','힐링'],['EARN','돈 벌기'],['SEAT','의자·베드'],['MAT','매트·러그'],['FURNITURE','가구 기타'],['LIGHT','조명'],['COAST','해변 소품'],['XMAS','크리스마스']].map(([id,label]) => <button key={id} onClick={() => setCatalogFilter(id)} className={catalogFilter === id ? 'active' : ''} aria-pressed={catalogFilter === id}>{label}</button>)}</div>
            <p className="text-[10px] text-slate-400 mb-3">{items.length}개 아이템 · 선택하면 섬에 추가돼요</p>
            <CatalogThumbs ids={items.map(item => item.id)} />
            <div className="grid grid-cols-3 gap-2">{items.map(item => { const locked = !isUnlocked(gameState, item.id); return <button key={item.id} onClick={() => locked ? setUnlockId(item.id) : addItem(item)} title={item.name} className="relative min-h-[88px] bg-white rounded-xl flex flex-col items-center justify-center gap-1 border border-slate-100 hover:border-emerald-400 hover:bg-emerald-50 transition-colors p-2">{locked && <span className="absolute top-1 right-1 text-sm" aria-label="잠김">🔒</span>}<ItemIcon id={item.id} icon={item.icon} size={52} /><span className="text-[10px] leading-4 text-slate-600 font-bold text-center">{item.name}</span></button>; })}</div>
            {unlockId && <UnlockSheet id={unlockId} game={gameState} setGame={setGameState} onClose={() => setUnlockId(null)} />}
            {items.length === 0 && <div className="text-center py-8 text-sm text-slate-500">찾는 아이템이 없어요.<button className="block mx-auto mt-3 text-teal-700 underline" onClick={() => { setCatalogQuery(''); setCatalogFilter('ALL'); }}>검색과 분류 초기화</button></div>}
          </div>;
        })()}

        {/* PETS Controls */}
        {activeTab === 'PETS' && (
          <div className="space-y-4 animate-pop">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">동물 입양하기</h3>
             {(() => {
                const pick = PET_TYPES.find(p => p.type === adopting);
                if (pick) return <div className="rounded-2xl bg-orange-50 border border-orange-100 p-4 space-y-3">
                    <div className="flex items-center gap-3"><span className="text-4xl">{pick.icon}</span><div><p className="text-sm font-black text-slate-700">{pick.label}</p><p className="desc-text text-slate-500">{pick.blurb}</p></div></div>
                    <label htmlFor="pet-name" className="block text-xs font-bold text-slate-600">이름을 지어주세요</label>
                    <input id="pet-name" autoFocus maxLength={10} value={petName} onChange={e => setPetName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && petName.trim()) { addPet(pick.type, pick.icon, petName); setAdopting(null); setPetName(''); } }} placeholder={pick.names[0]} className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm" />
                    <div className="flex flex-wrap gap-1.5">{pick.names.map(n => <button key={n} onClick={() => setPetName(n)} className="rounded-full bg-white border border-orange-200 px-2.5 py-1 text-[11px] text-orange-700">{n}</button>)}</div>
                    <div className="flex gap-2">
                        <button onClick={() => { setAdopting(null); setPetName(''); }} className="flex-1 rounded-xl bg-white border border-slate-200 py-2 text-xs font-bold text-slate-500">다시 고르기</button>
                        <button disabled={!petName.trim()} onClick={() => { addPet(pick.type, pick.icon, petName); setAdopting(null); setPetName(''); }} className="flex-[2] rounded-xl bg-orange-500 py-2 text-xs font-black text-white disabled:opacity-40">🏡 입양하기</button>
                    </div>
                </div>;
                return <div className="grid grid-cols-3 gap-2">
                    {PET_TYPES.map(p => (
                        <button key={p.type} onClick={() => { setAdopting(p.type); setPetName(''); }}
                            className="rounded-xl border-2 border-slate-100 bg-white flex flex-col items-center justify-center gap-1 py-2 transition-all hover:bg-orange-50 active:scale-95">
                            <span className="text-3xl">{p.icon}</span>
                            <span className="text-[10px] font-bold text-slate-600">{p.label}</span>
                        </button>
                    ))}
                </div>;
             })()}
             {gameState.pets.length > 0 && <div>
                <p className="text-[11px] font-bold text-slate-500 mb-1.5">우리 섬 가족 · {gameState.pets.length}</p>
                <div className="flex flex-wrap gap-1.5">{gameState.pets.map(p => <button key={p.id} onClick={() => setSelectedItemId(p.id)} className="rounded-full bg-white border border-slate-200 px-2.5 py-1 text-[11px] text-slate-600">{p.icon} {p.name}</button>)}</div>
             </div>}
            <p className="text-[10px] text-slate-400 text-center pt-2">입양한 친구는 끌어서 옮기거나 돌릴 수 있어요</p>
          </div>
        )}

        {/* Avatar Controls */}
        {activeTab === 'YOU' && (
          <>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">나의 스타일</h3>
            {renderStyleControls()}
          </>
        )}

        {/* Friend Controls */}
        {activeTab === 'FRIEND' && (
            <div className="space-y-6 animate-pop">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">My Friends ({gameState.partners.length}/3)</h3>
                </div>
                
                {/* Friend List */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {gameState.partners.map((partner, index) => (
                        <button
                            key={partner.id}
                            onClick={() => setSelectedFriendId(selectedFriendId === partner.id ? null : partner.id)}
                            className={`min-w-[60px] h-[60px] rounded-full border-2 flex items-center justify-center text-xl transition-all relative ${selectedFriendId === partner.id ? 'border-pink-400 bg-pink-50 ring-2 ring-pink-200' : 'border-slate-100 bg-white hover:bg-slate-50'}`}
                        >
                            {partner.gender === 'MALE' ? '👦' : '👧'}
                            <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow-sm border border-slate-100">
                                <span className="text-[10px] font-bold text-slate-500">{index + 1}</span>
                            </div>
                        </button>
                    ))}
                    
                    {/* Add Friend Button */}
                    {gameState.partners.length < 3 && (
                        <div className="flex gap-1">
                            <button
                                onClick={() => addFriend('MALE')}
                                className="min-w-[60px] h-[60px] rounded-full border-2 border-dashed border-blue-200 bg-blue-50 flex items-center justify-center text-blue-400 hover:bg-blue-100 transition-all flex-col"
                                title="Add Male Friend"
                            >
                                <span className="text-base">➕</span>
                                <span className="text-[8px] font-bold">MALE</span>
                            </button>
                            <button
                                onClick={() => addFriend('FEMALE')}
                                className="min-w-[60px] h-[60px] rounded-full border-2 border-dashed border-pink-200 bg-pink-50 flex items-center justify-center text-pink-400 hover:bg-pink-100 transition-all flex-col"
                                title="Add Female Friend"
                            >
                                <span className="text-base">➕</span>
                                <span className="text-[8px] font-bold">FEMALE</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Friend Customization Panel */}
                {selectedFriendId ? (
                    <div className="mt-4 border-t border-slate-100 pt-4">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-sm font-bold text-slate-600">Editing Friend</span>
                            <button 
                                onClick={() => removeFriend(selectedFriendId)}
                                className="text-xs text-red-400 hover:text-red-600 font-bold border border-red-100 bg-red-50 px-3 py-1 rounded-full"
                            >
                                Remove
                            </button>
                        </div>
                        {renderStyleControls(selectedFriendId)}
                    </div>
                ) : (
                    gameState.partners.length > 0 && (
                        <div className="text-center py-8 text-slate-400 text-xs">
                            Select a friend above to customize their look
                        </div>
                    )
                )}

                {gameState.partners.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-xs italic">
                        No friends invited yet. Add one!
                    </div>
                )}
            </div>
        )}
      </div>

      {/* Navigation Dock */}
      {!isWeatherOnly && (
        <div className="bg-white p-2 border-t border-slate-100 flex justify-around items-center h-16 min-h-[4rem] max-w-full overflow-x-auto scrollbar-hide">
          {isDress ? <>
          <NavButton label="나" icon={<span className="text-lg">🧑</span>} active={activeTab === 'YOU'} onClick={() => setActiveTab('YOU')} color="text-purple-500" />
          <NavButton label="친구" icon={<span className="text-lg">👥</span>} active={activeTab === 'FRIEND'} onClick={() => setActiveTab('FRIEND')} color="text-pink-500" />
          </> : <>
          <NavButton label="동물" icon={<span className="text-lg">🐾</span>} active={activeTab === 'PETS'} onClick={() => setActiveTab('PETS')} color="text-yellow-500" />
          <NavButton label="도구" icon={<span className="text-lg">🧰</span>} active={activeTab === 'DECOR'} onClick={() => setActiveTab('DECOR')} color="text-green-500" />
          <NavButton label="텐트" icon={<span className="text-lg">⛺️</span>} active={activeTab === 'TENT'} onClick={() => setActiveTab('TENT')} color="text-orange-500" />
          <NavButton label="식물" icon={<span className="text-lg">🌿</span>} active={activeTab === 'NATURE'} onClick={() => setActiveTab('NATURE')} color="text-emerald-600" />
          </>}
        </div>
      )}
    </div>
  );
};

const NavButton = ({ icon, label, active, onClick, color }: any) => (
  <button 
    onClick={onClick}
    aria-label={label}
    aria-pressed={active}
    className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl transition-colors shrink-0 ${active ? 'text-teal-800 bg-emerald-100 font-bold' : 'text-slate-500'}`}
  >
    {icon}
    <span className="text-[10px]">{label}</span>
  </button>
);

export default ControlPanel;
