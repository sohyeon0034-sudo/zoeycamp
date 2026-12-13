import React, { useEffect, useState } from 'react';
import { cookwareFor, KITCHEN_STYLES } from './RetreatModels';
import { GRAPE_GROW_TIME, RICE_GROW_TIME, WINE_TIME, SELL_PRICE } from './FarmPlus';
import { DEFAULT_ICEBOX } from './TravelProps';
import { ICEBOX_DRINKS, ICEBOX_MAX, validDrinks } from '../services/iceboxDrinks';
import { GameState } from '../types';
import { isShopVisible, openShop, productsFor } from '../services/wellnessShop';
import { CUP_RECIPES, RECIPES, RECIPE_GROUPS, RECIPE_GROUP, STARTER_PANTRY, INGREDIENT_NAMES, INGREDIENT_ICONS, GROW_TIME, FRUIT_GROW_TIME, PATCH_CROPS, FRUIT_TREES, SAUNA_SIZES } from '../services/retreatActivities';
import { SPREAD_MAX, activityForStation, completeActivity, currentRest, getStats, isBusy, knowledgeLevel, READS_PER_BOOK, SHELL_PANTRY_PRICE, NOMAD_JOBS, BUNGEO_FLAVORS, MAX_PHOTOS, FISH_LIST, EDIBLE_FISH, surfLevel, getShells, nearestTable, startActivity, CRAFT_GOODS, craftBonus } from '../services/timedActivities';

/** Shells per missing ingredient bought at the kitchen. */
const MARKET_PRICE = 2;
/** Grow time for every plantable plot. */
const PLOT_TIME: Record<string, number> = { vegetable_patch: 45000, fruit_tree: 60000, grape_vine: GRAPE_GROW_TIME, rice_paddy: RICE_GROW_TIME };

