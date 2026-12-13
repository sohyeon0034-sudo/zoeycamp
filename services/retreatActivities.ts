export const ACTIVITY_ITEMS = ['smartphone', 'books', 'cover_bookshelf', 'music_desk', 'memory_board', 'phone_jail', 'grape_vine', 'rice_paddy', 'wine_barrel', 'ice_box', 'soda_cooler', 'egg_swing_chair', 'beach_cabana', 'twin_hammock', 'resort_parasol', 'foot_wash', 'rocky_point', 'bicycle', 'beach_pool', 'yoga_mat', 'nordic_sauna', 'sauna_barrel', 'sauna_smoke', 'sauna_sento', 'sauna_kiln', 'japanese_onsen', 'vegetable_patch', 'outdoor_kitchen', 'snorkel_spot', 'reading_nook', 'nomad_desk', 'fruit_tree', 'cocktail_bar', 'swim_ring_stand', 'blue_lagoon', 'palm_hammock', 'campfire', 'coastal_bench', 'star_blanket', 'fishing_spot', 'surfboard_rack', 'flower_bowl', 'mailbox', 'singing_bowl', 'bungeoppang_cart', 'photo_zone', 'photo_zone_flower', 'ukulele_stool', 'onsen_hinoki', 'onsen_rock_pool', 'onsen_milky', 'onsen_yuzu', 'onsen_foot', 'onsen_greentea', 'onsen_sakura', 'onsen_lavender', 'onsen_rose',
  'volunteer_hut', 'sea_slide', 'craft_table', 'outdoor_cinema', 'selfcare_bath', 'sand_bath', 'ocean_swing', 'kayak_stand', 'boat_pier', 'treasure_sign', 'swim_buoys', 'tide_pool', 'plankton_cove', 'volleyball_court', 'kite_stand', 'sea_easel', 'tree_palm', 'tree_twin_palm',
  // Props with a quick interaction (see QUICK_ACTIONS in timedActivities).
  'beach_shower', 'lifeguard_tower', 'striped_parasol', 'bali_parasol', 'bali_daybed', 'outrigger_canoe', 'camping_chair', 'xmas_sleigh', 'pond', 'sandcastle', 'teddy_bear', 'snowman', 'snow_pile', 'radio', 'game_console', 'laptop', 'suitcase', 'coffee_cup', 'coconut_juice', 'coffee_pot', 'marshmallow', 'tangerine', 'tteokbokki', 'pineapple_skewer', 'asparagus_skewer', 'choco_cookie', 'gingerbread_house', 'pot', 'ramen_pot', 'camping_burner', 'xmas_tree', 'xmas_gifts', 'xmas_reindeer', 'snow_globe', 'lantern', 'candle', 'surfboard', 'duck_float'];
