/** Drinks you can stock in the picnic icebox (all unbranded). `kind` sets the container drawn in the ice. */
export type DrinkVessel = 'can' | 'bottle' | 'wine';
export const ICEBOX_DRINKS: Array<{ id: string; name: string; icon: string; color: string; can: boolean; kind?: DrinkVessel }> = [
  { id: 'tamarind', name: '타마린드 소다', icon: '🟤', color: '#9a5a2c', can: false },
  { id: 'beer', name: '맥주', icon: '🍺', color: '#e8b23a', can: false },
  { id: 'white_wine', name: '화이트 와인', icon: '🥂', color: '#cfe0a0', can: false, kind: 'wine' },
  { id: 'highball', name: '하이볼', icon: '🥃', color: '#7fc8e8', can: true },
  { id: 'cola', name: '콜라', icon: '🥤', color: '#c0392b', can: true },
  // Resort picks
  { id: 'coconut_water', name: '코코넛 워터', icon: '🥥', color: '#f6f1e2', can: true },
  { id: 'sugarcane', name: '사탕수수 주스', icon: '🎋', color: '#d8e59a', can: false },
  { id: 'pineapple', name: '파인애플 주스', icon: '🍍', color: '#ffe066', can: true },
  { id: 'passionfruit', name: '패션후르츠 에이드', icon: '💛', color: '#ffb52e', can: false },
  { id: 'watermelon', name: '수박 주스', icon: '🍉', color: '#ff5468', can: false },
];
export const ICEBOX_MAX = 8;
/** Stocked drinks, dropping ids from older drink lists that no longer exist. */
export const validDrinks = (ids: string[] | undefined, fallback: string[]) => (ids ?? fallback).filter(id => ICEBOX_DRINKS.some(d => d.id === id));
