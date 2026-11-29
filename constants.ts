import { ItemCategory, ItemBlueprint, FloorType } from './types';

export const ISLAND_THEMES = [
  { id: 'forest', name: 'Pine Forest', url: 'https://picsum.photos/id/10/800/600' },
  { id: 'beach', name: 'Sunny Beach', url: 'https://picsum.photos/id/1047/800/600' },
  { id: 'meadow', name: 'Flower Meadow', url: 'https://picsum.photos/id/28/800/600' },
  { id: 'mountain', name: 'High Peaks', url: 'https://picsum.photos/id/29/800/600' },
];

export const FLOOR_OPTIONS = [
    { id: FloorType.GRASS, name: 'Fresh Grass', color: '#57b864', icon: '🌿' },
    { id: FloorType.SNOW, name: 'Snowy Ground', color: '#f1f2f6', icon: '❄️' },
    { id: FloorType.SAND, name: 'Sandy Beach', color: '#f7d794', icon: '🏖️' },
    { id: FloorType.DIRT, name: 'Dirt Path', color: '#cd6133', icon: '🟤' },
];

export const AVAILABLE_ITEMS: ItemBlueprint[] = [
  // Plants (Nature)
  { id: 'tree_pine', name: '소나무', icon: '🌲', category: ItemCategory.PLANT },
  { id: 'tree_round', name: '둥근 나무', icon: '🌳', category: ItemCategory.PLANT },
  { id: 'tree_zelkova', name: '느티나무', icon: '🥦', category: ItemCategory.PLANT },
  { id: 'tree_birch', name: '자작나무', icon: '🎋', category: ItemCategory.PLANT },
  { id: 'tree_palm', name: '야자수', icon: '🌴', category: ItemCategory.PLANT },
  { id: 'tree_lemon', name: '레몬 나무', icon: '🍋', category: ItemCategory.PLANT },
  { id: 'tree_baobab', name: '바오밥 나무', icon: '🌳', category: ItemCategory.PLANT },
  { id: 'mini_tree', name: '작은 트리', icon: '🎄', category: ItemCategory.PLANT },

  // Furniture
  { id: 'bicycle', name: '민트 바구니 자전거', icon: '🚲', category: ItemCategory.VEHICLE },
  { id: 'yoga_mat', name: '힐링 요가 매트', icon: '🧘', category: ItemCategory.FURNITURE },
  { id: 'coast_arc_lamp', name: '해변 산책로 곡선 가로등', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'coast_globe_lamp', name: '민트색 쌍구 가로등', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'nautical_lamp', name: '유리 항구 가로등', icon: '🏮', category: ItemCategory.DECORATION },
  { id: 'coast_bollard', name: '산책로 낮은 조명', icon: '🔆', category: ItemCategory.DECORATION },
  { id: 'beach_shower', name: '해변 야외 샤워기', icon: '🚿', category: ItemCategory.DECORATION },
  { id: 'lifeguard_tower', name: '해변 구조대 타워', icon: '🛟', category: ItemCategory.DECORATION },
  { id: 'surfboard_rack', name: '파스텔 서핑보드 거치대', icon: '🏄', category: ItemCategory.DECORATION },
  { id: 'striped_parasol', name: '민트 스트라이프 파라솔', icon: '⛱️', category: ItemCategory.FURNITURE },
  { id: 'coastal_bench', name: '해변 산책로 벤치', icon: '🪑', category: ItemCategory.FURNITURE },
  { id: 'nordic_sauna', name: '북유럽 우드 사우나', icon: '🧖', category: ItemCategory.FURNITURE },
  { id: 'japanese_onsen', name: '일본식 노천 온천', icon: '♨️', category: ItemCategory.FURNITURE },
  { id: 'vegetable_patch', name: '나의 작은 텃밭', icon: '🌱', category: ItemCategory.PLANT },
  { id: 'outdoor_kitchen', name: '작은 야외 주방', icon: '🍳', category: ItemCategory.FURNITURE },
  { id: 'bali_parasol', name: '발리 태슬 파라솔', icon: '⛱️', category: ItemCategory.FURNITURE },
  { id: 'bali_daybed', name: '리조트 데이베드', icon: '🛋️', category: ItemCategory.FURNITURE },
  { id: 'bamboo_screen', name: '대나무 파티션', icon: '🎋', category: ItemCategory.FURNITURE },
  { id: 'flower_bowl', name: '프랑지파니 꽃 수반', icon: '🌺', category: ItemCategory.DECORATION },
  { id: 'stone_lantern', name: '발리 석등', icon: '🏮', category: ItemCategory.DECORATION },
  { id: 'festoon_lights', name: '감성 전구 가랜드', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'bamboo_torch', name: '대나무 횃불 조명', icon: '🔥', category: ItemCategory.DECORATION },
  { id: 'rain_shelter', name: '비를 피하는 오두막', icon: '🛖', category: ItemCategory.FURNITURE },
  { id: 'ev_car', name: '캠핑카', icon: '🚙', category: ItemCategory.VEHICLE },
  { id: 'sunbed', name: '선베드', icon: '🏖️', category: ItemCategory.FURNITURE },
  { id: 'picnic_mat', name: '피크닉 매트', icon: '🏁', category: ItemCategory.FURNITURE },
  { id: 'orange_mat', name: '동그란 매트', icon: '🟠', category: ItemCategory.FURNITURE },
  { id: 'camping_chair', name: '캠핑 의자', icon: '🪑', category: ItemCategory.FURNITURE },
  { id: 'camping_table', name: '캠핑 테이블', icon: '🪵', category: ItemCategory.FURNITURE },
  { id: 'camping_box', name: '수납 상자', icon: '📦', category: ItemCategory.FURNITURE },
  { id: 'picnic_table_small', name: '피크닉 테이블', icon: '🧺', category: ItemCategory.FURNITURE },
  
  // Decoration
  { id: 'snowman', name: '눈사람', icon: '☃️', category: ItemCategory.DECORATION },
  { id: 'snow_pile', name: '쌓인 눈', icon: '❄️', category: ItemCategory.DECORATION },
  { id: 'lantern', name: '캠핑 랜턴', icon: '🏮', category: ItemCategory.DECORATION },
  { id: 'wood_lamp', name: '원목 가로등', icon: '💡', category: ItemCategory.DECORATION },
  { id: 'candle', name: '촛불', icon: '🕯️', category: ItemCategory.DECORATION },
  { id: 'flashlight', name: '손전등', icon: '🔦', category: ItemCategory.DECORATION },
  { id: 'campfire', name: '모닥불', icon: '🔥', category: ItemCategory.DECORATION },
  { id: 'duck_float', name: '오리 튜브', icon: '🛟', category: ItemCategory.DECORATION },
  { id: 'duck_feet', name: '오리 장식', icon: '🦆', category: ItemCategory.DECORATION },
  { id: 'pond', name: '작은 연못', icon: '💧', category: ItemCategory.DECORATION },
  { id: 'sandcastle', name: '모래성', icon: '🏰', category: ItemCategory.DECORATION },
  { id: 'surfboard', name: '서핑보드', icon: '🏄', category: ItemCategory.DECORATION },
  { id: 'mailbox', name: '우편함', icon: '📮', category: ItemCategory.DECORATION },
  { id: 'teddy_bear', name: '곰 인형', icon: '🧸', category: ItemCategory.DECORATION },
  { id: 'books', name: '책 더미', icon: '📚', category: ItemCategory.DECORATION },
  { id: 'radio', name: '레트로 라디오', icon: '📻', category: ItemCategory.DECORATION },
  { id: 'game_console', name: '게임기', icon: '🎮', category: ItemCategory.DECORATION },
  { id: 'laptop', name: '노트북', icon: '💻', category: ItemCategory.DECORATION },
  { id: 'suitcase', name: '분홍 캐리어', icon: '🧳', category: ItemCategory.DECORATION },
  { id: 'first_aid', name: '구급 상자', icon: '⛑️', category: ItemCategory.DECORATION },

  // Food
  { id: 'coffee_cup', name: '테이크아웃 커피', icon: '🥤', category: ItemCategory.FOOD },
  { id: 'marshmallow', name: '마시멜로', icon: '🍡', category: ItemCategory.FOOD },
  { id: 'tangerine', name: '귤', icon: '🍊', category: ItemCategory.FOOD },
  { id: 'tteokbokki', name: '떡볶이', icon: '🍢', category: ItemCategory.FOOD },
  { id: 'pineapple_skewer', name: '파인애플 꼬치', icon: '🍍', category: ItemCategory.FOOD },
  { id: 'asparagus_skewer', name: '아스파라거스 꼬치', icon: '🥦', category: ItemCategory.FOOD },
  { id: 'coconut_juice', name: '코코넛 주스', icon: '🥥', category: ItemCategory.FOOD },
  { id: 'pot', name: '요리 냄비', icon: '🍲', category: ItemCategory.FOOD },
  { id: 'coffee_pot', name: '드립 커피포트', icon: '☕', category: ItemCategory.FOOD },
  { id: 'camping_burner', name: '캠핑 버너', icon: '🍳', category: ItemCategory.FOOD },
  { id: 'ramen_pot', name: '라면 양은 냄비', icon: '🍜', category: ItemCategory.FOOD },
  { id: 'spoon_chopsticks', name: '수저 세트', icon: '🥢', category: ItemCategory.FOOD },
  { id: 'choco_cookie', name: '피스타치오 초코 쿠키', icon: '🍪', category: ItemCategory.FOOD },
];