export const STARTER_PANTRY: Record<string, number> = { tomato: 2, asparagus: 2, pasta: 3, egg: 4, rice: 4, beans: 3, tea_green: 2, tea_chamomile: 2, tea_earl: 2, tea_hibiscus: 2, meat: 2, mushroom: 2, noodles: 2, ricecake: 2, olive: 2, octopus: 2, flour: 3, milk: 2, cheese: 2, seaweed: 2, bread: 2, chocolate: 2, ham: 2, tuna: 2, spam: 2, shrimp: 2, crab: 1, coconut: 1 };
export const INGREDIENT_NAMES: Record<string, string> = {
  tomato: '토마토', asparagus: '아스파라거스', strawberry: '딸기', mint: '민트', cucumber: '오이', carrot: '당근',
  lemon: '레몬', lime: '라임', orange: '오렌지', cherry: '체리', grape: '포도', wine: '수제 와인',
  pasta: '파스타 면', egg: '달걀', rice: '쌀', beans: '커피 원두', fish: '생선', tea_green: '녹차 잎', tea_chamomile: '꿀', tea_hibiscus: '히비스커스 꽃잎', tea_earl: '홍차 잎', meat: '소고기', mushroom: '버섯', noodles: '라면 사리', ricecake: '떡', olive: '올리브·페타', octopus: '문어', coconut: '코코넛', flour: '밀가루', milk: '우유', cheese: '치즈', seaweed: '김', shrimp: '새우', crab: '꽃게', tuna: '참치 회', spam: '런천미트 햄', bread: '식빵', chocolate: '초콜릿', ham: '햄',
};
export const INGREDIENT_ICONS: Record<string, string> = {
  tea_hibiscus: '🌺',
  shrimp: '🦐', crab: '🦀',
  tomato: '🍅', asparagus: '🌿', strawberry: '🍓', mint: '🌱', cucumber: '🥒', carrot: '🥕',
  grape: '🍇', wine: '🍷',
  lemon: '🍋', lime: '🟢', orange: '🍊', cherry: '🍒', pasta: '🍝', egg: '🥚', rice: '🍚', beans: '☕', fish: '🐟', tea_green: '🍵', tea_chamomile: '🍯', tea_earl: '🫖', meat: '🥩', mushroom: '🍄', noodles: '🍜', ricecake: '🍡', olive: '🫒', octopus: '🐙', coconut: '🥥', flour: '🌾', milk: '🥛', cheese: '🧀', seaweed: '🟩', bread: '🍞', chocolate: '🍫', ham: '🥓', tuna: '🐟', spam: '🥫',
};
export const GROW_TIME = 45000;
export const FRUIT_GROW_TIME = 60000;
/** Vegetable patch crops: harvest gives 2. */
export const PATCH_CROPS = [
  { id: 'tomato', color: '#df5944' }, { id: 'asparagus', color: '#71a04f' }, { id: 'strawberry', color: '#e8384f' },
  { id: 'mint', color: '#5fcf86' }, { id: 'cucumber', color: '#4f9a45' }, { id: 'carrot', color: '#f28c28' },
];
/** Fruit tree varieties: harvest gives 3. */
export const FRUIT_TREES = [
  { id: 'lemon', color: '#ffe14d' }, { id: 'lime', color: '#8fd14f' }, { id: 'orange', color: '#ff9a2e' }, { id: 'cherry', color: '#c8102e' },
];
/** Kitchen menu filter groups. */
export const RECIPE_GROUPS = [
  { id: 'all', name: '전체', icon: '🍽️' }, { id: 'drink', name: '음료', icon: '☕' }, { id: 'korean', name: '한식', icon: '🍚' },
  { id: 'japanese', name: '일식', icon: '🍣' }, { id: 'asian', name: '아시안', icon: '🌶️' }, { id: 'western', name: '양식', icon: '🍝' }, { id: 'dessert', name: '디저트', icon: '🍰' },
] as const;
export const RECIPE_GROUP: Record<string, string> = {
  drip: 'drink', latte: 'drink', hot_choco: 'drink', iced_choco: 'drink', tea_green: 'drink', tea_chamomile: 'drink', tea_earl: 'drink', tea_hibiscus: 'drink',
  wine_glass: 'drink', grape_juice: 'drink', steamed_rice: 'korean',
  ramen: 'korean', tteokbokki: 'korean', kimbap: 'korean', riceball: 'korean', omelet: 'korean',
  shabu: 'japanese', takoyaki: 'japanese', tuna_sushi: 'japanese', spam_musubi: 'japanese', grilled_fish: 'japanese',
  tom_yum: 'asian', seafood_boil: 'western', steak: 'western', coconut_shrimp: 'asian',
  pasta: 'western', lemon_pasta: 'western', med_salad: 'western', tomato_soup: 'western', bento: 'western', pizza: 'western', stew: 'western', kids_meal: 'western',
  pancake: 'dessert', cookies: 'dessert', cake: 'dessert', jam_toast: 'dessert',
};
export const RECIPES = [
  { id: 'pasta', name: '토마토 아스파라거스 파스타', icon: '🍝', seconds: 12, needs: { tomato: 1, asparagus: 1, pasta: 1 }, motion: '볶고 섞는 중' },
  { id: 'lemon_pasta', name: '레몬버터 파스타', icon: '🍋', seconds: 12, needs: { pasta: 1, lemon: 1, milk: 1 }, motion: '버터에 레몬즙을 휘리릭, 면을 버무리는 중' },
  { id: 'drip', name: '아이스 아메리카노', icon: '🧊', seconds: 8, needs: { beans: 1 }, motion: '에스프레소를 얼음 위에 쪼르륵' },
  { id: 'latte', name: '카페 라떼', icon: '☕', seconds: 9, needs: { beans: 1, milk: 1 }, motion: '우유 거품을 부드럽게 올리는 중' },
  { id: 'hot_choco', name: '핫초코', icon: '🍫', seconds: 8, needs: { chocolate: 1, milk: 1 }, motion: '초콜릿을 우유에 사르르 녹이는 중' },
  { id: 'iced_choco', name: '아이스 초코', icon: '🥤', seconds: 8, needs: { chocolate: 1, milk: 1 }, motion: '초코를 얼음 위로 휘휘 젓는 중' },
  { id: 'tea_green', name: '제주 녹차', icon: '🍵', seconds: 8, needs: { tea_green: 1 }, motion: '찻잎이 우러나길 기다리는 중' },
  { id: 'tea_chamomile', name: '꿀물', icon: '🍯', seconds: 6, needs: { tea_chamomile: 1 }, motion: '따뜻한 물에 꿀을 한 스푼 녹이는 중' },
  { id: 'tea_hibiscus', name: '히비스커스 티', icon: '🌺', seconds: 8, needs: { tea_hibiscus: 1 }, motion: '붉은 꽃잎이 우러나길 기다리는 중' },
  { id: 'tea_earl', name: '밀크티', icon: '🧋', seconds: 10, needs: { tea_earl: 1, milk: 1 }, motion: '진하게 우린 홍차에 우유를 섞는 중' },
  { id: 'omelet', name: '폭신한 계란말이', icon: '🍳', seconds: 10, needs: { egg: 2 }, motion: '달걀을 돌돌 마는 중' },
  { id: 'steamed_rice', name: '갓 지은 햅쌀밥', icon: '🍚', seconds: 10, needs: { rice: 1 }, motion: '솥에서 밥이 뜸 드는 중' },
  { id: 'grape_juice', name: '생포도 주스', icon: '🍇', seconds: 7, needs: { grape: 2 }, motion: '포도알을 꾹꾹 짜는 중' },
  { id: 'wine_glass', name: '수제 와인 한 잔', icon: '🍷', seconds: 5, needs: { wine: 1 }, motion: '잔에 와인을 천천히 따르는 중' },
  { id: 'riceball', name: '한입 주먹밥', icon: '🍙', seconds: 8, needs: { rice: 1 }, motion: '밥을 조물조물 뭉치는 중' },
  { id: 'grilled_fish', name: '레몬 생선구이', icon: '🐟', seconds: 12, needs: { fish: 1, lemon: 1 }, motion: '생선을 노릇하게 굽는 중' },
  { id: 'seafood_boil', name: '씨푸드 보일', icon: '🦀', seconds: 16, needs: { crab: 1, shrimp: 1 }, motion: '케이준 양념에 게·새우·옥수수를 푹 삶는 중' },
  { id: 'steak', name: '스테이크', icon: '🥩', seconds: 14, needs: { meat: 1, asparagus: 1 }, motion: '버터를 끼얹으며 겉을 바삭하게 굽는 중' },
  { id: 'coconut_shrimp', name: '코코넛 쉬림프 튀김', icon: '🍤', seconds: 12, needs: { shrimp: 1, coconut: 1, flour: 1 }, motion: '코코넛 옷을 입혀 바삭하게 튀기는 중' },
  { id: 'ramen', name: '계란 라면', icon: '🍜', seconds: 10, needs: { noodles: 1, egg: 1 }, motion: '면을 꼬들꼬들하게 끓이는 중' },
  { id: 'tteokbokki', name: '떡볶이', icon: '🌶️', seconds: 12, needs: { ricecake: 1, egg: 1 }, motion: '매콤달콤 양념을 졸이는 중' },
  { id: 'med_salad', name: '지중해식 샐러드', icon: '🥗', seconds: 8, needs: { tomato: 1, cucumber: 1, olive: 1 }, motion: '올리브유를 휘리릭 두르는 중' },
  { id: 'tomato_soup', name: '토마토 수프', icon: '🍅', seconds: 12, needs: { tomato: 2 }, motion: '토마토를 뭉근하게 끓이는 중' },
  { id: 'tom_yum', name: '똠얌꿍', icon: '🦐', seconds: 14, needs: { shrimp: 1, mushroom: 1, lime: 1 }, motion: '레몬그라스 향 가득, 새콤매콤하게 끓이는 중' },
  { id: 'takoyaki', name: '타코야끼', icon: '🐙', seconds: 12, needs: { octopus: 1, egg: 1 }, motion: '꼬챙이로 동글동글 굴리는 중' },
  // Cute cafe & picnic dishes (finished look in components/FoodProps.tsx)
  { id: 'pancake', name: '딸기 팬케이크', icon: '🥞', seconds: 10, needs: { flour: 1, egg: 1, strawberry: 1 }, motion: '폭신하게 뒤집는 중' },
  { id: 'kimbap', name: '알록달록 김밥', icon: '🍙', seconds: 10, needs: { rice: 1, seaweed: 1, carrot: 1 }, motion: '김발로 돌돌 마는 중' },
  { id: 'bento', name: '샌드위치 도시락', icon: '🍱', seconds: 10, needs: { bread: 1, ham: 1, tomato: 1 }, motion: '샌드위치를 세모로 자르는 중' },
  { id: 'cookies', name: '초코칩 쿠키', icon: '🍪', seconds: 12, needs: { flour: 1, chocolate: 1 }, motion: '오븐에서 노릇하게 굽는 중' },
  { id: 'pizza', name: '페퍼로니 피자', icon: '🍕', seconds: 14, needs: { flour: 1, cheese: 1, tomato: 1 }, motion: '치즈가 보글보글 녹는 중' },
  { id: 'stew', name: '크림 스튜', icon: '🍲', seconds: 14, needs: { milk: 1, meat: 1, carrot: 1 }, motion: '뭉근하게 저으며 끓이는 중' },
  { id: 'kids_meal', name: '웃는 오므라이스 플레이트', icon: '🍛', seconds: 12, needs: { rice: 1, egg: 1, tomato: 1 }, motion: '케첩으로 스마일 그리는 중' },
  { id: 'cake', name: '딸기 생크림 케이크', icon: '🎂', seconds: 16, needs: { flour: 1, milk: 1, strawberry: 2 }, motion: '생크림을 빙글빙글 바르는 중' },
  { id: 'jam_toast', name: '딸기잼 토스트', icon: '🍞', seconds: 8, needs: { bread: 1, strawberry: 1 }, motion: '식빵을 바삭하게 굽는 중' },
  { id: 'tuna_sushi', name: '참치 초밥', icon: '🍣', seconds: 12, needs: { rice: 1, tuna: 1 }, motion: '밥을 쥐고 참치를 살포시 얹는 중' },
  { id: 'spam_musubi', name: '스팸 무스비', icon: '🍱', seconds: 10, needs: { rice: 1, spam: 1, seaweed: 1 }, motion: '햄을 노릇하게 굽고 김으로 감싸는 중' },
];

