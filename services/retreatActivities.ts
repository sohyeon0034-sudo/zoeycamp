export const ACTIVITY_ITEMS = ['bicycle', 'yoga_mat', 'nordic_sauna', 'japanese_onsen', 'vegetable_patch', 'outdoor_kitchen'];
export const STARTER_PANTRY: Record<string, number> = { tomato: 2, asparagus: 2, pasta: 3, egg: 4, rice: 4, beans: 3 };
export const INGREDIENT_NAMES: Record<string, string> = { tomato: '토마토', asparagus: '아스파라거스', pasta: '파스타 면', egg: '달걀', rice: '쌀', beans: '커피 원두' };
export const GROW_TIME = 45000;
export const RECIPES = [
  { id: 'pasta', name: '토마토 아스파라거스 파스타', icon: '🍝', seconds: 12, needs: { tomato: 1, asparagus: 1, pasta: 1 }, motion: '볶고 섞는 중' },
  { id: 'drip', name: '핸드드립 커피', icon: '☕', seconds: 10, needs: { beans: 1 }, motion: '천천히 물을 붓는 중' },
  { id: 'omelet', name: '폭신한 계란말이', icon: '🍳', seconds: 10, needs: { egg: 2 }, motion: '달걀을 돌돌 마는 중' },
  { id: 'riceball', name: '한입 주먹밥', icon: '🍙', seconds: 8, needs: { rice: 1 }, motion: '밥을 조물조물 뭉치는 중' },
];