// --- Female Avatar Assets ---
export const AVATAR_OUTFITS = [
  { id: 'WHITE_SPA_ROBE', name: '하얀 스파 가운', icon: '🥼' },
  { id: 'WHITE_TOWEL_WRAP', name: '하얀 수건 두르기', icon: '🧖' },
  { id: 'GREEN_ONEPIECE', name: 'Green Onepiece', icon: '💚' },
  { id: 'BURGUNDY_SWEAT_JEAN_SKIRT', name: 'Burgundy Sweat + Denim Skirt', icon: '👚' },
  { id: 'JEANS_BLOUSE', name: 'Jeans & White', icon: '👖' },
  { id: 'YELLOW_SHORTS', name: 'Yellow & Black', icon: '👕' },
  { id: 'BLACK_CHIC', name: 'All Black', icon: '🖤' },
  { id: 'YELLOW_RAINCOAT', name: 'Raincoat', icon: '🧥' },
  { id: 'PINK_BIKINI', name: 'Pink Bikini', icon: '👙' },
  { id: 'SKY_BIKINI_SKIRT', name: 'Sky Bikini + Skirt', icon: '💙' },
  { id: 'PURPLE_BIKINI_GRADIENT_SKIRT', name: 'Purple Bikini + Gradient Skirt', icon: '💜' },
  { id: 'BLACK_ONEPIECE', name: 'Black Swimsuit', icon: '🩱' },
];

