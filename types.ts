export enum WeatherType {
  SUNNY = 'SUNNY',
  RAINY = 'RAINY',
  CLOUDY = 'CLOUDY',
  SNOWY = 'SNOWY'
}

export enum TimeOfDay {
  DAY = 'DAY',
  NIGHT = 'NIGHT',
  SUNSET = 'SUNSET',
  DAWN = 'DAWN',
  SUNRISE = 'SUNRISE',
  PINK = 'PINK'
}

export enum FloorType {
  GRASS = 'GRASS',
  SNOW = 'SNOW',
  SAND = 'SAND',
  DIRT = 'DIRT',
  /** Bright white coral sand, the same as the Gili travel island. */
  CORAL_SAND = 'CORAL_SAND'
}

export enum WaterTheme {
  BLUE = 'BLUE',
  EMERALD = 'EMERALD'
}

export enum ItemCategory {
  FURNITURE = 'FURNITURE',
  DECORATION = 'DECORATION',
  PLANT = 'PLANT',
  FOOD = 'FOOD',
  VEHICLE = 'VEHICLE'
}

export type PoseType = 'IDLE' | 'SIT' | 'LIE' | 'COOK' | 'RIDE' | 'YOGA' | 'SNORKEL' | 'READ' | 'WORK' | 'MIX' | 'FLOAT' | 'EAT' | 'LOYLY' | 'NAP' | 'ROAST' | 'FISH' | 'SURF' | 'WEAVE' | 'WRITE' | 'MEDITATE' | 'SOCIAL' | 'GRILL' | 'PHOTO' | 'UKE' | 'FOOTBATH' | 'ACT' | 'SLIDE' | 'CRAFT' | 'MOVIE' | 'DANCE' | 'ROLL' | 'BURY' | 'TUB' | 'PADDLE' | 'BOAT' | 'SWIM' | 'VOLLEY' | 'PAINT';

export interface ItemBlueprint {
  id: string;
  name: string;
  icon: string;
  category: ItemCategory;
}

export interface GameItem extends ItemBlueprint {
  itemId: string; // Stores the blueprint ID (e.g., 'camping_chair') distinct from the instance ID
  position: [number, number, number]; // x, y, z in 3D space
  rotation: [number, number, number];
  itemState?: any; // For interactive items like car trunk
}

export type TentSize = 'SMALL' | 'MEDIUM' | 'LARGE';

export interface TentState {
  id: string;
  type: 'TRIANGLE' | 'SQUARE' | 'WINDOW' | 'OUTDOOR' | 'CAMPER';
  /** A small TV set up inside the tent. */
  tv?: boolean;
  size: TentSize;
  /** One of TENT_PATTERNS (older saves may still hold retired ids; they still draw). */
  pattern: string;
  /** One of RUG_OPTIONS; retired ids fall back to the first rug. */
  rug: string;
  isLit: boolean;
  isDoorOpen: boolean;
  position: [number, number, number];
}