/**
 * A ready-to-harvest orchard: four fruit trees on the east shore and six vegetable
 * patches on the west shore, each with a different crop.
 */
export function createOrchardItems(now = Date.now()) {
  const ripe = (crop: string, growTime: number) => ({ crop, plantedAt: now - growTime, grown: true });
  const trees: Array<[string, number, number]> = [['lemon', 15.5, -8], ['lime', 17.5, -4], ['orange', 15.5, 0], ['cherry', 12.5, -11.5]];
  const patches: Array<[string, number, number]> = [['tomato', -15, -3.2], ['asparagus', -15, -1.6], ['strawberry', -15, 0], ['mint', -15, 1.6], ['cucumber', -16.8, -2.4], ['carrot', -16.8, -0.8]];
  return [
    ...trees.map(([crop, x, z]) => ({ id: `orchard_${crop}`, itemId: 'fruit_tree', name: '수확하는 과일나무', icon: '🍊', category: 'PLANT', position: [x, 0, z] as [number, number, number], rotation: [0, 0, 0] as [number, number, number], itemState: ripe(crop, FRUIT_GROW_TIME) })),
    ...patches.map(([crop, x, z]) => ({ id: `garden_${crop}`, itemId: 'vegetable_patch', name: '나의 작은 텃밭', icon: '🌱', category: 'PLANT', position: [x, 0, z] as [number, number, number], rotation: [0, Math.PI / 2, 0] as [number, number, number], itemState: ripe(crop, GROW_TIME) })),
  ];
}