export default function RetreatActivities({ game, setGame, selectedId, onClose }: { game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; selectedId: string | null; onClose: () => void }) {
  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState('');
  const [menuGroup, setMenuGroup] = useState<string>('all');
  const [drinkPick, setDrinkPick] = useState<'tea' | 'coffee' | 'grape' | null>(null);
  const item = game.placedItems.find(i => i.id === selectedId);
  const pantry = game.pantry ?? STARTER_PANTRY;
  const job = game.cookingJob;
  const busy = isBusy(game);
  const activityJob = game.activityJob;
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!job || now < job.finishAt) return;
    const recipe = RECIPES.find(r => r.id === job.recipeId);
    setGame(prev => {
      if (!prev.cookingJob || prev.cookingJob.finishAt > Date.now()) return prev;
      return { ...prev, storyEvents: { ...prev.storyEvents, cooked: true }, cookingJob: null, meals: { ...prev.meals, [job.recipeId]: (prev.meals?.[job.recipeId] ?? 0) + 1 }, avatar: { ...prev.avatar, pose: 'IDLE' }, placedItems: prev.placedItems.map(i => i.id === job.stationId ? { ...i, itemState: { ...i.itemState, meal: job.recipeId } } : i) };
    });
    setNotice(`${recipe?.icon ?? '🍽️'} ${recipe?.name ?? '요리'} 완성! 주방에서 맛보세요.`);
  }, [now, job, setGame]);
  useEffect(() => {
    if (!activityJob || now < activityJob.finishAt) return;
    const roll = Math.random();
    const { message } = completeActivity(game, Date.now(), roll);
    setGame(prev => completeActivity(prev, Date.now(), roll).state);
    if (message) setNotice(message);
  }, [now, activityJob, game, setGame]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 4500); return () => clearTimeout(t); }, [notice]);

  // Tapping the finished dish on the kitchen counter: eat it, or throw it away (food waste costs 2 shells).
  const [mealTap, setMealTap] = useState<{ stationId: string; meal: string; fromKitchen?: boolean } | null>(null);
  // Tapping a kitchen with finished food on its counter asks "eat or throw away?" first; cooking is one button away.
  const counterMeal = item?.itemId === 'outdoor_kitchen' ? item.itemState?.meal as string | undefined : undefined;
  const [kitchenOpenFor, setKitchenOpenFor] = useState<string | null>(null);
  useEffect(() => {
    if (!item) { setKitchenOpenFor(null); return; }
    if (counterMeal && (game.meals?.[counterMeal] ?? 0) > 0 && kitchenOpenFor !== item.id) setMealTap({ stationId: item.id, meal: counterMeal, fromKitchen: true });
  }, [item?.id]);
  const holdKitchen = !!(mealTap?.fromKitchen && item && mealTap.stationId === item.id);
  useEffect(() => {
    const onTap = (e: Event) => setMealTap((e as CustomEvent).detail);
    window.addEventListener('zc-meal-tap', onTap);
    return () => window.removeEventListener('zc-meal-tap', onTap);
  }, []);
  /** After eating or discarding, take the dish off the counter if none of that meal is left. */
  const clearCounter = (g: GameState, stationId: string, meal: string): GameState => (g.meals?.[meal] ?? 0) > 0 ? g
    : { ...g, placedItems: g.placedItems.map(i => i.id === stationId ? { ...i, itemState: { ...i.itemState, meal: undefined } } : i) };
  const eatTapped = () => {
    if (!mealTap) return;
    const { stationId, meal } = mealTap;
    setGame(prev => {
      const kitchen = prev.placedItems.find(i => i.id === stationId);
      if (!kitchen) return prev;
      const table = nearestTable(prev, kitchen.position) ?? kitchen;
      const next = startActivity(prev, 'eat', meal, table.id);
      return next === prev ? prev : clearCounter(next, stationId, meal);
    });
    if (mealTap.fromKitchen) onClose();
    setMealTap(null);
  };
  /** Carry the dish to the nearest table and add it to the spread there (up to SPREAD_MAX dishes). */
  const serveTapped = () => {
    if (!mealTap) return;
    const { stationId, meal } = mealTap;
    let served = false;
    setGame(prev => {
      const kitchen = prev.placedItems.find(i => i.id === stationId);
      const table = kitchen && nearestTable(prev, kitchen.position);
      const spread: string[] = table?.itemState?.spread ?? [];
      if (!table || spread.length >= SPREAD_MAX || (prev.meals?.[meal] ?? 0) < 1) return prev;
      served = true;
      const moved = { ...prev, meals: { ...prev.meals, [meal]: prev.meals![meal] - 1 }, placedItems: prev.placedItems.map(i => i.id === table.id ? { ...i, itemState: { ...i.itemState, spread: [...spread, meal] } } : i) };
      return clearCounter(moved, stationId, meal);
    });
    setNotice(`🍽️ ${tappedRecipe?.name ?? '요리'}을(를) 상에 차렸어요 · 테이블을 누르면 한상 같이 먹어요`);
    if (mealTap.fromKitchen) onClose();
    setMealTap(null);
  };
  const discardTapped = () => {
    if (!mealTap) return;
    const { stationId, meal } = mealTap;
    setGame(prev => clearCounter({ ...prev, shells: Math.max(0, getShells(prev) - 2), meals: { ...prev.meals, [meal]: Math.max(0, (prev.meals?.[meal] ?? 0) - 1) } }, stationId, meal));
    setNotice('🗑️ 음식물 쓰레기가 생겼어요 · 🐚 -2');
    if (mealTap.fromKitchen) onClose();
    setMealTap(null);
  };

  useEffect(() => {
    const ripe = (i: { itemId: string; itemState?: any }, t: number) => !!PLOT_TIME[i.itemId] && i.itemState?.plantedAt && t - i.itemState.plantedAt >= (i.itemId === 'fruit_tree' ? FRUIT_GROW_TIME : i.itemId === 'vegetable_patch' ? GROW_TIME : PLOT_TIME[i.itemId]);
    if (!game.placedItems.some(i => ripe(i, now) && !i.itemState.grown)) return;
    setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(i => ripe(i, Date.now()) ? { ...i, itemState: { ...i.itemState, grown: true } } : i) }));
  }, [now, game.placedItems, setGame]);

  const plant = (crop: string) => setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(i => i.id === selectedId ? { ...i, itemState: { ...i.itemState, crop, grown: false, plantedAt: Date.now() } } : i) }));
  const harvest = () => setGame(prev => {
    const plot = prev.placedItems.find(i => i.id === selectedId);
    const fruit = plot?.itemId === 'fruit_tree';
    if (!plot?.itemState?.plantedAt || Date.now() - plot.itemState.plantedAt < (fruit ? FRUIT_GROW_TIME : GROW_TIME)) return prev;
    const crop = plot.itemState.crop;
    return { ...prev, pantry: { ...(prev.pantry ?? STARTER_PANTRY), [crop]: ((prev.pantry ?? STARTER_PANTRY)[crop] ?? 0) + (fruit ? 3 : 2) }, placedItems: prev.placedItems.map(i => i.id === selectedId ? { ...i, itemState: { ...i.itemState, plantedAt: null } } : i) };
  });
  const cook = (recipe: typeof RECIPES[number]) => {
    if (!item) return;
    const station = item;
    setGame(prev => {
      const stock = { ...(prev.pantry ?? STARTER_PANTRY) };
      if (prev.cookingJob || prev.activityJob || Object.entries(recipe.needs).some(([key, n]) => (stock[key] ?? 0) < n)) return prev;
      Object.entries(recipe.needs).forEach(([key, n]) => { stock[key] -= n; });
      const a = station.rotation[1];
      // Stand at the cutting board for no-heat dishes, at the front burner otherwise.
      const lx = cookwareFor(recipe.id) === 'board' ? -0.55 : 0.45;
      const startedAt = Date.now();
      return { ...prev, pantry: stock, cameraMode: 'ISLAND', cookingJob: { recipeId: recipe.id, stationId: station.id, startedAt, finishAt: startedAt + recipe.seconds * 1000 }, avatar: { ...prev.avatar, pose: 'COOK', position: [station.position[0] + Math.sin(a) * 0.7 + Math.cos(a) * lx, 0, station.position[2] + Math.cos(a) * 0.7 - Math.sin(a) * lx], rotation: [0, a + Math.PI, 0] } };
    });
    onClose();
  };
  // Tables host meals but have no menu of their own.
  const station = item && item.itemId !== 'outdoor_kitchen' ? activityForStation(item.itemId) : undefined;
  const tableNearby = item ? !!nearestTable(game, item.position) : false;
  const rest = currentRest(game, now);
  const knowledge = knowledgeLevel(getStats(game).knowledge);
  const button = 'w-full rounded-xl bg-teal-800 text-white px-4 py-3 text-sm font-bold disabled:opacity-40';
  const tappedRecipe = mealTap ? RECIPES.find(r => r.id === mealTap.meal) : undefined;
  return <>
    {mealTap && <div className="absolute inset-0 z-40 bg-slate-900/25 flex items-center justify-center p-4" onClick={() => { if (mealTap.fromKitchen) onClose(); setMealTap(null); }}>
      <section role="dialog" aria-modal="true" aria-label="완성한 음식" className="bg-white rounded-3xl p-6 w-full max-w-xs shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-3"><h2 className="text-lg font-black text-[#191f28]">{tappedRecipe?.icon ?? '🍽️'} {tappedRecipe?.name ?? '완성한 음식'}</h2><button type="button" className="dialog-close" aria-label="닫기" onClick={() => { if (mealTap.fromKitchen) onClose(); setMealTap(null); }}>✕</button></div>
        <p className="text-xs text-slate-500 mb-4">{nearestTable(game, game.placedItems.find(i => i.id === mealTap.stationId)?.position ?? [0, 0, 0]) ? '가까운 테이블에 앉아 먹어요.' : '주방 앞에 앉아 먹어요.'} 버리면 음식물 쓰레기가 생겨 🐚 2개가 줄어요.</p>
        <div className="flex gap-2">
          <button type="button" disabled={busy} onClick={eatTapped} className="flex-1 rounded-2xl bg-[#191f28] text-white font-bold py-3 disabled:opacity-40">😋 먹기</button>
          <button type="button" onClick={discardTapped} className="flex-1 rounded-2xl bg-slate-200 text-slate-700 font-bold py-3">🗑️ 버리기 · 🐚 -2</button>
        </div>
        {(() => { const t = nearestTable(game, game.placedItems.find(i => i.id === mealTap.stationId)?.position ?? [0, 0, 0]); const n = (t?.itemState?.spread ?? []).length;
          return t ? <button type="button" disabled={n >= SPREAD_MAX} onClick={serveTapped} className="w-full mt-2 rounded-2xl bg-amber-400 text-amber-950 font-bold py-2.5 text-sm disabled:opacity-40">🍽️ 상에 차리기 {n > 0 ? `(지금 ${n}가지)` : ''}</button> : null; })()}
        {mealTap.fromKitchen && <button type="button" onClick={() => { setKitchenOpenFor(mealTap.stationId); setMealTap(null); }} className="w-full mt-2 rounded-2xl border border-[#e5e8eb] bg-white text-amber-800 font-bold py-2.5 text-sm">🍳 다른 요리 하기</button>}
      </section>
    </div>}
    {notice && <div role="status" aria-live="polite" className="toast-bottom bg-teal-900 text-white p-4 rounded-2xl text-sm shadow-xl">{notice}</div>}
    {item && !holdKitchen && <div className="absolute inset-0 z-30 bg-slate-900/25 flex items-center justify-center p-4" onClick={onClose}>
      <section role="dialog" aria-modal="true" aria-label={item.name} className="bg-white rounded-3xl p-6 w-full max-w-sm max-h-[80vh] overflow-y-auto shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-black text-[#191f28]">{item.icon} {item.name}</h2><button type="button" className="dialog-close" aria-label="닫기" onClick={onClose}>✕</button></div>
        {item.itemId === 'bicycle' && <div className="space-y-4"><p className="text-sm text-slate-600 leading-6">{item.itemId === 'bicycle' ? '해변을 따라 느긋하게 달려보세요. 땅을 누르거나 WASD·방향키로 이동하고, 아래 버튼으로 내릴 수 있어요.' : '매트 위에서 천천히 호흡하며 팔을 뻗고 몸을 풀어요. 요가 마치기 버튼이나 땅을 눌러 일어날 수 있어요.'}</p><button disabled={busy} className={button} onClick={() => {
          const riding = item.itemId === 'bicycle';
          setGame(prev => ({ ...prev, activeBikeId: riding ? item.id : null, cameraMode:'ISLAND', restingTentId:null, avatar: { ...prev.avatar, pose: riding ? 'RIDE' : 'YOGA', position:[...item.position],rotation:[...item.rotation] } })); onClose();
        }}>{item.itemId === 'bicycle' ? '🚲 자전거 타기' : '🧘 요가 시작하기'}</button></div>}
        {(item.itemId === 'grape_vine' || item.itemId === 'rice_paddy') && (() => {
          const grape = item.itemId === 'grape_vine', crop = grape ? 'grape' : 'rice', yieldN = 4, growTime = PLOT_TIME[item.itemId];
          const planted = item.itemState?.plantedAt, left = planted ? growTime - (now - planted) : 0, have = pantry[crop] ?? 0, price = SELL_PRICE[crop];
          return <div className="space-y-3">
            <p className="text-sm text-slate-600">{grape ? `포도 묘목은 무료예요. 덩굴이 정자를 타고 자라 ${growTime / 1000}초 뒤 송이가 보라색으로 익어요. 따서 팔거나, 오크통에 담가 와인을 만들 수 있어요.` : `모를 심고 물을 대요. ${growTime / 1000}초 뒤 벼가 노랗게 익으면 쌀 ${yieldN}개를 거둬요. 팔거나 주방에서 밥을 지어요.`}</p>
            {!planted ? <button className={button} onClick={() => setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(i => i.id === item.id ? { ...i, itemState: { ...i.itemState, crop, grown: false, plantedAt: Date.now() } } : i) }))}>{grape ? '🍇 포도 묘목 심기' : '🌱 모내기'}</button>
              : <><p role="status" className="text-sm text-[#333d4b]">{INGREDIENT_ICONS[crop]} {left <= 0 ? '수확할 수 있어요!' : `${Math.ceil(left / 1000)}초 후 수확`}</p>
                <button disabled={left > 0} className={button} onClick={() => setGame(prev => {
                  const plot = prev.placedItems.find(i => i.id === item.id);
                  if (!plot?.itemState?.plantedAt || Date.now() - plot.itemState.plantedAt < growTime) return prev;
                  return { ...prev, pantry: { ...(prev.pantry ?? STARTER_PANTRY), [crop]: ((prev.pantry ?? STARTER_PANTRY)[crop] ?? 0) + yieldN }, placedItems: prev.placedItems.map(i => i.id === item.id ? { ...i, itemState: { ...i.itemState, plantedAt: null } } : i) };
                })}>{grape ? '🧺 포도 네 송이 따기' : '🌾 벼 베기 · 쌀 4개'}</button></>}
            <div className="rounded-2xl bg-amber-50 border border-[#e5e8eb] p-3 flex items-center justify-between gap-2">
              <span className="text-xs text-amber-900">내 {INGREDIENT_NAMES[crop]}: {INGREDIENT_ICONS[crop]} {have}개 · 개당 🐚 {price}</span>
              <span className="flex gap-1.5">
                <button disabled={have < 1} className="rounded-full bg-white border border-amber-300 px-2.5 py-1 text-[11px] font-bold text-amber-800 disabled:opacity-40" onClick={() => setGame(prev => ((prev.pantry ?? {})[crop] ?? 0) < 1 ? prev : ({ ...prev, shells: getShells(prev) + price, pantry: { ...(prev.pantry ?? STARTER_PANTRY), [crop]: ((prev.pantry ?? STARTER_PANTRY)[crop] ?? 0) - 1 } }))}>1개 팔기</button>
                <button disabled={have < 1} className="rounded-full bg-[#2f9e6b] text-white px-2.5 py-1 text-[11px] font-bold disabled:opacity-40" onClick={() => setGame(prev => { const n = (prev.pantry ?? {})[crop] ?? 0; return n < 1 ? prev : ({ ...prev, shells: getShells(prev) + price * n, pantry: { ...(prev.pantry ?? STARTER_PANTRY), [crop]: 0 } }); })}>모두 팔기</button>
              </span>
            </div>
          </div>;
        })()}
        {item.itemId === 'wine_barrel' && (() => {
          const started = item.itemState?.wineAt as number | undefined, left = started ? WINE_TIME - (now - started) : 0, grapes = pantry.grape ?? 0, wine = pantry.wine ?? 0;
          return <div className="space-y-3">
            <p className="text-sm text-slate-600">포도 3송이를 으깨 오크통에 담가요. {WINE_TIME / 1000}초 동안 보글보글 숙성되면 와인 한 병이 완성돼요. 주방에서 한 잔 따르거나 🐚 {SELL_PRICE.wine}에 팔 수 있어요.</p>
            {!started ? <button disabled={grapes < 3} className={button} onClick={() => setGame(prev => ((prev.pantry ?? {}).grape ?? 0) < 3 ? prev : ({ ...prev, pantry: { ...(prev.pantry ?? STARTER_PANTRY), grape: ((prev.pantry ?? STARTER_PANTRY).grape ?? 0) - 3 }, placedItems: prev.placedItems.map(i => i.id === item.id ? { ...i, itemState: { ...i.itemState, wineAt: Date.now() } } : i) }))}>🍇 포도 3송이 담그기 (보유 {grapes})</button>
              : <><p role="status" className="text-sm text-purple-800">🍷 {left <= 0 ? '와인이 다 익었어요!' : `숙성 중… ${Math.ceil(left / 1000)}초 남음`}</p>
                <button disabled={left > 0} className={button} onClick={() => setGame(prev => ({ ...prev, pantry: { ...(prev.pantry ?? STARTER_PANTRY), wine: ((prev.pantry ?? STARTER_PANTRY).wine ?? 0) + 1 }, placedItems: prev.placedItems.map(i => i.id === item.id ? { ...i, itemState: { ...i.itemState, wineAt: null } } : i) }))}>🍾 와인 한 병 꺼내기</button></>}
            <div className="flex items-center justify-between text-xs text-slate-600"><span>내 와인 🍷 {wine}병</span>
              <button disabled={wine < 1} className="rounded-full bg-purple-600 text-white px-3 py-1 font-bold disabled:opacity-40" onClick={() => setGame(prev => ((prev.pantry ?? {}).wine ?? 0) < 1 ? prev : ({ ...prev, shells: getShells(prev) + SELL_PRICE.wine, pantry: { ...(prev.pantry ?? STARTER_PANTRY), wine: ((prev.pantry ?? STARTER_PANTRY).wine ?? 0) - 1 } }))}>한 병 팔기 · 🐚 {SELL_PRICE.wine}</button></div>
          </div>;
        })()}
        {(item.itemId === 'vegetable_patch' || item.itemId === 'fruit_tree') && (() => {
          const fruit = item.itemId === 'fruit_tree';
          const growTime = fruit ? FRUIT_GROW_TIME : GROW_TIME;
          const options = fruit ? FRUIT_TREES : PATCH_CROPS;
          const planted = item.itemState?.plantedAt;
          const left = planted ? growTime - (now - planted) : 0;
          return <div className="space-y-3">
            <p className="text-sm text-slate-600">{fruit ? `묘목은 무료예요. ${growTime / 1000}초 뒤 열매가 익으면 세 개씩 따요.` : `씨앗은 무료예요. 물을 주고 ${growTime / 1000}초 후 두 개씩 수확해요.`}</p>
            {!planted ? <div className="grid grid-cols-2 gap-2">{options.map(o => <button key={o.id} className="rounded-xl bg-teal-800 text-white px-3 py-3 text-sm font-bold" onClick={() => plant(o.id)}>{INGREDIENT_ICONS[o.id]} {INGREDIENT_NAMES[o.id]} {fruit ? '심기' : '심고 물 주기'}</button>)}</div>
              : <><p role="status" className="text-sm text-[#333d4b]">{INGREDIENT_ICONS[item.itemState.crop]} {INGREDIENT_NAMES[item.itemState.crop]} · {left <= 0 ? '수확할 수 있어요!' : `${Math.ceil(left / 1000)}초 후 수확`}</p><button disabled={left > 0} className={button} onClick={harvest}>🧺 {fruit ? '세' : '두'} 개 수확하기</button></>}
            <p className="text-xs text-slate-500">내 수확물: {options.map(o => `${INGREDIENT_ICONS[o.id]} ${pantry[o.id] ?? 0}`).join(' · ')}</p>
          </div>;
        })()}
        {item.itemId === 'outdoor_kitchen' && <div className="space-y-3">
          {/* Kitchen style picker */}
          <div className="flex gap-1.5">{KITCHEN_STYLES.map(st => { const on = (item.itemState?.kitchenStyle ?? 'island') === st.id;
            return <button key={st.id} type="button" onClick={() => setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(i => i.id === item.id ? { ...i, itemState: { ...i.itemState, kitchenStyle: st.id } } : i) }))}
              className={`flex-1 rounded-xl border px-1.5 py-2 text-center ${on ? 'border-teal-500 bg-teal-50' : 'border-slate-200 bg-white'}`}>
              <span className="block text-base">{st.icon}</span><span className="block text-[11px] font-bold text-slate-700">{st.name}</span><span className="block text-[9px] text-slate-400">{st.note}</span>
            </button>; })}</div>
          {/* Finished food: eat it right from the kitchen menu (tapping the tiny plate is hard on a phone). */}
          {Object.entries(game.meals ?? {}).filter(([, n]) => n > 0).length > 0 && <div className="rounded-2xl bg-amber-50 border border-[#e5e8eb] p-3">
            <p className="text-xs font-bold text-amber-800 mb-2">🍽️ 완성한 음식 · 눌러서 먹어요</p>
            <div className="flex flex-wrap gap-1.5">{Object.entries(game.meals ?? {}).filter(([, n]) => n > 0).map(([meal, n]) => {
              const r = RECIPES.find(x => x.id === meal);
              return <button key={meal} type="button" disabled={busy} onClick={() => { const stationId = item.id; onClose(); setMealTap({ stationId, meal }); }} className="rounded-xl bg-white border border-[#e5e8eb] px-2.5 py-1.5 text-xs font-bold text-amber-900 disabled:opacity-40">{r?.icon ?? '🍽️'} {r?.name ?? meal} ×{n} 먹기</button>;
            })}</div>
          </div>}
          <div className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1 sticky top-0 z-10 bg-white/95">{RECIPE_GROUPS.map(g => <button key={g.id} type="button" onClick={() => setMenuGroup(g.id)} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${menuGroup === g.id ? 'border-amber-400 bg-amber-100 text-amber-900' : 'border-slate-200 bg-white text-slate-600'}`}>{g.icon} {g.name}</button>)}</div>
          {(menuGroup === 'all' || menuGroup === 'drink') && <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setDrinkPick(drinkPick === 'tea' ? null : 'tea')} className={`rounded-xl border p-3 text-left ${drinkPick === 'tea' ? 'border-teal-400 bg-teal-50' : 'border-slate-200 bg-white'}`}><span className="block text-sm font-bold">🫖 차 끓이기</span><span className="block text-[11px] text-slate-500">눌러서 차 종류 고르기</span></button>
            <button type="button" onClick={() => setDrinkPick(drinkPick === 'coffee' ? null : 'coffee')} className={`rounded-xl border p-3 text-left ${drinkPick === 'coffee' ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white'}`}><span className="block text-sm font-bold">☕ 커피·초코 만들기</span><span className="block text-[11px] text-slate-500">눌러서 음료 고르기</span></button>
            <button type="button" onClick={() => setDrinkPick(drinkPick === 'grape' ? null : 'grape')} className={`col-span-2 rounded-xl border p-2.5 text-left ${drinkPick === 'grape' ? 'border-purple-400 bg-purple-50' : 'border-slate-200 bg-white'}`}><span className="text-sm font-bold">🍇 포도 주스 · 와인 한 잔</span><span className="text-[11px] text-slate-500"> · 포도나무와 오크통에서 만든 재료로</span></button>
            {drinkPick && <div className="col-span-2 flex flex-wrap gap-1.5">{RECIPES.filter(r => drinkPick === 'tea' ? r.id.startsWith('tea_') : drinkPick === 'grape' ? ['grape_juice', 'wine_glass'].includes(r.id) : ['drip', 'latte', 'hot_choco', 'iced_choco'].includes(r.id)).map(t => { const miss = Object.entries(t.needs).some(([k, n]) => (pantry[k] ?? 0) < n);
              const lack = Object.entries(t.needs).filter(([k, n]) => (pantry[k] ?? 0) < n).map(([k, n]) => [k, n - (pantry[k] ?? 0)] as [string, number]); const price = lack.reduce((s2, [, n]) => s2 + n * MARKET_PRICE, 0);
              return <span key={t.id} className="inline-flex items-center gap-1"><button type="button" disabled={busy || miss} onClick={() => cook(t)} className="rounded-full border border-teal-200 bg-white px-3 py-1.5 text-xs font-bold text-[#333d4b] disabled:opacity-40">{t.icon} {t.name}{miss && <span className="font-normal text-rose-500"> · {lack.map(([k]) => INGREDIENT_NAMES[k] ?? k).join('·')} 부족</span>}</button>
                {miss && <button type="button" disabled={getShells(game) < price} onClick={() => setGame(prev => getShells(prev) < price ? prev : ({ ...prev, shells: getShells(prev) - price, pantry: lack.reduce((pt, [k, n]) => ({ ...pt, [k]: (pt[k] ?? 0) + n }), { ...(prev.pantry ?? STARTER_PANTRY) }) }))} className="rounded-full bg-amber-50 border border-[#e5e8eb] px-2 py-1 text-[11px] font-bold text-amber-800 disabled:opacity-40">{lack.map(([k]) => INGREDIENT_ICONS[k]).join('')} 🐚{price}로 사기</button>}</span>; })}</div>}
          </div>}
          {RECIPES.filter(r => RECIPE_GROUP[r.id] !== 'drink' && (menuGroup === 'all' || (RECIPE_GROUP[r.id] ?? 'western') === menuGroup)).map(recipe => {
            const missing = Object.entries(recipe.needs).filter(([key, n]) => (pantry[key] ?? 0) < n);
            return <div key={recipe.id} className={`bg-white border p-3 rounded-xl ${missing.length ? 'border-slate-100' : 'border-[#e5e8eb]'}`}>
              <button disabled={busy || missing.length > 0} onClick={() => cook(recipe)} className="w-full text-left disabled:opacity-50">
                <span className="block text-sm font-bold">{recipe.icon} {recipe.name} · {recipe.seconds}초</span>
                <span className="text-xs text-slate-500">{Object.entries(recipe.needs).map(([key, n]) => `${INGREDIENT_ICONS[key] ?? ''}${INGREDIENT_NAMES[key]} ${pantry[key] ?? 0}/${n}`).join(' · ')}</span>
              </button>
              {/* Show exactly what is missing, with a quick way to buy it */}
              {missing.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{missing.map(([key, n]) => {
                const need = n - (pantry[key] ?? 0);
                const price = need * MARKET_PRICE;
                return <button key={key} disabled={getShells(game) < price} onClick={() => setGame(prev => getShells(prev) < price ? prev : ({ ...prev, shells: getShells(prev) - price, pantry: { ...(prev.pantry ?? STARTER_PANTRY), [key]: ((prev.pantry ?? STARTER_PANTRY)[key] ?? 0) + need } }))} className="rounded-full bg-amber-50 border border-[#e5e8eb] px-2.5 py-1 text-[11px] font-bold text-amber-800 disabled:opacity-40">
                  {INGREDIENT_ICONS[key]} {INGREDIENT_NAMES[key]} {need}개 부족 · 🐚 {price}로 사기
                </button>;
              })}</div>}
            </div>;
          })}
          <button className="text-xs text-[#4e5968] underline disabled:opacity-40 disabled:no-underline" disabled={getShells(game) < SHELL_PANTRY_PRICE} onClick={() => setGame(prev => getShells(prev) < SHELL_PANTRY_PRICE ? prev : ({ ...prev, shells: getShells(prev) - SHELL_PANTRY_PRICE, pantry: Object.fromEntries([...Object.entries(prev.pantry ?? {}), ...Object.entries(STARTER_PANTRY).map(([k, n]) => [k, Math.max(n, (prev.pantry ?? {})[k] ?? 0)])]) }))}>🐚 {SHELL_PANTRY_PRICE}개로 기본 재료 채우기 (보유 🐚 {getShells(game)})</button>
        </div>}
        {station && <div className="space-y-3">
          {station.id === 'snorkel' && <p className="text-sm leading-6 text-slate-600">물안경과 오리발을 챙겨 바다로 들어가요. 코스를 고르면 캐릭터가 직접 헤엄치고, 시간이 다 되면 만난 바다 친구가 도감에 기록돼요.</p>}
          {station.id === 'read' && <p className="text-sm leading-6 text-slate-600">책을 고르면 의자에 앉아 읽어요. 한 번 읽을 때마다 취미지수이 오르고, {READS_PER_BOOK}번 읽으면 완독 보너스를 받아요. · 취미지수 Lv.{knowledge.level}</p>}
          {station.id === 'yoga' && <p className="text-sm leading-6 text-slate-600">매트 위에서 10초 동안 세 가지 자세를 천천히 이어가요. 끝나면 휴식 게이지가 차요. · 지금 휴식 {Math.round(rest)}/100</p>}
          {isShopVisible() && productsFor(item.itemId)[0] && <button type="button" onClick={() => openShop(productsFor(item.itemId)[0].id)} className="mt-2 w-full rounded-2xl bg-amber-50 border border-[#e5e8eb] px-3 py-2 text-left text-xs text-amber-900">🛍️ 여기 어울리는 {productsFor(item.itemId)[0].name}, 진짜로도 있어요 <span className="underline">구경하기</span> <span className="text-[10px] text-amber-700">· 광고</span></button>}
          {station.id === 'work' && <p className="text-sm leading-6 text-slate-600">바다를 보며 원격으로 일하고 🐚 조개조각을 벌어요. 일하면 휴식이 줄어드니 지치면 온천·요가로 충전해요. · 휴식 {Math.round(rest)}/100 · 🐚 {getShells(game)}</p>}
          {station.id === 'mix' && <p className="text-sm leading-6 text-slate-600">텃밭 작물과 과일나무 열매로 그라데이션 칵테일을 만들어요. 캐릭터가 쉐이커를 흔들고, 시간이 다 되면 완성돼요.</p>}
          {station.id === 'nap' && <p className="text-sm leading-6 text-slate-600">야자수 사이 해먹에 누워 바람에 흔들리며 낮잠을 자요.</p>}
          {station.id === 'roast' && <p className="text-sm leading-6 text-slate-600">모닥불 앞에 앉아 마시멜로를 구워요. 욕심내면 가끔 타버려요!</p>}
          {station.id === 'sunset' && <p className="text-sm leading-6 text-slate-600">벤치에 앉아 하늘이 물드는 걸 바라봐요. 날씨 버튼에서 노을 시간으로 바꾸면 할 수 있어요.</p>}
          {station.id === 'stars' && <p className="text-sm leading-6 text-slate-600">담요에 누워 별자리를 찾아요. 밤이나 새벽에만 별이 보여요.</p>}
          {station.id === 'fish' && <div className="space-y-2">
            <p className="text-sm leading-6 text-slate-600">데크 끝에 앉아 찌를 바라봐요. 두 번에 한 번쯤 입질이 와요. 잡은 물고기는 보관함에 들어가고, 주방으로 보내면 레몬 생선구이를 만들 수 있어요.</p>
            {Object.values(game.fishBox ?? {}).some(n => n > 0) && <div className="rounded-xl bg-sky-50 border border-sky-100 p-3">
              <p className="text-xs font-bold text-sky-900 mb-2">🪣 물고기 보관함</p>
              <ul className="space-y-1.5">{FISH_LIST.filter(f => (game.fishBox?.[f.id] ?? 0) > 0).map(f => <li key={f.id} className="flex items-center gap-2 text-xs">
                <span className="flex-1">{f.icon} {f.name} × {game.fishBox?.[f.id]}</span>
                {EDIBLE_FISH.includes(f.id) && <button className="rounded-full bg-white border border-[#e5e8eb] px-2.5 py-1 font-bold text-amber-800" onClick={() => setGame(prev => (prev.fishBox?.[f.id] ?? 0) < 1 ? prev : ({ ...prev, fishBox: { ...prev.fishBox, [f.id]: (prev.fishBox?.[f.id] ?? 0) - 1 }, pantry: { ...(prev.pantry ?? STARTER_PANTRY), ...(f.id === 'fish_tuna' ? { tuna: ((prev.pantry ?? STARTER_PANTRY).tuna ?? 0) + 2 } : { fish: ((prev.pantry ?? STARTER_PANTRY).fish ?? 0) + 1 }) } }))}>🍳 주방으로{f.id === 'fish_tuna' ? ' (참치 2)' : ''}</button>}
                <button className="rounded-full bg-white border border-sky-200 px-2.5 py-1 font-bold text-sky-800" onClick={() => { setGame(prev => (prev.fishBox?.[f.id] ?? 0) < 1 ? prev : ({ ...prev, fishBox: { ...prev.fishBox, [f.id]: (prev.fishBox?.[f.id] ?? 0) - 1 }, stats: { ...getStats(prev), rest: Math.min(100, currentRest(prev) + 2), restAt: Date.now() } })); setNotice(f.id === 'fish_boot' ? '👢 장화는 분리수거했어요' : `${f.icon} ${f.name}을(를) 바다로 놓아줬어요 · 휴식 +2`); }}>{f.id === 'fish_boot' ? '🗑️ 버리기' : '🌊 놓아주기'}</button>
              </li>)}</ul>
            </div>}
          </div>}
          {station.id === 'craft' && (() => {
            const bonus = craftBonus(game);
            const stock = CRAFT_GOODS.filter(g => (game.crafts?.[g.id] ?? 0) > 0);
            const total = stock.reduce((sum, g) => sum + (g.price + bonus) * (game.crafts?.[g.id] ?? 0), 0);
            const sell = (ids: string[]) => {
              let earned = 0, count = 0;
              setGame(prev => {
                const crafts = { ...prev.crafts };
                earned = 0; count = 0;
                ids.forEach(id => { const n = crafts[id] ?? 0; const g = CRAFT_GOODS.find(x => x.id === id); if (!g || n < 1) return; const k = ids.length === 1 ? 1 : n; crafts[id] = n - k; earned += (g.price + craftBonus(prev)) * k; count += k; });
                return { ...prev, crafts, shells: getShells(prev) + earned };
              });
              window.setTimeout(() => setNotice(`🧺 작은 플리마켓에서 ${count}개가 팔렸어요! 🐚 +${earned}`), 0);
            };
            return <div className="space-y-2">
              <p className="text-sm leading-6 text-slate-600">손바느질·뜨개·재봉틀로 소품을 만들어 플리마켓에 팔아요. 5개 만들 때마다 솜씨가 늘어 값이 1조각씩 올라요. · 솜씨 Lv.{bonus + 1} · 지금까지 {game.skills?.craft ?? 0}개</p>
              {stock.length > 0 && <div className="rounded-xl bg-rose-50 border border-rose-100 p-3">
                <p className="text-xs font-bold text-rose-900 mb-2">🧺 완성품 바구니</p>
                <ul className="space-y-1.5">{stock.map(g => <li key={g.id} className="flex items-center gap-2 text-xs">
                  <span className="flex-1">{g.icon} {g.name} × {game.crafts?.[g.id]}</span>
                  <button className="rounded-full bg-white border border-rose-200 px-2.5 py-1 font-bold text-rose-800" onClick={() => sell([g.id])}>🐚 {g.price + bonus}에 팔기</button>
                </li>)}</ul>
                {stock.length > 0 && <button className="mt-2 w-full rounded-full bg-rose-500 text-white px-3 py-2 text-xs font-bold" onClick={() => sell(stock.map(g => g.id))}>모두 팔기 · 🐚 +{total}</button>}
              </div>}
            </div>;
          })()}
          {station.id === 'surf' && <p className="text-sm leading-6 text-slate-600">보드를 들고 바다로! 탈수록 서핑 레벨이 올라 큰 파도도 잘 타요. · 서핑 Lv.{surfLevel(game)}</p>}
          {station.id === 'weave' && <p className="text-sm leading-6 text-slate-600">꽃을 한 송이씩 엮어 레이를 만들어요. 완성하면 바로 목에 걸어요.</p>}
          {station.id === 'bungeo' && <div className="space-y-2">
            <p className="text-sm leading-6 text-slate-600">틀에 반죽을 붓고 속을 넣어 뒤집어요. 3마리를 구우면 하나는 바로 먹고, 남은 건 아래에서 언제든 먹을 수 있어요.</p>
            {BUNGEO_FLAVORS.some(f => game.snacks?.[f.id]) && <div className="flex flex-wrap gap-1.5">{BUNGEO_FLAVORS.filter(f => game.snacks?.[f.id]).map(f => <button key={f.id} disabled={busy} onClick={() => { setGame(prev => startActivity(prev, 'snack', f.id, item.id)); onClose(); }} className="rounded-full bg-amber-50 border border-[#e5e8eb] px-3 py-1.5 text-xs font-bold text-amber-800 disabled:opacity-40">{f.icon} {f.name} × {game.snacks?.[f.id]} · 먹기</button>)}</div>}
          </div>}
          {station.id === 'volunteer' && <p className="text-sm leading-6 text-slate-600">섬과 바다를 돕는 봉사활동이에요. 마음도 따뜻해지고 🐚 조개조각도 받아요. · 지금까지 {game.skills?.volunteer ?? 0}번 함께했어요</p>}
          {station.id === 'uke' && <p className="text-sm leading-6 text-slate-600">의자에 앉아 우쿨렐레를 쳐요. 소리가 나니 음량을 확인해 주세요. 섬에 친구가 있으면 박수를 쳐주고 우정이 올라요.</p>}
          {station.id === 'photo' && <div className="space-y-2">
            <p className="text-sm leading-6 text-slate-600">아치 가운데 서서 포즈를 고르면 삼각대 카메라가 찰칵! 진짜 사진이 앨범에 저장돼요. 뒤에 트리나 장식을 두면 더 예뻐요.</p>
            {!!game.photos?.length && <div>
              <p className="font-bold text-sm mb-2">📷 앨범 · {game.photos.length}/{MAX_PHOTOS}</p>
              <div className="grid grid-cols-3 gap-2">{game.photos.map(ph => <figure key={ph.at} className="relative">
                <img src={ph.src} alt={`${new Date(ph.at).toLocaleString('ko-KR')}에 찍은 사진`} className="w-full rounded-lg shadow" />
                <div className="flex justify-between mt-1 text-[10px]">
                  <a href={ph.src} download={`zoeycamp-${ph.at}.jpg`} className="text-[#4e5968] underline">저장</a>
                  <button className="text-slate-400" onClick={() => setGame(prev => ({ ...prev, photos: (prev.photos ?? []).filter(x => x.at !== ph.at) }))}>지우기</button>
                </div>
              </figure>)}</div>
              {game.photos.length >= MAX_PHOTOS && <p className="text-[11px] text-slate-500 mt-1">앨범이 가득 차면 가장 오래된 사진부터 넘어가요.</p>}
            </div>}
          </div>}
          {station.id === 'meditate' && <p className="text-sm leading-6 text-slate-600">싱잉볼을 울리고 가부좌로 앉아 30초 동안 천천히 호흡해요.</p>}
          {station.id === 'letter' && <div className="space-y-2">
            <p className="text-sm leading-6 text-slate-600">오늘 있었던 좋은 일 한 가지를 적어 유리병에 담아 바다로 띄워요.</p>
            <label htmlFor="letter-text" className="sr-only">편지 내용</label>
            <textarea id="letter-text" maxLength={80} rows={2} value={game.letterDraft ?? ''} onChange={e => { const text = e.target.value; setGame(prev => ({ ...prev, letterDraft: text })); }} placeholder="예) 노을이 정말 예뻤다." className="w-full rounded-xl border border-sky-100 bg-white p-3 text-sm" />
            {!!game.letters?.length && <details className="text-xs text-slate-500"><summary className="cursor-pointer">띄워 보낸 편지 {game.letters.length}통</summary><ul className="mt-2 space-y-1">{game.letters.slice(0, 8).map(l => <li key={l.at}>💌 {l.text}</li>)}</ul></details>}
          </div>}
          {station.id === 'soak' && item.itemId === 'nordic_sauna' && <div className="flex items-center gap-2 mb-2" role="group" aria-label="사우나 크기">
            <span className="text-xs font-bold text-slate-500">크기</span>
            {SAUNA_SIZES.map(z => { const on = (item.itemState?.size ?? 'L') === z.id; return <button key={z.id} type="button" aria-pressed={on} onClick={() => setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(p => p.id === item.id ? { ...p, itemState: { ...p.itemState, size: z.id } } : p) }))} className={`w-9 h-8 rounded-full text-xs font-black ${on ? 'bg-[#191f28] text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{z.id}</button>; })}
          </div>}
          {station.id === 'soak' && <p className="text-sm leading-6 text-slate-600">{item.itemId === 'beach_pool' ? '바다와 수평선이 이어지는 인피니티 풀. 물에 몸을 담그고 파도 소리를 들어요.' : item.itemId === 'nordic_sauna' ? '따뜻한 나무 벤치와 돌난로, 은은한 수증기 속에서 쉬어요.' : item.itemId === 'sauna_barrel' ? '동그란 통나무 안에 열기가 고르게 퍼지는 북유럽식 배럴 사우나. 둥근 창으로 노을이 들어와요.' : item.itemId === 'sauna_smoke' ? '굴뚝 없이 장작 연기로 데운 핀란드 전통 스모크 사우나. 은은한 훈연 향이 배어 있어요.' : item.itemId === 'sauna_sento' ? '네온 간판이 반짝이는 레트로 동네 목욕탕. 사우나 TV를 보며 땀 빼고, 냉탕에 풍덩, 바깥 의자에서 바람 쐬며 정돈해요.' : item.itemId === 'sauna_kiln' ? '참숯 열기로 데운 둥근 흙가마. 마대 위에 누워 지지고, 나와서 구운 계란과 식혜 한 잔.' : item.itemId === 'blue_lagoon' ? '검은 용암석에 둘러싸인 우윳빛 하늘색 온천. 실리카 머드 팩도 해봐요.' : item.itemId === 'onsen_hinoki' ? '은은한 편백 향이 나는 네모난 나무 욕조. 대나무 관에서 졸졸 물이 흘러요.' : item.itemId === 'onsen_rock_pool' ? '커다란 바위 사이 노천탕. 돌 폭포 소리와 석등 불빛이 함께해요.' : item.itemId === 'onsen_milky' ? '피부가 매끈해지는 우윳빛 유황 온천이에요.' : item.itemId === 'onsen_yuzu' ? '동동 뜬 유자 향에 기분까지 상큼해지는 나무통 목욕.' : item.itemId === 'onsen_greentea' ? '은은한 말차빛 물에 찻잎이 동동. 쌉싸름한 녹차 향이 피어올라요.' : item.itemId === 'onsen_sakura' ? '연분홍 물 위로 벚꽃잎이 살랑살랑 떠다녀요.' : item.itemId === 'onsen_lavender' ? '보랏빛 물과 라벤더 줄기. 향기에 마음이 차분해져요.' : item.itemId === 'onsen_rose' ? '장미 꽃잎이 가득한 우윳빛 탕, 옆에는 작은 캔들까지.' : item.itemId === 'onsen_foot' ? '벤치에 앉아 발만 담그는 족욕. 가볍게 쉬기 좋아요.' : '둥근 자연석과 따뜻한 노천탕. 물소리를 들으며 느긋하게 쉬어요.'} 한 번 쉴 때마다 휴식 게이지가 차올라요. · 지금 휴식 {Math.round(rest)}/100</p>}
          {isShopVisible() && productsFor(item.itemId)[0] && <button type="button" onClick={() => openShop(productsFor(item.itemId)[0].id)} className="mt-2 w-full rounded-2xl bg-amber-50 border border-[#e5e8eb] px-3 py-2 text-left text-xs text-amber-900">🛍️ 여기 어울리는 {productsFor(item.itemId)[0].name}, 진짜로도 있어요 <span className="underline">구경하기</span> <span className="text-[10px] text-amber-700">· 광고</span></button>}
          {station.id === 'work' && (() => {
            const job = NOMAD_JOBS.find(j => j.id === game.nomadJob);
            if (!job) return <div className="space-y-2">
              <p className="text-sm font-bold text-[#191f28]">먼저 나의 직무를 골라요</p>
              <div className="grid grid-cols-2 gap-2">{NOMAD_JOBS.map(j => <button key={j.id} onClick={() => setGame(prev => ({ ...prev, nomadJob: j.id }))} className="text-left rounded-xl bg-white border border-sky-100 p-3 hover:border-teal-400"><span className="block text-lg">{j.icon}</span><span className="block text-xs font-bold text-[#191f28]">{j.name}</span><span className="block text-[10px] text-slate-500 leading-4 mt-0.5">{j.vibe}</span></button>)}</div>
            </div>;
            return <div className="flex items-center justify-between rounded-xl bg-[#f2f4f6] px-3 py-2"><span className="text-sm font-bold text-[#191f28]">{job.icon} {job.name}</span><button className="text-xs text-[#4e5968] underline" onClick={() => setGame(prev => ({ ...prev, nomadJob: undefined }))}>직무 바꾸기</button></div>;
          })()}
          {station.id === 'icebox' && (() => { const stocked: string[] = validDrinks(item.itemState?.drinks as string[] | undefined, DEFAULT_ICEBOX);
            const toggle = (id: string) => setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(i => { if (i.id !== item.id) return i; const cur: string[] = validDrinks(i.itemState?.drinks as string[] | undefined, DEFAULT_ICEBOX); const next = cur.includes(id) ? cur.filter(x => x !== id) : cur.length >= ICEBOX_MAX ? cur : [...cur, id]; return { ...i, itemState: { ...i.itemState, drinks: next } }; }) }));
            return <div className="rounded-xl bg-sky-50 border border-sky-100 p-3">
              <p className="text-xs font-bold text-sky-900 mb-2">🧊 아이스박스에 넣을 음료 ({stocked.length}/{ICEBOX_MAX})</p>
              <div className="flex flex-wrap gap-1.5">{ICEBOX_DRINKS.map(d => <button key={d.id} type="button" onClick={() => toggle(d.id)} className={`rounded-full border px-2.5 py-1 text-xs font-bold ${stocked.includes(d.id) ? 'border-sky-400 bg-white text-sky-800' : 'border-slate-200 bg-white/60 text-slate-400'}`}>{d.icon} {d.name}</button>)}</div>
            </div>; })()}
          {station.courses.filter(course => (!course.onlyAt || course.onlyAt.includes(item.itemId)) && (station.id !== 'work' || course.tag === game.nomadJob) && (station.id !== 'icebox' || validDrinks(item.itemState?.drinks as string[] | undefined, DEFAULT_ICEBOX).includes(course.id))).map(course => {
            const reads = game.bookProgress?.[course.id] ?? 0;
            return <button key={course.id} disabled={busy || (!!course.onlyTimes && !course.onlyTimes.includes(game.time)) || (course.restCost ?? 0) > rest || Object.entries(course.needs ?? {}).some(([k, n]) => (pantry[k] ?? 0) < n)} onClick={() => { setGame(prev => startActivity(prev, station.id, course.id, item.id)); onClose(); }} className="w-full text-left bg-white border border-sky-100 p-3 rounded-xl disabled:opacity-40">
              <span className="block text-sm font-bold text-[#191f28]">{course.icon} {course.tag && station.id !== 'work' && <span className="text-[10px] font-bold text-sky-700 bg-sky-50 rounded px-1 mr-1">{course.tag}</span>}{course.name} · {course.seconds}초</span>
              {course.gradient && <span className="block h-2.5 rounded-full my-1.5" style={{ background: `linear-gradient(90deg, ${course.gradient.join(', ')})` }} aria-hidden="true" />}
              <span className="desc-text text-slate-500">{course.description}{(course.restCost ?? 0) > rest ? ' · 너무 지쳤어요. 먼저 쉬어요' : ''}{course.onlyTimes && !course.onlyTimes.includes(game.time) ? ' · 지금은 할 수 없는 시간이에요' : ''}</span>
              {course.needs && <span className="block text-xs text-slate-500 mt-1">{Object.entries(course.needs).map(([k, n]) => `${INGREDIENT_ICONS[k]} ${INGREDIENT_NAMES[k]} ${pantry[k] ?? 0}/${n}`).join(' · ')}</span>}
              {station.id === 'read' && <span className="flex items-center gap-1 mt-2" aria-label={`${reads}/${READS_PER_BOOK} 읽음`}>{Array.from({ length: READS_PER_BOOK }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < reads ? 'bg-amber-400' : 'bg-slate-200'}`} />)}<span className="text-[10px] text-slate-500 ml-1">{reads >= READS_PER_BOOK ? '완독 ✓' : `${reads}/${READS_PER_BOOK}`}</span></span>}
            </button>;
          })}
          {station.id === 'read' && <button type="button" className="mt-add" style={{ marginTop: 4 }} onClick={() => window.dispatchEvent(new CustomEvent('zc-taste-open', { detail: 'books' }))}>📚 내 책 꽂기 (표지 사진 올리기)</button>}
          {busy && <p className="text-xs text-amber-700">지금 하고 있는 일을 마치거나 취소한 뒤 시작할 수 있어요.</p>}
          {station.id === 'mix' && <div className="border-t pt-3"><p className="font-bold text-sm mb-2">완성한 칵테일</p>{station.courses.map(c => <button key={c.id} disabled={busy || !(game.drinks?.[c.id])} onClick={() => { setGame(prev => startActivity(prev, 'sip', c.id, item.id)); onClose(); }} className="flex items-center gap-2 text-sm py-1 disabled:opacity-30"><span className="inline-block w-3 h-5 rounded-sm" style={{ background: `linear-gradient(180deg, ${(c.gradient ?? []).join(', ')})` }} />{c.name} × {game.drinks?.[c.id] ?? 0} · 바에 앉아 마시기</button>)}</div>}
          {station.collection && <div className="border-t pt-3">
            <p className="font-bold text-sm mb-2">{station.collectionName} · {station.collection.filter(c => game.seaFinds?.[c.id]).length}/{station.collection.length}</p>
            <ul className="grid grid-cols-4 gap-2">{station.collection.map(c => { const n = game.seaFinds?.[c.id] ?? 0; return <li key={c.id} title={n ? `${c.name} · ${c.note}` : '아직 만나지 못했어요'} className={`rounded-xl p-2 text-center ${n ? 'bg-sky-50' : 'bg-slate-100'}`}><span className="block text-xl" style={n ? undefined : { filter: 'grayscale(1)', opacity: 0.35 }}>{n ? c.icon : '❔'}</span><span className="block text-[10px] leading-3 mt-1 text-slate-600">{n ? `${c.name} ×${n}` : '???'}</span></li>; })}</ul>
          </div>}
        </div>}
      </section>
    </div>}
  </>;
}