export const AVATAR_SHOES = [
  { id: 'RED_CANVAS', name: 'Red Canvas', icon: '👟' },
  { id: 'BLACK_BOOTS', name: 'Black Boots', icon: '👢' },
  { id: 'GREEN_SNEAKERS', name: 'Green Kicks', icon: '🟢' },
  { id: 'BLACK_SANDALS', name: 'Sandals', icon: '🩴' },
  { id: 'BAREFOOT', name: 'Barefoot', icon: '🦶' },
];

export const AVATAR_HAIRSTYLES = [
  { id: 'SHORT', name: 'Bob', icon: '👩🏻‍🦰' },
  { id: 'LONG', name: 'Long', icon: '👩🏻' },
  { id: 'PONYTAIL', name: 'Ponytail', icon: '👱🏻‍♀️' },
  { id: 'PONYTAIL_PINK', name: 'Ponytail (Pink Tie)', icon: '🎀' },
  { id: 'BUN_GREEN', name: 'Top Bun (Green Tie)', icon: '🟢' },
  { id: 'HIPPIE', name: 'Hippie Perm', icon: '🌀' },
];

export const AVATAR_ACCESSORIES = [
  { id: 'FLOWER_LEI', name: '하와이 꽃 목걸이', icon: '🌺' },
  { id: 'HAT', name: 'Cap', icon: '🧢' },
  { id: 'HEADSET', name: 'Headset', icon: '🎧' },
  { id: 'EARRINGS', name: 'Earrings', icon: '✨' },
  { id: 'EARRINGS_HOOP', name: 'Hoop Earrings', icon: '⭕' },
  { id: 'FLOWER_PIN', name: 'Aloha Flower', icon: '🌺' },
  { id: 'SHELL_NECKLACE', name: 'Shell Necklace', icon: '🐚' },
  { id: 'FLORAL_CAP', name: 'Floral Swim Cap', icon: '🌸' },
];