/** Ready-to-use spots for the newer activities: a nomad desk by the sea, a reading nook and a dining table by the kitchen. */
export function createActivitySpots() {
  const spot = (id: string, itemId: string, name: string, icon: string, category: string, x: number, z: number, angle: number) =>
    ({ id, itemId, name, icon, category, position: [x, 0, z] as [number, number, number], rotation: [0, angle, 0] as [number, number, number] });
  return [
    // The desk faces out to sea; the chair sits on the island side.
    spot('spot_nomad_desk', 'nomad_desk', '노마드 워크 데스크', '💻', 'FURNITURE', 16.5, 4, Math.atan2(16.5, 4)),
    spot('spot_reading_nook', 'reading_nook', '독서 의자와 책장', '📚', 'FURNITURE', -1.5, -8.5, 0),
    spot('spot_dining_table', 'picnic_table_small', '피크닉 테이블', '🧺', 'FURNITURE', 2.5, -2.8, 0),
  ];
}

/** Spots for the healing activities (nap, campfire, stars, fishing, meditation, letters). */
export function createHealingSpots() {
  const spot = (id: string, itemId: string, name: string, icon: string, category: string, x: number, z: number, angle: number) =>
    ({ id, itemId, name, icon, category, position: [x, 0, z] as [number, number, number], rotation: [0, angle, 0] as [number, number, number] });
  return [
    spot('spot_hammock', 'palm_hammock', '야자수 해먹', '🌴', 'FURNITURE', -13, 3.5, 0),
    spot('spot_campfire', 'campfire', '모닥불', '🔥', 'DECORATION', -9.5, -14, 0),
    spot('spot_star_blanket', 'star_blanket', '별 보기 담요와 망원경', '🔭', 'FURNITURE', -4, -14.5, 0),
    spot('spot_singing_bowl', 'singing_bowl', '명상 싱잉볼', '🔔', 'DECORATION', 2.5, -15.5, 0),
    // The fishing deck points out to sea.
    spot('spot_fishing', 'fishing_spot', '작은 낚시 데크', '🎣', 'FURNITURE', 14, 13, Math.atan2(14, 13)),
    spot('spot_mailbox', 'mailbox', '우체통', '📮', 'DECORATION', 5.5, 14, 0),
  ];
}

/** Drinks served in a cup (held in the hand when enjoyed, poured from a kettle when made). */
export const CUP_RECIPES = ['drip', 'latte', 'hot_choco', 'iced_choco', 'tea_green', 'tea_chamomile', 'tea_earl', 'tea_hibiscus'];
export const ICED_DRINKS = ['drip', 'iced_choco'];
export const TEA_COLORS: Record<string, string> = { drip: '#7a4a2b', tea_green: '#b8c96a', tea_chamomile: '#f6d77a', tea_earl: '#d9b48e', tea_hibiscus: '#c8233a', latte: '#d9b48e', hot_choco: '#6b3f26', iced_choco: '#6b3f26' };