export interface AvatarState {
  id: string; // Add ID to identify main vs partner
  /** Face customisation (eyes, iris, brows, lashes, mouth, face shape). */
  face?: import('./services/face').FaceSettings;
  /** Display name (friends who arrived by invite link). */
  name?: string;
  gender: 'MALE' | 'FEMALE'; // Added gender
  skinTone: 'TONE1' | 'TONE2' | 'TONE3' | 'TONE4';
  // Female & Male Options Combined for Type Safety
  outfit: 'WHITE_UNDERWEAR' | 'LIME_FLORAL_TUBE' | 'BLUE_FLORAL_CROP_SET' | 'BROWN_TANK_LILAC_WRAP' | 'WHITE_SPA_ROBE' | 'WHITE_TOWEL_WRAP' | 'GREEN_ONEPIECE' | 'BURGUNDY_SWEAT_JEAN_SKIRT' | 'JEANS_BLOUSE' | 'YELLOW_SHORTS' | 'BLACK_CHIC' | 'BLACK_SUIT' | 'WHITE_SHIRT_JEANS' | 'NAVY_HOODIE' | 'GREY_HOODIE' | 'YELLOW_RAINCOAT' | 'PINK_BIKINI' | 'SKY_BIKINI_SKIRT' | 'PURPLE_BIKINI_GRADIENT_SKIRT' | 'BLACK_ONEPIECE' | 'BLACK_BOXERS' | 'BLACK_RASHGUARD' | 'GPP_HOODIE' | 'NEON_ONEPIECE' | 'WHITE_LONG_DRESS' | 'OFFSHOULDER_SKIRT' | 'GREEN_TANK_FLORAL' | 'LAVENDER_CARDIGAN' | 'MIX' | 'GRASS_ONEPIECE' | 'RED_ONEPIECE' | 'BROWN_BIKINI';
  /** Mix-and-match top and bottom (outfit 'MIX'). */
  top?: string;
  bottom?: string;
  shoes: 'RED_CANVAS' | 'BLACK_BOOTS' | 'COGNAC_KNEE_BOOTS' | 'CREAM_FLUFFY_BOOTS' | 'GREEN_SNEAKERS' | 'BLACK_SANDALS' | 'GREY_FLIPFLOPS' | 'PURPLE_FLIPFLOPS' | 'BLUE_SNEAKERS_SOCKS' | 'GREY_SNEAKERS' | 'BLACK_SNEAKERS_M' | 'BAREFOOT' | 'RUN_TRAIL' | 'RUN_BOOST' | 'RUN_KNIT' | 'RUN_CLOUD' | 'RUN_GEL';
  hairstyle: 'LONG' | 'SHORT' | 'PONYTAIL' | 'PONYTAIL_PINK' | 'BUN_GREEN' | 'HIPPIE' | 'PIXIE_BLACK' | 'SCURL_MEDIUM' | 'SCURL_SOFT';
  blush: 'NONE' | 'SOFT_PINK' | 'HOT_PINK' | 'ORANGE' | 'PEACH' | 'CORAL' | 'ROSE' | 'LILAC' | 'SUNBURN';
  accessories: string[]; 
  /** Golden tan from days without sunscreen (0 = none). Colour only. */
  tan?: number;
  position: [number, number, number];
  rotation: [number, number, number]; // Added rotation for movable friends
  pose: PoseType; 
}

export interface PetState {
  id: string; // Needs ID for multiple pets
  name: string;
  type: string; 
  mood: string;
  lastThought: string;
  icon: string;
  position: [number, number, number];
  rotation: [number, number, number]; // Added rotation
  /** Last meal time (hungry again after a while) and affection from care. */
  fedAt?: number;
  love?: number;
}

export interface CookingJob {
  recipeId: string;
  stationId: string;
  startedAt: number;
  finishAt: number;
}

/** A Sims-style timed activity: the avatar performs a motion until finishAt, then a reward is granted. */
export interface ActivityJob {
  activityId: string;
  courseId: string;
  stationId: string;
  startedAt: number;
  finishAt: number;
}

/** Sims-like needs/skills. Rest drains over time (see currentRest); knowledge only grows. */
export interface PlayerStats {
  rest: number;
  restAt: number;
  knowledge: number;
}

export interface IslandMemory {
  chapter: number;
  title: string;
  note: string;
  weather: WeatherType;
  time: TimeOfDay;
  createdAt: number;
}

