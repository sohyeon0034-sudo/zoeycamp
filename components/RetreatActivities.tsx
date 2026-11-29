import React, { useEffect, useState } from 'react';
import { GameState } from '../types';
import { RECIPES, STARTER_PANTRY, INGREDIENT_NAMES, GROW_TIME } from '../services/retreatActivities';

export default function RetreatActivities({ game, setGame, selectedId, onClose }: { game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; selectedId: string | null; onClose: () => void }) {
  const [now, setNow] = useState(Date.now());
  const [notice, setNotice] = useState('');
  const item = game.placedItems.find(i => i.id === selectedId);
  const pantry = game.pantry ?? STARTER_PANTRY;
  const job = game.cookingJob;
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
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 4500); return () => clearTimeout(t); }, [notice]);

  useEffect(() => {
    if (!game.placedItems.some(i => i.itemId === 'vegetable_patch' && i.itemState?.plantedAt && !i.itemState.grown && now - i.itemState.plantedAt >= GROW_TIME)) return;
    setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(i => i.itemId === 'vegetable_patch' && i.itemState?.plantedAt && Date.now() - i.itemState.plantedAt >= GROW_TIME ? { ...i, itemState: { ...i.itemState, grown: true } } : i) }));
  }, [now, game.placedItems, setGame]);

  const plant = (crop: string) => setGame(prev => ({ ...prev, placedItems: prev.placedItems.map(i => i.id === selectedId ? { ...i, itemState: { ...i.itemState, crop, grown: false, plantedAt: Date.now() } } : i) }));
  const harvest = () => setGame(prev => {
    const plot = prev.placedItems.find(i => i.id === selectedId);
    if (!plot?.itemState?.plantedAt || Date.now() - plot.itemState.plantedAt < GROW_TIME) return prev;
    const crop = plot.itemState.crop;
    return { ...prev, pantry: { ...(prev.pantry ?? STARTER_PANTRY), [crop]: ((prev.pantry ?? STARTER_PANTRY)[crop] ?? 0) + 2 }, placedItems: prev.placedItems.map(i => i.id === selectedId ? { ...i, itemState: { ...i.itemState, plantedAt: null } } : i) };
  });
  const cook = (recipe: typeof RECIPES[number]) => {
    if (!item) return;
    const station = item;
    setGame(prev => {
      const stock = { ...(prev.pantry ?? STARTER_PANTRY) };
      if (prev.cookingJob || Object.entries(recipe.needs).some(([key, n]) => (stock[key] ?? 0) < n)) return prev;
      Object.entries(recipe.needs).forEach(([key, n]) => { stock[key] -= n; });
      const a = station.rotation[1];
      const startedAt = Date.now();
      return { ...prev, pantry: stock, cameraMode: 'ISLAND', cookingJob: { recipeId: recipe.id, stationId: station.id, startedAt, finishAt: startedAt + recipe.seconds * 1000 }, avatar: { ...prev.avatar, pose: 'COOK', position: [station.position[0] + Math.sin(a) * 0.78, 0, station.position[2] + Math.cos(a) * 0.78], rotation: [0, a + Math.PI, 0] } };
    });
    onClose();
  };
  const rest = () => {
    if (!item || job) return;
    setGame(prev => ({ ...prev, cameraMode: 'ISLAND', avatar: { ...prev.avatar, pose: 'SIT', position: [item.position[0], item.itemId === 'nordic_sauna' ? 0.22 : -0.1, item.position[2]] } }));
    setNotice(item.itemId === 'nordic_sauna' ? '🧖 따뜻한 나무 향 속에서 잠시 쉬어요. 땅을 누르면 나올 수 있어요.' : '♨️ 따뜻한 물에 몸을 맡겨요. 땅을 누르면 나올 수 있어요.');
    onClose();
  };
  const button = 'w-full rounded-xl bg-teal-800 text-white px-4 py-3 text-sm font-bold disabled:opacity-40';
  return <>
    {notice && <div role="status" className="absolute top-24 left-1/2 -translate-x-1/2 z-40 w-[min(90vw,380px)] bg-teal-900 text-white p-4 rounded-2xl text-sm shadow-xl">{notice}</div>}
    {item && <div className="absolute inset-0 z-30 bg-slate-900/25 flex items-center justify-center p-4" onClick={onClose}>
      <section role="dialog" aria-modal="true" aria-label={item.name} className="bg-[#fffaf0] rounded-3xl p-6 w-full max-w-sm max-h-[80vh] overflow-y-auto shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4"><h2 className="text-lg font-black text-teal-900">{item.icon} {item.name}</h2><button aria-label="닫기" onClick={onClose}>✕</button></div>
        {['bicycle','yoga_mat'].includes(item.itemId) && <div className="space-y-4"><p className="text-sm text-slate-600 leading-6">{item.itemId === 'bicycle' ? '해변을 따라 느긋하게 달려보세요. 땅을 누르거나 WASD·방향키로 이동하고, 아래 버튼으로 내릴 수 있어요.' : '매트 위에서 천천히 호흡하며 팔을 뻗고 몸을 풀어요. 요가 마치기 버튼이나 땅을 눌러 일어날 수 있어요.'}</p><button disabled={!!job} className={button} onClick={() => {
          const riding = item.itemId === 'bicycle';
          setGame(prev => ({ ...prev, activeBikeId: riding ? item.id : null, cameraMode:'ISLAND', restingTentId:null, avatar: { ...prev.avatar, pose: riding ? 'RIDE' : 'YOGA', position:[...item.position],rotation:[...item.rotation] } })); onClose();
        }}>{item.itemId === 'bicycle' ? '🚲 자전거 타기' : '🧘 요가 시작하기'}</button></div>}
        {item.itemId === 'vegetable_patch' && <div className="space-y-3">
          <p className="text-sm text-slate-600">씨앗은 무료예요. 물을 주고 45초 후 두 개씩 수확해요.</p>
          {!item.itemState?.plantedAt ? <><button className={button} onClick={() => plant('tomato')}>🍅 토마토 심고 물 주기</button><button className={button} onClick={() => plant('asparagus')}>🌿 아스파라거스 심고 물 주기</button></> : <><p role="status" className="text-sm text-teal-800">{INGREDIENT_NAMES[item.itemState.crop]} · {now - item.itemState.plantedAt >= GROW_TIME ? '수확할 수 있어요!' : `${Math.ceil((GROW_TIME - (now - item.itemState.plantedAt)) / 1000)}초 후 수확`}</p><button disabled={now - item.itemState.plantedAt < GROW_TIME} className={button} onClick={harvest}>🧺 두 개 수확하기</button></>}
          <p className="text-xs text-slate-500">내 수확물: 🍅 {pantry.tomato ?? 0} · 🌿 {pantry.asparagus ?? 0}</p>
        </div>}
        {item.itemId === 'outdoor_kitchen' && <div className="space-y-3">
          <p className="text-xs text-slate-500">처음에는 재료가 조금 준비돼 있어요. 채소는 텃밭에서, 기본 재료는 무료로 채울 수 있어요.</p>
          {RECIPES.map(recipe => <button key={recipe.id} disabled={!!job || Object.entries(recipe.needs).some(([key,n]) => (pantry[key] ?? 0) < n)} onClick={() => cook(recipe)} className="w-full text-left bg-white border border-amber-100 p-3 rounded-xl disabled:opacity-40">
            <span className="block text-sm font-bold">{recipe.icon} {recipe.name} · {recipe.seconds}초</span>
            <span className="text-xs text-slate-500">{Object.entries(recipe.needs).map(([key,n]) => `${INGREDIENT_NAMES[key]} ${pantry[key] ?? 0}/${n}`).join(' · ')}</span>
          </button>)}
          <button className="text-xs text-teal-700 underline" onClick={() => setGame(prev => ({ ...prev, pantry: { ...(prev.pantry ?? STARTER_PANTRY), pasta: 3, egg: 4, rice: 4, beans: 3 } }))}>기본 재료 무료로 채우기</button>
          <div className="border-t pt-3"><p className="font-bold text-sm mb-2">완성한 음식</p>{RECIPES.map(r => <button key={r.id} disabled={!(game.meals?.[r.id])} onClick={() => { setGame(prev => ({ ...prev, storyEvents: { ...prev.storyEvents, ...(r.id === 'drip' ? { coffee: true } : { dinner: true }) }, meals: { ...prev.meals, [r.id]: Math.max(0, (prev.meals?.[r.id] ?? 0) - 1) } })); setNotice(`${r.icon} 천천히 맛있게 즐겼어요.`); }} className="block text-sm py-1 disabled:opacity-30">{r.icon} {r.name} × {game.meals?.[r.id] ?? 0} · 먹기</button>)}</div>
        </div>}
        {['nordic_sauna','japanese_onsen'].includes(item.itemId) && <div className="space-y-4"><p className="text-sm leading-6 text-slate-600">{item.itemId === 'nordic_sauna' ? '따뜻한 나무 벤치와 돌난로, 은은한 수증기 속에서 휴식을 취해요.' : '둥근 자연석과 따뜻한 노천탕. 물소리를 상상하며 느긋하게 쉬어요.'}</p><button disabled={!!job} className={button} onClick={rest}>잠시 들어가 쉬기</button></div>}
      </section>
    </div>}
  </>;
}
