import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { GameState } from '../types';
import { IngredientImg, ingredientSrc } from './IngredientImg';
import { INGREDIENT_ICONS, INGREDIENT_NAMES, RECIPES, STARTER_PANTRY } from '../services/retreatActivities';
import { getShells, TIMED_ACTIVITIES } from '../services/timedActivities';

/** The character's bag: ingredients, cooked dishes waiting to be eaten, and sea / beach finds. */
export default function BagSheet({ game, open, onClose }: { game: GameState; open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<'food' | 'meals' | 'finds'>('food');
  const finds = useMemo(() => {
    const all = new Map<string, { name: string; icon: string }>();
    TIMED_ACTIVITIES.forEach(a => a.collection?.forEach(c => all.set(c.id, { name: c.name, icon: c.icon })));
    return Object.entries(game.seaFinds ?? {}).filter(([, n]) => n > 0).map(([id, n]) => ({ id, n, ...(all.get(id) ?? { name: id, icon: '✨' }) }));
  }, [game.seaFinds]);
  if (!open) return null;
  const pantry = Object.entries(game.pantry ?? STARTER_PANTRY).filter(([, n]) => n > 0);
  const meals = Object.entries(game.meals ?? {}).filter(([, n]) => n > 0).map(([id, n]) => { const r = RECIPES.find(x => x.id === id); return { id, n, name: r?.name ?? id, icon: r?.icon ?? '🍽️' }; });
  const list = tab === 'food' ? pantry.map(([id, n]) => ({ id, n, name: INGREDIENT_NAMES[id] ?? id, icon: INGREDIENT_ICONS[id] ?? '🥕' })) : tab === 'meals' ? meals : finds;
  return <div className="pd-backdrop" onClick={onClose}>
    <section className="pd-sheet" role="dialog" aria-modal="true" aria-label="가방" onClick={e => e.stopPropagation()}>
      <header className="pd-head"><h2>🎒 가방</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
      <p className="pd-sub">🐚 조개조각 <b>{getShells(game)}</b>개 · 📷 사진 <b>{game.photos?.length ?? 0}</b>장</p>
      <button type="button" className="bag-pod" onClick={() => { onClose(); window.dispatchEvent(new CustomEvent('zc-taste-open', { detail: 'playlist' })); }}>
        <span className="pod-body" aria-hidden="true"><i style={game.nowPlaying?.cover ? { backgroundImage: `url(${game.nowPlaying.cover})` } : undefined} /><b /></span>
        <span><strong>🎵 조개팟 MP3</strong><small>{game.nowPlaying ? `♪ ${game.nowPlaying.title}${game.nowPlaying.artist ? ` · ${game.nowPlaying.artist}` : ''}` : `내 플레이리스트 ${game.myPlaylist?.length ?? 0}곡 · 눌러서 열기`}</small></span>
      </button>
      <div className="bag-tabs" role="tablist" aria-label="가방 칸">
        {([['food', '재료'], ['meals', '요리'], ['finds', '수집품']] as const).map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {list.length ? <div className="bag-grid">{list.map(x => <div key={x.id} className="bag-cell" title={x.name}>{tab === 'food' && ingredientSrc(x.id) ? <IngredientImg id={x.id} size={40} /> : <span aria-hidden="true">{x.icon}</span>}<small>{x.name}</small><b>×{x.n}</b></div>)}</div>
        : <p className="bag-empty">{tab === 'meals' ? '아직 만든 요리가 없어요. 주방에서 요리해 보세요!' : tab === 'finds' ? '해변이나 바다에서 찾은 것들이 여기 모여요.' : '재료가 비었어요.'}</p>}
    </section>
  </div>;
}