/** Christmas edition decorations around the home island, plus the bungeoppang stall. */
export function createChristmasDecor() {
  const spot = (id: string, itemId: string, name: string, icon: string, x: number, z: number, angle = 0, category = 'DECORATION') =>
    ({ id, itemId, name, icon, category, position: [x, 0, z] as [number, number, number], rotation: [0, angle, 0] as [number, number, number] });
  return [
    // Arrival: candy-cane arch over the path from the dock, Santa's sleigh and Rudolph nearby.
    spot('xmas_arch', 'candy_cane_lights', '캔디케인 전구 아치', '🍭', 0, 16),
    spot('xmas_sleigh', 'xmas_sleigh', '산타 썰매', '🛷', -6, 12.3),
    spot('xmas_reindeer', 'xmas_reindeer', '루돌프 순록', '🦌', -6, 14.4),
    // Plaza: the big tree with presents, a snowman and a snow globe.
    spot('xmas_tree_main', 'xmas_tree', '크리스마스 트리', '🎄', 2.8, 4.3),
    spot('xmas_gift_pile', 'xmas_gifts', '선물 상자 더미', '🎁', 1.4, 5.8, 0.4),
    spot('xmas_snowman', 'snowman', '눈사람', '☃️', 0.6, 7.6, -0.3),
    spot('xmas_snow_globe', 'snow_globe', '스노우볼', '🔮', 4.2, 3.0),
    // Around the tent and garden.
    spot('xmas_wreath', 'xmas_wreath', '리스 스탠드', '💚', 2.2, -8, -0.3),
    spot('xmas_gingerbread', 'gingerbread_house', '진저브레드 하우스', '🏠', -12, -3.6, Math.atan2(12, 3.6)),
    spot('xmas_mini_1', 'mini_tree', '작은 트리', '🎄', -1.2, 16),
    spot('xmas_mini_2', 'mini_tree', '작은 트리', '🎄', 1.2, 16),
    spot('xmas_snow_1', 'snow_pile', '쌓인 눈', '❄️', -0.6, 8.6),
    // Photo zone in front of the tree: the tripod camera looks back at the arch with the tree behind it.
    spot('xmas_photo_zone', 'photo_zone', '크리스마스 포토존', '📸', 2.2, 2.6, Math.atan2(-0.6, -1.7)),
    spot('spot_volunteer', 'volunteer_hut', '봉사활동 센터', '💚', 1.5, -17.6, 0, 'FURNITURE'),
    spot('spot_ukulele', 'ukulele_stool', '우쿨렐레 의자', '🎸', -3.2, 12.2, 0.3, 'FURNITURE'),
    // Winter street food.
    spot('spot_bungeo', 'bungeoppang_cart', '붕어빵 노점', '🐟', 8.8, -3.2, Math.atan2(-8.8, 3.2), 'FURNITURE'),
  ];
}

/**
 * One-time tidy-up of the home island into zones (positions by item id, rotation optional).
 * Ids not listed keep their place. Food standing on a table keeps its height.
 */
export const HOME_TIDY_LAYOUT: Record<string, [number, number, number?]> = {
  // Front promenade from the dock
  xmas_arch: [0, 17.6], xmas_mini_1: [-1.7, 17.6], xmas_mini_2: [1.7, 17.6], bali_home_10: [3, 19.2, 0],
  bali_home_32: [-2.3, 14.2], bali_home_33: [2.3, 14.2], bali_home_35: [-2.3, 10.8], bali_home_34: [2.3, 10.8],
  spot_mailbox: [-3.4, 16.8, 0.2],
  // Christmas plaza: tree behind the photo zone (camera faces the dock)
  xmas_tree_main: [0, 5.6], xmas_photo_zone: [0, 8.2, 0], xmas_gift_pile: [1.9, 4.4, 0.4], xmas_snowman: [-2.8, 7.4, 0.3],
  xmas_snow_globe: [2.6, 7.6], xmas_sleigh: [-4.4, 3.6, 0.3], xmas_reindeer: [-3.8, 5.8, 0.3],
  ytpn1q9pp: [0, -4.4, 0], xmas_wreath: [3.1, -3.4, 0],
  // East food court and orchard
  bali_home_21: [9.6, 1.6, -Math.PI / 2], spot_bungeo: [9.8, -3.6, -Math.PI / 2], bali_home_27: [6.4, 4.6, 0],
  bali_home_28: [6.4, 4.6], story_reward_1: [6.9, 4.4], hkaq9m7ju: [12.6, 9.6, -Math.PI / 2],
  bali_home_12: [13.2, -1.8], '38o9f133t': [17.2, 3.4], '19pvn1bhs': [11.6, -7.8],
  // West spa
  bali_home_13: [-9, -8, 0], bali_home_14: [-5.2, -3.6], bali_home_15: [-11.6, -5.6, Math.PI / 2], bali_home_16: [-11.6, -9.6, Math.PI / 2],
  bali_home_17: [-9, -11.2, 0], bali_home_19: [-8.4, -3.2], bali_home_18: [-2.8, -2.2],
  // Garden (all vegetable patches together)
  bali_home_22: [-16.8, 0.8, Math.PI / 2], bali_home_23: [-16.8, 2.4, Math.PI / 2], xmas_gingerbread: [-12.6, -11.4, Math.atan2(12.6, 11.4)],
  spot_hammock: [-13, 4, 0], qv8dfdvr9: [-15.6, -6.8, Math.PI / 2],
  // Front-left beach lounge
  bali_home_24: [-7.6, 8.6], bali_home_25: [-7.6, 10.5, 0], bali_home_26: [-5.5, 9], bali_home_37: [-9.6, 7.4], bali_home_38: [-5.4, 7.4],
  bali_home_29: [-11.6, 10], banbhgbnn: [-9.4, 16.2, 0.5], c1ain9fsy: [-12.6, 13.6, 0.7], spot_ukulele: [-6.4, 13.4, 0.4],
  // Front-right café and work spots
  bali_home_20: [6.6, 15.2], bali_home_30: [3.6, 12.6, -0.25], bali_home_31: [4.8, 9.8], sk2b1xmta: [9.2, 14.6, 0.55],
  spot_nomad_desk: [11.6, 15.8, 0.55], spot_fishing: [15, 14, 0.82],
  // Quiet back: reading, stars, meditation, campfire
  spot_reading_nook: [-1.4, -11, 0], story_reward_0: [0.3, -10.6], bali_home_11: [-3, -7.6, 0], spot_singing_bowl: [-4.8, -9.4],
  '1guiuw73c': [-1.2, -7.4], spot_star_blanket: [-4.6, -15, 0], spot_campfire: [-9, -14.2],
};