export interface GameState {
  /** 위시 스토어 baskets (docs/WISH_STORE.md). */
  wish?: import('./services/wishStore').WishState;
  /** Digital detox: the smartphone is locked in the phone jail until this time. */
  phoneDetox?: { start: number; until: number };
  /** Finished jogs: when, how long and far, and the course as [x, z] points (rounded) for the finisher card. */
  runLog?: Array<{ at: number; seconds: number; meters: number; path: Array<[number, number]>; island?: string }>;
  /** Rewarded-ad shell bonuses claimed today. */
  adRewards?: { day: string; count: number };
  /** A triggerfish nipped a toe: swollen and bandaged until this time. */
  injury?: { kind: 'toe'; until: number };
  storyMemories?: IslandMemory[];
  storyEvents?: Record<string, boolean>;
  pantry?: Record<string, number>;
  meals?: Record<string, number>;
  cookingJob?: CookingJob | null;
  /** Table cooking session (hot pot / grill / lid at a picnic table). */
  tableCook?: import('./services/tableCook').TableCookSession | null;
  activityJob?: ActivityJob | null;
  seaFinds?: Record<string, number>;
  bookProgress?: Record<string, number>;
  stats?: PlayerStats;
  /** Shell pieces: the island currency earned by nomad work. */
  shells?: number;
  /** 💎 Premium currency (bought later) and content the player has opened; see services/entitlements.ts. */
  pearls?: number;
  /** What the duck MC calls the island's owner (the player). */
  ownerName?: string;
  /** Island card picture: 'flower:<colour>' or a small uploaded photo (data URL). */
  profileIcon?: string;
  /** Sunscreen days: lastDay is the last day settled, protectedDay the day sunscreen went on. */
  sunCare?: { lastDay: string; protectedDay?: string };
  /** Goose letters: today's quest and the stamps collected (services/gooseMail). */
  gooseMail?: import('./services/gooseMail').GooseMail;
  /** Completion counters the letters read: act:<id>, act:<id>:<course>, tag:<tag>. */
  questCounts?: Record<string, number>;
  /** My taste: books, records/CDs and a phone playlist with my own covers (services/myMedia). */
  myBooks?: import('./services/myMedia').MyBook[];
  myAlbums?: import('./services/myMedia').MyAlbum[];
  myPlaylist?: import('./services/myMedia').MySong[];
  nowPlaying?: import('./services/myMedia').NowPlaying | null;
  /** Memory board: my photos and notes. */
  memories?: import('./services/myMedia').Memory[];
  /** Starter-layout version of a travel island (see FRIEND_ISLAND_VERSION). */
  islandLayout?: string;
  unlocks?: string[];
  /** Chosen nomad-work role (see NOMAD_JOBS). */
  nomadJob?: string;
  /** Skill experience by activity (e.g. surf). */
  skills?: Record<string, number>;
  /** Text being written at the mailbox, and letters already sent off in bottles. */
  letterDraft?: string;
  letters?: Array<{ text: string; at: number }>;
  /** Friendship points per partner id. */
  friendship?: Record<string, number>;
  /** Name shown on invite links. */
  profileName?: string;
  /** Hand-held snacks ready to eat (marshmallow, bungeoppang…). */
  snacks?: Record<string, number>;
  /** Fish kept in the bucket after fishing (by FISH id). */
  fishBox?: Record<string, number>;
  /** Handmade goods waiting to be sold (craft table). */
  crafts?: Record<string, number>;
  /** Holding an umbrella while walking around. */
  umbrella?: boolean;
  /** Photos taken at the photo zone (small JPEG data URLs, newest first). */
  photos?: Array<{ src: string; at: number; pose: string }>;
  /** Finished cocktails waiting to be enjoyed, by cocktail id. */
  drinks?: Record<string, number>;
  /** Beach shell slot -> time it was picked up (respawns later). */
  beachShellsTakenAt?: Record<string, number>;
  weather: WeatherType;
  time: TimeOfDay;
  floor: FloorType; // Added Floor Type
  waterTheme: WaterTheme;
  islandTheme: string; 
  cameraMode: 'ISLAND' | 'TENT_INTERIOR';
  activeBikeId?: string | null;
  restingTentId?: string | null;
  tents: TentState[];
  placedItems: GameItem[];
  avatar: AvatarState;
  partners: AvatarState[]; // Changed from single partner to array
  pets: PetState[]; // Changed from single pet to array
}