// --- Male Partner Assets ---
export const PARTNER_OUTFITS = [
  { id: 'WHITE_SPA_ROBE', name: '하얀 스파 가운', icon: '🥼' },
  { id: 'WHITE_TOWEL_WRAP', name: '하얀 수건 두르기', icon: '🧖' },
    { id: 'BLACK_SUIT', name: 'Black Suit', icon: '🕴️' },
    { id: 'WHITE_SHIRT_JEANS', name: 'White & Jeans', icon: '👕' },
    { id: 'NAVY_HOODIE', name: 'Navy Hoodie', icon: '🧥' },
    { id: 'GREY_HOODIE', name: 'Grey Hoodie', icon: '🌪️' },
    { id: 'YELLOW_RAINCOAT', name: 'Raincoat', icon: '🧥' },
    { id: 'BLACK_BOXERS', name: 'Swim Shorts', icon: '🩳' },
    { id: 'BLACK_RASHGUARD', name: 'Rashguard', icon: '🏄' },
];

export const PARTNER_SHOES = [
    { id: 'GREY_SNEAKERS', name: 'Grey Kicks', icon: '👟' },
    { id: 'BLACK_SNEAKERS_M', name: 'Black Kicks', icon: '👞' },
    { id: 'BAREFOOT', name: 'Barefoot', icon: '🦶' },
];

export const PARTNER_HAIRSTYLES = [
    { id: 'SHORT', name: 'Bob', icon: '👦🏻' },
    { id: 'LONG', name: 'Long', icon: '🧑🏻' },
    { id: 'PONYTAIL', name: 'Ponytail', icon: '🧑🏻‍🦱' },
];

export const PARTNER_ACCESSORIES = [
    { id: 'FLOWER_LEI', name: '하와이 꽃 목걸이', icon: '🌺' },
    { id: 'GLASSES', name: 'Glasses', icon: '👓' },
    { id: 'HEADSET_WHITE', name: 'Headset', icon: '🎧' },
    { id: 'WATCH', name: 'Watch', icon: '⌚' },
    { id: 'KEYBOARD', name: 'Keyboard', icon: '⌨️' },
];

export const AVATAR_BLUSH = [
  { id: 'NONE', name: 'None', icon: '😐' },
  { id: 'HOT_PINK', name: 'Hot Pink', icon: '😳' },
];

export const PET_TYPES = [
  { type: 'Maltese', icon: '🐶' },
  { type: 'Poodle', icon: '🐩' },
  { type: 'Bichon', icon: '☁️' },
  { type: 'Shiba', icon: '🐕' },
  { type: 'CheeseCat', icon: '🐱' },
  { type: 'SpottedCat', icon: '🐆' },
  { type: 'Koala', icon: '🐨' },
  { type: 'Quokka', icon: '🐻' },
  { type: 'Turtle', icon: '🐢' },
  { type: 'WhiteBird', icon: '🕊️' },
];

export const TENT_PATTERNS = [
    { id: 'MINT_STRIPES', name: '민트 해변 스트라이프', icon: '🌊' },
    { id: 'SAND_GINGHAM', name: '모래빛 깅엄 체크', icon: '🧺' },
    { id: 'BOTANICAL', name: '보태니컬 리프', icon: '🌿' },
    { id: 'NAVY_STARS', name: '별이 빛나는 밤', icon: '🌌' },
    { id: 'TERRACOTTA', name: '테라코타 기하학', icon: '🔶' },
    { id: 'ORANGE', name: 'Classic Orange', icon: '🟠' },
    { id: 'RED', name: 'Red', icon: '🔴' },
    { id: 'DOTS', name: 'Black & Dots', icon: '⚫' },
    { id: 'RAINBOW', name: 'Rainbow', icon: '🌈' },
    { id: 'HEARTS', name: 'Pink Hearts', icon: '💖' },
    { id: 'YELLOW_STARS', name: 'Yellow Stars', icon: '⭐' },
    { id: 'KHAKI_OUTDOOR', name: 'Khaki Outdoor', icon: '🏕️' },
];

export const RUG_OPTIONS = [
    { id: 'ETHNIC', name: 'Ethnic Brown', icon: '🟤' },
    { id: 'BLUE_FUR', name: 'Blue Mustang', icon: '🔵' },
    { id: 'SILVER', name: 'Silver Foil', icon: '💿' },
    { id: 'VINTAGE', name: 'Vintage Cloth', icon: '📜' },
];