export function tidyHomeIsland<T extends { placedItems: Array<{ id: string; position: [number, number, number]; rotation: [number, number, number] }> }>(state: T): T {
  return {
    ...state,
    placedItems: state.placedItems.map(item => {
      const spot = HOME_TIDY_LAYOUT[item.id];
      if (!spot) return item;
      const [x, z, rot] = spot;
      return { ...item, position: [x, item.position[1], z], rotation: rot === undefined ? item.rotation : [0, rot, 0] };
    }),
  };
}

/** Bali-style palm groves: clusters of two or three palms of different heights around the shore. */
export function createPalmGroves() {
  const clusters: Array<[number, number]> = [[17.8, 7.5], [16.4, 10.6], [-17.4, 8.6], [-16, 11.6], [-7, -17.8], [6, -17.6], [9.6, -15.6], [-12.5, -14.6], [13.6, -14], [-5.6, 18.6], [6.8, 18.2]];
  const palms: Array<{ id: string; itemId: string; name: string; icon: string; category: string; position: [number, number, number]; rotation: [number, number, number] }> = [];
  clusters.forEach(([x, z], c) => {
    const n = 1;
    for (let i = 0; i < n; i++) {
      const a = c * 1.9 + i * 2.2;
      palms.push({ id: `grove_palm_${c}_${i}`, itemId: 'tree_palm', name: '야자수', icon: '🌴', category: 'PLANT', position: [x + Math.cos(a) * (i ? 1.1 : 0), 0, z + Math.sin(a) * (i ? 1.1 : 0)], rotation: [0, a * 1.7, 0] });
    }
  });
  return palms;
}

/** Healing corner around the spa: rock garden, bamboo fountain, herb planters, stepping stones and soft little lights. */
export function createHealingCorner() {
  const spot = (id: string, itemId: string, name: string, icon: string, x: number, z: number, angle = 0) =>
    ({ id, itemId, name, icon, category: 'DECORATION', position: [x, 0, z] as [number, number, number], rotation: [0, angle, 0] as [number, number, number], itemState: { isLit: true } });
  return [
    spot('heal_zen', 'zen_garden', '돌 정원', '🪨', -6.4, -12.2, 0.2),
    spot('heal_shishi', 'shishi_odoshi', '대나무 물레방아', '🎋', -7, -1.2, 0.6),
    spot('heal_herb_1', 'herb_planter', '라벤더 허브 화분', '🌿', -7.4, -5.6, 0),
    spot('heal_herb_2', 'herb_planter', '라벤더 허브 화분', '🌿', -10.4, -4.2, Math.PI / 2),
    spot('heal_stones', 'stepping_stones', '징검돌 산책길', '🪨', -2.6, -5.0, -0.7),
    spot('heal_tea_1', 'tea_lights', '티라이트', '🕯️', -3.6, -4.9),
    spot('heal_tea_2', 'tea_lights', '티라이트', '🕯️', -7.2, -2.6),
    spot('heal_mush_1', 'glow_mushrooms', '빛나는 버섯', '🍄', -10.8, -12.6),
    spot('heal_mush_2', 'glow_mushrooms', '빛나는 버섯', '🍄', -4.6, -13.4),
    spot('heal_jar_1', 'fairy_jar', '병 속 요정 전구', '✨', -5.2, -10.8),
    spot('heal_jar_2', 'fairy_jar', '병 속 요정 전구', '✨', -7.7, -10.8),
    spot('heal_stake_1', 'solar_stake', '정원 조명', '💡', -1.8, -3.6),
    spot('heal_stake_2', 'solar_stake', '정원 조명', '💡', -3.2, -6.4),
    spot('heal_paper', 'paper_lantern_mini', '작은 종이등', '🏮', -11, -2.4),
    spot('heal_shell', 'shell_lamp', '조개 램프', '🐚', -0.5, -10.4),
  ];
}

/** A row of scented barrel baths (green tea, cherry blossom, lavender, rose) in the quiet back garden. */
export function createScentedBaths(placed: Array<{ position: [number, number, number] }>) {
  const spots: Array<[string, string, string, string, number, number]> = [
    ['bath_greentea', 'onsen_greentea', '녹차 노천탕', '🍵', 5.0, -12.0],
    ['bath_sakura', 'onsen_sakura', '벚꽃 노천탕', '🌸', 7.8, -10.8],
    ['bath_lavender', 'onsen_lavender', '라벤더 노천탕', '💜', 5.6, -14.8],
    ['bath_rose', 'onsen_rose', '장미 꽃잎탕', '🌹', 8.4, -13.6],
  ];
  const taken: Array<[number, number]> = placed.map(p => [p.position[0], p.position[2]]);
  const out = [];
  for (const [id, itemId, name, icon, x, z] of spots) {
    if (taken.some(([px, pz]) => Math.hypot(px - x, pz - z) < 1.6)) continue;
    taken.push([x, z]);
    out.push({ id, itemId, name, icon, category: 'FURNITURE', position: [x, 0, z] as [number, number, number], rotation: [0, Math.atan2(-x, -z), 0] as [number, number, number], itemState: { isLit: true } });
  }
  return out;
}

/** Christmas props packed away when the season ends (still available in the catalog). */
export const CHRISTMAS_PROP_IDS = ['xmas_tree', 'xmas_gifts', 'xmas_wreath', 'candy_cane_lights', 'xmas_reindeer', 'xmas_sleigh', 'gingerbread_house', 'snow_globe', 'snowman', 'snow_pile', 'mini_tree', 'photo_zone'];

/** Tropical healing plaza that replaces the Christmas set: koi pond, flower photo arch, flowering trees and soft lights. */
export function createTropicalPlaza() {
  const spot = (id: string, itemId: string, name: string, icon: string, category: string, x: number, z: number, angle = 0) =>
    ({ id, itemId, name, icon, category, position: [x, 0, z] as [number, number, number], rotation: [0, angle, 0] as [number, number, number], itemState: { isLit: true } });
  return [
    // Plaza: koi pond in the middle, flower arch photo zone facing the dock
    spot('plaza_pond', 'pond', '연못', '🐟', 'DECORATION', 0, 4.6),
    spot('plaza_photo', 'photo_zone_flower', '꽃 아치 포토존', '📸', 'DECORATION', 0, 8.3, 0),
    spot('plaza_plumeria_l', 'tree_plumeria', '프랑지파니 나무', '🌼', 'PLANT', -3.4, 3.2),
    spot('plaza_plumeria_r', 'tree_plumeria', '프랑지파니 나무', '🌼', 'PLANT', 3.4, 3.2),
    spot('plaza_hibiscus_l', 'tree_hibiscus', '히비스커스 덤불', '🌺', 'PLANT', -2.9, 6.9),
    spot('plaza_hibiscus_r', 'tree_hibiscus', '히비스커스 덤불', '🌺', 'PLANT', 2.9, 6.9),
    spot('plaza_bird_l', 'tree_bird_paradise', '극락조화', '🐦', 'PLANT', -1.9, 1.9),
    spot('plaza_bird_r', 'tree_bird_paradise', '극락조화', '🐦', 'PLANT', 1.9, 1.9),
    spot('plaza_lantern_l', 'paper_lantern_mini', '작은 종이등', '🏮', 'DECORATION', -1.9, 6.1),
    spot('plaza_lantern_r', 'paper_lantern_mini', '작은 종이등', '🏮', 'DECORATION', 1.9, 6.1, Math.PI),
    spot('plaza_jar_l', 'fairy_jar', '병 속 요정 전구', '✨', 'DECORATION', -1.3, 2.9),
    spot('plaza_jar_r', 'fairy_jar', '병 속 요정 전구', '✨', 'DECORATION', 1.3, 2.9),
    // West side of the plaza (where the sleigh was)
    spot('plaza_monstera', 'tree_monstera', '몬스테라', '🪴', 'PLANT', -4.6, 4.4),
    spot('plaza_banana', 'tree_banana', '바나나 나무', '🍌', 'PLANT', -5.6, 1.6),
    // Promenade from the dock: traveller's palms instead of the candy-cane arch
    spot('prom_traveler_l', 'tree_traveler', '여인목', '🪭', 'PLANT', -1.9, 17.4),
    spot('prom_traveler_r', 'tree_traveler', '여인목', '🪭', 'PLANT', 1.9, 17.4),
    spot('prom_stake_1', 'solar_stake', '정원 조명', '💡', 'DECORATION', -1.3, 12.4),
    spot('prom_stake_2', 'solar_stake', '정원 조명', '💡', 'DECORATION', 1.3, 12.4),
    spot('prom_stake_3', 'solar_stake', '정원 조명', '💡', 'DECORATION', -1.3, 15.6),
    spot('prom_stake_4', 'solar_stake', '정원 조명', '💡', 'DECORATION', 1.3, 15.6),
    // Spots freed by the wreath and the gingerbread house
    spot('tent_hibiscus', 'tree_hibiscus', '히비스커스 덤불', '🌺', 'PLANT', 3.1, -3.4),
    spot('quiet_plumeria', 'tree_plumeria', '프랑지파니 나무', '🌼', 'PLANT', -12.6, -11.4),
  ];
}

/**
 * Activity spots every island should have. Islands that lack an item of a given kind get it at its usual place
 * (new islands on phones were missing things placed by hand on the computer, like the cocktail bar).
 */
export const ESSENTIAL_SPOTS: Array<[string, string, string, string, number, number, number]> = [
  ['essential_cocktail', 'cocktail_bar', '그라데이션 칵테일 바', '🍹', 12.6, 9.6, -Math.PI / 2],
  ['essential_bungeo', 'bungeoppang_cart', '붕어빵 노점', '🐟', 9.8, -3.6, -Math.PI / 2],
  ['essential_snorkel', 'snorkel_spot', '스노클링 포인트', '🤿', -9.4, 16.2, 0.5],
  ['essential_swimring', 'swim_ring_stand', '튜브 놀이 거치대', '🛟', -12.6, 13.6, 0.7],
  ['essential_surf', 'surfboard_rack', '파스텔 서핑보드 거치대', '🏄', -11.6, 10, 0],
  ['essential_kitchen', 'outdoor_kitchen', '작은 야외 주방', '🍳', 9.6, 1.6, -Math.PI / 2],
  ['essential_desk', 'nomad_desk', '노마드 워크 데스크', '💻', 11.6, 15.8, 0.55],
  ['essential_reading', 'reading_nook', '독서 의자와 책장', '📚', -1.4, -11, 0],
  ['essential_hammock', 'palm_hammock', '야자수 해먹', '🌴', -13, 4, 0],
  ['essential_fishing', 'fishing_spot', '작은 낚시 데크', '🎣', 15, 14, 0.82],
  ['essential_ukulele', 'ukulele_stool', '우쿨렐레 의자', '🎸', -6.4, 13.4, 0.4],
  ['essential_volunteer', 'volunteer_hut', '봉사활동 센터', '💚', 1.5, -17.6, 0],
  ['essential_photo', 'photo_zone_flower', '꽃 아치 포토존', '📸', 0, 8.3, 0],
  // Slide faces the sea (+z points outward from the island).
  ['essential_craft', 'craft_table', '수공예 테이블', '🧵', 7.2, 17.4, 0.4],
  ['essential_cinema', 'outdoor_cinema', '별빛 야외 영화관', '🎬', 14.5, -10, Math.atan2(14.5, -10)],
  ['essential_selfcare', 'selfcare_bath', '셀프케어 배쓰하우스', '🛁', -13.6, -2.2, Math.PI / 2],
  ['essential_sandbath', 'sand_bath', '모래찜질 자리', '🏖️', -17.6, 7.6, Math.atan2(-17.6, 7.6) + Math.PI / 2],
  ['essential_slide', 'sea_slide', '바다 미끄럼틀', '🛝', -15.4, 12.2, Math.atan2(-15.4, 12.2)],
];

export function missingEssentials(placed: Array<{ itemId: string }>) {
  const have = new Set(placed.map(i => i.itemId));
  return ESSENTIAL_SPOTS.filter(([, itemId]) => !have.has(itemId)).map(([id, itemId, name, icon, x, z, angle]) =>
    ({ id, itemId, name, icon, category: 'FURNITURE', position: [x, 0, z] as [number, number, number], rotation: [0, angle, 0] as [number, number, number] }));
}

/** Sauna cabin sizes. Unset counts as L (the island's sauna is placed large). */
export const SAUNA_SIZES = [{ id: 'S', scale: 0.8 }, { id: 'M', scale: 1 }, { id: 'L', scale: 1.3 }] as const;
export const saunaScale = (item: { itemId: string; itemState?: any }) =>
  item.itemId === 'nordic_sauna' ? (SAUNA_SIZES.find(z => z.id === (item.itemState?.size ?? 'L'))?.scale ?? 1.3) : 1;
