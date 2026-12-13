import React, { useEffect, useMemo, useState } from 'react';
import { TEAS } from '../services/tea';
import { GameState } from '../types';
import { addRest, eatSpread, findActivity, getShells, inFront, isBusy, startActivity } from '../services/timedActivities';
import { RECIPES } from '../services/retreatActivities';
import { ICEBOX_DRINKS } from '../services/iceboxDrinks';
import { COOKERS, CookerId, findBroth, HUOGUO_BROTHS, EOMUK_BROTH, findFilling, KIMBAP_FILLINGS, KIMBAP_MAX_FILLINGS, KIMBAP_RECIPES, KIMBAP_ROLL_MS, KIMBAP_SLICES, kimbapRecipe, kimbapSlicePoints, findIngredient, mixSauce, pieceState, PieceState, SAUCE_BASES, TABLE_INGREDIENTS, TableCookSession } from '../services/tableCook';

/**
 * Table cooking UI. Tapping a picnic table opens a cooker picker; once seated, a bottom sheet runs the
 * little tycoon loop: add ingredients (meat costs shells), flip meat when it asks, eat things at their
 * best for taste points, toss burnt bits, and mix a dipping sauce that boosts the foods it suits.
 */

const STATE_LABEL: Record<PieceState, string> = { raw: '굽는 중', cooking: '익는 중', flip: '뒤집어!', ready: '다 익었어요', soft: '푹 익음', burnt: '탔어요' };
const STATE_STYLE: Record<PieceState, string> = {
  raw: 'bg-white border-slate-200 text-slate-500',
  cooking: 'bg-amber-50 border-[#e5e8eb] text-amber-700',
  flip: 'bg-orange-100 border-orange-400 text-orange-700 animate-pulse',
  ready: 'bg-emerald-50 border-emerald-400 text-emerald-700',
  soft: 'bg-sky-50 border-sky-300 text-sky-700',
  burnt: 'bg-stone-200 border-stone-400 text-stone-600',
};

export default function TableCookPanel({ game, setGame }: { game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>> }) {
  const session = game.tableCook ?? null;
  const [picker, setPicker] = useState<string | null>(null);
  const [tab, setTab] = useState<'food' | 'sauce'>('food');
  const [pop, setPop] = useState<{ text: string; key: number } | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const onTap = (e: Event) => { const id = (e as CustomEvent).detail?.tableId; if (id && !game.tableCook && !isBusy(game)) setPicker(id); };
    window.addEventListener('zc-table-tap', onTap);
    return () => window.removeEventListener('zc-table-tap', onTap);
  }, [game]);
  useEffect(() => {
    if (!session) return;
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, [!!session]);
  useEffect(() => { if (!pop) return; const t = window.setTimeout(() => setPop(null), 1400); return () => window.clearTimeout(t); }, [pop]);

  const say = (text: string) => setPop({ text, key: Date.now() });

  const start = (cooker: CookerId, broth?: string) => {
    const tableId = picker;
    setPicker(null);
    if (!tableId) return;
    setGame(prev => {
      const table = prev.placedItems.find(i => i.id === tableId);
      const eat = findActivity('eat');
      if (!table || !eat || isBusy(prev)) return prev;
      const seat = eat.placeAvatar(table);
      const tableCook: TableCookSession = { tableId, cooker, broth, kimbap: cooker === 'kimbap' ? { fillings: [], stage: 'fill', at: 0, slices: 0 } : undefined, pieces: [], nextUid: 1, sauceParts: [], score: 0, eaten: 0, combo: 0, startedAt: Date.now() };
      return { ...prev, tableCook, cameraMode: 'ISLAND', restingTentId: null, avatar: { ...prev.avatar, pose: 'EAT', position: seat.position, rotation: seat.rotation } };
    });
    setTab('food');
  };

  const cooker = session ? COOKERS.find(c => c.id === session.cooker)! : null;
  const broth = findBroth(session?.broth);
  // 어묵탕 has its own menu; its fishcake-only toppings stay out of the other pots.
  const EOMUK_ONLY = ['skewer', 'fishball', 'konjac', 'radish', 'egg', 'yubu'];
  const ingredients = useMemo(() => !cooker ? [] : broth?.menu ? broth.menu.map(id => TABLE_INGREDIENTS.find(i => i.id === id)!).filter(Boolean) : TABLE_INGREDIENTS.filter(i => i.on.includes(cooker.id) && !EOMUK_ONLY.includes(i.id)), [cooker, broth]);
  const sauce = session?.sauceParts.length ? mixSauce(session.sauceParts) : null;
  const kb = session?.kimbap;

  const add = (ingId: string) => setGame(prev => {
    const s = prev.tableCook; const ing = findIngredient(ingId);
    if (!s || !ing) return prev;
    const isRamen = s.broth === 'ramen';
    // 라면: the soup packet colours the water instead of taking a spot in the pot.
    if (isRamen && ingId === 'ramen_soup') return s.soupAt ? prev : { ...prev, tableCook: { ...s, soupAt: Date.now(), emptied: false } };
    const slots = COOKERS.find(c => c.id === s.cooker)!.slots;
    const used = new Set(s.pieces.map(p => p.slot));
    // Noodles go in the middle (one block per pot); toppings go round them.
    const slot = isRamen && ingId === 'ramyeon' ? (used.has(0) ? undefined : 0)
      : Array.from({ length: slots }, (_, i) => i).find(i => !used.has(i) && !(isRamen && i === 0));
    if (slot === undefined || getShells(prev) < ing.cost) return prev;
    return { ...prev, shells: getShells(prev) - ing.cost, tableCook: { ...s, nextUid: s.nextUid + 1, pieces: [...s.pieces, { uid: s.nextUid, ing: ingId, slot, addedAt: Date.now() }], emptied: false } };
  });

  const act = (uid: number) => {
    const s = game.tableCook; if (!s) return;
    const piece = s.pieces.find(p => p.uid === uid); if (!piece) return;
    const ing = findIngredient(piece.ing)!;
    const { state } = pieceState(piece, s.cooker, Date.now());
    if (s.broth === 'ramen') { say('라면은 다 익으면 한 번에 먹어요 🍜'); return; }
    if (state === 'flip') {
      setGame(prev => prev.tableCook ? { ...prev, tableCook: { ...prev.tableCook, pieces: prev.tableCook.pieces.map(p => p.uid === uid ? { ...p, flippedAt: Date.now() } : p) } } : prev);
      say('촤악~ 뒤집기 성공! 🔄');
      return;
    }
    if (state === 'burnt') {
      setGame(prev => prev.tableCook ? { ...prev, tableCook: { ...prev.tableCook, combo: 0, pieces: prev.tableCook.pieces.filter(p => p.uid !== uid) } } : prev);
      say(`앗, ${ing.name} 탔어요 🥲 콤보 초기화`);
      return;
    }
    if (state === 'raw' || state === 'cooking') {
      say(ing.flip && s.cooker !== 'hotpot' && !piece.flippedAt ? '한쪽 면이 익으면 뒤집어 주세요' : '아직 익는 중이에요 ⏳');
      return;
    }
    // ready or soft: eat it!
    const pairs = !!sauce?.pairs.includes(ing.id);
    const brothPair = !!broth?.pairs.includes(ing.id);
    const base = Math.round(ing.taste * (state === 'soft' ? 0.6 : 1) * (pairs ? 1.5 : 1) * (brothPair ? 1.3 : 1));
    const combo = state === 'ready' ? s.combo + 1 : 0;
    const gain = base + (combo >= 3 ? combo : 0);
    setGame(prev => prev.tableCook ? {
      ...prev,
      stats: addRest(prev, 2, Date.now()),
      tableCook: { ...prev.tableCook, score: prev.tableCook.score + gain, eaten: prev.tableCook.eaten + 1, combo, pieces: prev.tableCook.pieces.filter(p => p.uid !== uid) },
    } : prev);
    say(`${ing.icon} 냠! +${gain}${brothPair ? ` · ${broth!.name}에 딱` : ''}${pairs ? ` · ${sauce!.name} 찰떡궁합` : ''}${combo >= 3 ? ` · 콤보 x${combo}` : ''}`);
  };

  /** 라면: eat the whole pot at once once the noodles are done; toppings add flavour, the soup packet a lot. */
  const ramenNoodle = session?.broth === 'ramen' ? session.pieces.find(p => p.ing === 'ramyeon') : undefined;
  const ramenReady = !!ramenNoodle && session!.pieces.every(p => ['ready', 'soft'].includes(pieceState(p, 'hotpot', now).state));
  const eatRamen = () => {
    const s = game.tableCook; if (!s || !ramenReady) return;
    const t = Date.now();
    const toppings = s.pieces.filter(p => p.ing !== 'ramyeon');
    const base = s.pieces.reduce((n, p) => { const ing = findIngredient(p.ing)!; const st = pieceState(p, 'hotpot', t).state; return n + Math.round(ing.taste * (st === 'raw' || st === 'cooking' ? 0.5 : st === 'soft' ? 0.7 : 1)); }, 0);
    const gain = Math.round(base * (s.soupAt ? 1.6 : 0.6)) + (s.soupAt ? 8 : 0);
    setGame(prev => prev.tableCook ? { ...prev, stats: addRest(prev, 4 + toppings.length, t), tableCook: { ...prev.tableCook, score: prev.tableCook.score + gain, eaten: prev.tableCook.eaten + 1, pieces: [], soupAt: undefined, emptied: true } } : prev);
    say(s.soupAt ? `🍜 후루룩! 토핑 ${toppings.length}가지 라면 한 냄비 완식 +${gain}` : `🍜 …스프를 안 넣었네요. 싱거운 맹물 라면 +${gain}`);
  };

  // Tapping a piece on the table in 3D does the same as tapping its chip.
  useEffect(() => {
    const onPiece = (e: Event) => act((e as CustomEvent).detail?.uid);
    window.addEventListener('zc-table-piece', onPiece);
    return () => window.removeEventListener('zc-table-piece', onPiece);
  });

  // ---- kimbap
  const toggleFilling = (id: string) => setGame(prev => {
    const s = prev.tableCook, k = s?.kimbap; if (!s || !k || k.stage !== 'fill') return prev;
    // Tap adds one more (the same filling can go in several times); remove one with the − badge.
    const fillings = k.fillings.length >= KIMBAP_MAX_FILLINGS ? k.fillings : [...k.fillings, id];
    return { ...prev, tableCook: { ...s, kimbap: { ...k, fillings } } };
  });
  const removeFilling = (id: string) => setGame(prev => {
    const s = prev.tableCook, k = s?.kimbap; if (!s || !k || k.stage !== 'fill') return prev;
    const i = k.fillings.lastIndexOf(id); if (i < 0) return prev;
    return { ...prev, tableCook: { ...s, kimbap: { ...k, fillings: k.fillings.filter((_, j) => j !== i) } } };
  });
  const rollCost = (kb?.fillings ?? []).reduce((n, id) => n + (findFilling(id)?.cost ?? 0), 0);
  const rollUp = () => {
    const k = game.tableCook?.kimbap; if (!k || k.stage !== 'fill' || k.fillings.length < 2 || getShells(game) < rollCost) return;
    const at = Date.now();
    setGame(prev => { const s = prev.tableCook; if (!s?.kimbap) return prev; return { ...prev, shells: getShells(prev) - rollCost, tableCook: { ...s, kimbap: { ...s.kimbap, stage: 'rolling', at, rolled: s.kimbap.fillings } } }; });
    say('돌돌돌… 꾹꾹 눌러 말아요 🍙');
    window.setTimeout(() => {
      setGame(prev => { const s = prev.tableCook; if (!s?.kimbap || s.kimbap.at !== at) return prev; return { ...prev, tableCook: { ...s, kimbap: { ...s.kimbap, stage: 'sliced', slices: KIMBAP_SLICES } } }; });
      say(`싹둑싹둑! ${kimbapRecipe(k.fillings).name} 완성 ✨`);
    }, KIMBAP_ROLL_MS + 100);
  };
  const eatSlice = () => {
    const s = game.tableCook, k = s?.kimbap; if (!s || !k || k.stage !== 'sliced' || k.slices <= 0) return;
    const rolled = k.rolled ?? k.fillings;
    const gain = kimbapSlicePoints(rolled);
    setGame(prev => {
      const t = prev.tableCook, kk = t?.kimbap; if (!t || !kk || kk.slices <= 0) return prev;
      const slices = kk.slices - 1;
      return { ...prev, stats: addRest(prev, 1, Date.now()), tableCook: { ...t, score: t.score + gain, eaten: t.eaten + 1, kimbap: slices ? { ...kk, slices } : { ...kk, slices: 0, stage: 'fill' } } };
    });
    say(k.slices === 1 ? `🍙 마지막 조각까지 냠! +${gain} · 또 말아볼까요?` : `🍙 냠! +${gain}`);
  };
  useEffect(() => {
    const onSlice = () => eatSlice();
    window.addEventListener('zc-kimbap-slice', onSlice);
    return () => window.removeEventListener('zc-kimbap-slice', onSlice);
  });

  const toggleSauce = (id: string) => setGame(prev => {
    const s = prev.tableCook; if (!s) return prev;
    const has = s.sauceParts.includes(id);
    const parts = has ? s.sauceParts.filter(p => p !== id) : s.sauceParts.length >= 3 ? s.sauceParts : [...s.sauceParts, id];
    return { ...prev, tableCook: { ...s, sauceParts: parts } };
  });

  const finish = () => {
    const s = game.tableCook; if (!s) return;
    const reward = Math.floor(s.score / 30);
    setGame(prev => {
      const t = prev.tableCook; if (!t) return prev;
      const table = prev.placedItems.find(i => i.id === t.tableId);
      return { ...prev, tableCook: null, shells: getShells(prev) + reward, avatar: { ...prev.avatar, pose: 'IDLE', position: table ? inFront(table, -1.5) : prev.avatar.position } };
    });
    say(`잘 먹었습니다! 맛점수 ${s.score} · ${s.eaten}개 냠냠${reward ? ` · 🐚 +${reward}` : ''}`);
  };

  // Leave the session if the avatar walks off (pose no longer seated).
  useEffect(() => { if (session && game.avatar.pose !== 'EAT') setGame(prev => prev.tableCook ? { ...prev, tableCook: null } : prev); }, [session, game.avatar.pose, setGame]);

  return <>
    {pop && <div key={pop.key} role="status" aria-live="polite" className="fixed left-1/2 -translate-x-1/2 z-40 bg-white/95 text-[#191f28] font-bold text-sm px-4 py-2 rounded-full shadow-lg" style={{ bottom: session ? 'calc(min(40vh, 330px) + 14px)' : 120 }}>{pop.text}</div>}

    {picker && <div className="absolute inset-0 z-30 bg-slate-900/25 flex items-center justify-center p-4" onClick={() => setPicker(null)}>
      <section role="dialog" aria-modal="true" aria-label="테이블 요리" className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-1"><h2 className="text-lg font-black text-[#191f28]">🔥 테이블 요리</h2><button type="button" className="dialog-close" aria-label="닫기" onClick={() => setPicker(null)}>✕</button></div>
        <div className="mb-3" />
        {(() => { const spread: string[] = game.placedItems.find(i => i.id === picker)?.itemState?.spread ?? []; if (!spread.length) return null;
          const clear = () => { setGame(prev => ({ ...prev, meals: spread.reduce((m, id) => ({ ...m, [id]: (m[id] ?? 0) + 1 }), { ...(prev.meals ?? {}) } as Record<string, number>), placedItems: prev.placedItems.map(i => i.id === picker ? { ...i, itemState: { ...i.itemState, spread: [] } } : i) })); setPicker(null); };
          return <div className="mb-4 rounded-2xl bg-amber-50 border border-[#e5e8eb] p-3">
            <p className="font-bold text-amber-900 text-sm mb-1.5">🍽️ 한상차림 · {spread.length}가지</p>
            <p className="text-xs text-amber-900/80 mb-2">{spread.map(id => { const r = RECIPES.find(x => x.id === id); return `${r?.icon ?? '🍽️'} ${r?.name ?? id}`; }).join(' · ')}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => { const id = picker; setPicker(null); setGame(prev => eatSpread(prev, id!)); }} className="flex-1 rounded-xl bg-[#191f28] text-white font-bold py-2.5 text-sm">😋 한상 같이 먹기</button>
              <button type="button" onClick={clear} className="rounded-xl bg-white border border-slate-200 text-slate-600 font-bold px-3 py-2.5 text-sm">↩️ 주방으로</button>
            </div>
          </div>; })()}
        <div className="mb-4 rounded-2xl bg-[#e6f6ee] p-3">
          <p className="font-bold text-[#191f28] text-sm mb-0.5">🍵 차 내려 마시기</p>
          <p className="text-xs text-[#4e5968] mb-2">물 붓고, 우리고, 따라서 한 모금. 휴식 +14</p>
          <div className="flex flex-wrap gap-1.5">{TEAS.map(t => <button key={t.id} type="button" onClick={() => { const id = picker!; setPicker(null); setGame(prev => startActivity(prev, 'tea', t.id, id)); }} className="rounded-full bg-white px-3 py-1.5 text-[13px] font-bold text-[#191f28]">{t.icon} {t.name}</button>)}</div>
        </div>
        <div className="space-y-2">{COOKERS.map(c => <button key={c.id} type="button" onClick={() => start(c.id)} className="w-full text-left rounded-2xl border border-[#e5e8eb] bg-white px-4 py-3 hover:bg-amber-50">
          <span className="block font-bold text-[#191f28]">{c.icon} {c.dish} <span className="text-xs font-normal text-slate-500">· {c.name}</span></span>
        </button>)}
          <button type="button" onClick={() => start('hotpot', 'eomuk')} className="w-full text-left rounded-2xl border border-[#e5e8eb] bg-white px-4 py-3 hover:bg-amber-50">
            <span className="block font-bold text-[#191f28]">🍢 어묵탕 <span className="text-xs font-normal text-slate-500">· 오뎅 냄비</span></span>
          </button>
          <button type="button" onClick={() => start('hotpot', 'ramen')} className="w-full text-left rounded-2xl border border-[#e5e8eb] bg-white px-4 py-3 hover:bg-amber-50">
            <span className="block font-bold text-[#191f28]">🍜 라면 <span className="text-xs font-normal text-slate-500">· 양은냄비</span></span>
          </button>
          <div className="rounded-2xl border border-red-200 bg-white px-4 py-3">
            <span className="block font-bold text-[#191f28]">🫕 훠궈 <span className="text-xs font-normal text-slate-500">· 전골냄비 · 육수를 골라요</span></span>
            <div className="grid grid-cols-3 gap-1.5 mt-2">{HUOGUO_BROTHS.map(b => <button key={b.id} type="button" onClick={() => start('hotpot', b.id)} className="rounded-xl border border-slate-200 px-1 py-2 text-center hover:bg-red-50">
              <span className="block text-lg leading-5">{b.icon}</span>
              <span className="block text-xs font-bold text-slate-700">{b.name}</span>
            </button>)}</div>
          </div>
        </div>
      </section>
    </div>}

    {session && cooker && <section aria-label={`${cooker.dish} 테이블 요리`} className="cook-panel fixed inset-x-0 bottom-0 z-50 mx-auto max-w-xl rounded-t-3xl px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]" style={{ background: '#fffaf0f2', boxShadow: '0 -6px 24px #173e3322' }}>
      <div className="flex items-center gap-2 mb-1.5">
        <strong className="text-[#191f28] text-sm whitespace-nowrap">{broth ? (broth.id === 'eomuk' ? '🍢 어묵탕' : `🫕 훠궈 · ${broth.icon} ${broth.name}`) : `${cooker.icon} ${cooker.dish}`}</strong>
        <span className="text-[11px] text-slate-500 whitespace-nowrap overflow-hidden text-ellipsis">맛점수 <b className="text-amber-600">{session.score}</b> · {session.eaten}개{session.combo >= 2 ? ` · 콤보 x${session.combo}` : ''}</span>
        <span className="ml-auto text-[11px] text-slate-500 whitespace-nowrap">🐚 {getShells(game)}</span>
        <button type="button" onClick={finish} className="rounded-full bg-[#191f28] text-white text-[11px] font-bold px-2.5 py-1 whitespace-nowrap">다 먹었어요</button>
      </div>

      {kb && (() => {
        const rec = kimbapRecipe(kb.stage === 'fill' ? kb.fillings : (kb.rolled ?? kb.fillings));
        return <div>
          {kb.stage === 'fill' && <>
            <p className="text-[11px] text-slate-500 mb-1">속재료 2~{KIMBAP_MAX_FILLINGS}개 {kb.fillings.length >= 2 && <b className="text-[#333d4b]">→ {rec.name}{rec.bonus > 1 ? ` (맛 x${rec.bonus})` : ''}</b>}</p>
            <div className="cook-row mb-1.5">{KIMBAP_FILLINGS.map(f => { const n = kb.fillings.filter(x => x === f.id).length; return <div key={f.id} className="relative flex-none"><button type="button" aria-pressed={n > 0} onClick={() => toggleFilling(f.id)} className={`cook-chip ${n ? 'on' : ''}`}>
              <span className="cook-chip-icon">{f.icon}</span><span className="cook-chip-name">{f.name}{n > 1 ? ` ×${n}` : ''}</span><span className="cook-chip-cost">{f.cost ? `🐚${f.cost}` : '무료'}</span>
            </button>{n > 0 && <button type="button" aria-label={`${f.name} 하나 빼기`} onClick={() => removeFilling(f.id)} className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-400 text-white text-xs font-black leading-none">−</button>}</div>; })}</div>
            <button type="button" onClick={rollUp} disabled={kb.fillings.length < 2 || getShells(game) < rollCost} className="w-full rounded-2xl bg-amber-400 text-white font-black py-2 text-sm disabled:opacity-40">🍙 돌돌 말기{rollCost ? ` · 🐚 ${rollCost}` : ''}</button>
          </>}
          {kb.stage === 'rolling' && <p className="text-sm font-bold text-[#333d4b] py-3 text-center animate-pulse">김발로 돌돌돌… 꾹꾹 💪</p>}
          {kb.stage === 'sliced' && <div className="text-center py-2">
            <p className="text-sm font-bold text-[#191f28] mb-1">✨ {rec.name} · 남은 조각 {kb.slices}/{KIMBAP_SLICES}</p>
            <p className="text-[11px] text-slate-500 mb-1.5">한 조각에 +{kimbapSlicePoints(kb.rolled ?? kb.fillings)} · 접시 위 김밥을 눌러도 먹을 수 있어요</p>
            <button type="button" onClick={eatSlice} className="rounded-2xl bg-[#191f28] text-white font-black px-6 py-2.5">🥢 한 조각 냠</button>
          </div>}
        </div>;
      })()}

      {!kb && <>
      {/* What's cooking: tap to flip / eat / toss */}
      {session.broth !== 'ramen' && <div className="cook-row mb-1.5 min-h-[30px]">
        {session.pieces.length === 0 && <p className="text-[11px] text-slate-400 py-1.5 whitespace-nowrap">재료를 골라 {cooker.name}에 올려보세요 · 익으면 눌러서 먹어요</p>}
        {[...session.pieces].sort((a, b) => a.slot - b.slot).map(p => {
          const ing = findIngredient(p.ing)!;
          const st = pieceState(p, session.cooker, now);
          return <button key={p.uid} type="button" onClick={() => act(p.uid)} className={`relative flex-none rounded-xl border px-2 py-1 text-[11px] font-bold overflow-hidden whitespace-nowrap ${STATE_STYLE[st.state]}`}>
            <span className="relative z-10">{ing.icon} {ing.name} · {STATE_LABEL[st.state]}</span>
            {(st.state === 'raw' || st.state === 'cooking') && <i className="absolute left-0 bottom-0 h-[3px] bg-amber-400" style={{ width: `${Math.min(100, st.progress * 100)}%` }} />}
          </button>;
        })}
      </div>}

      {session.broth !== 'ramen' && <div className="flex gap-1 mb-1.5" role="tablist">
        {(['food', 'sauce'] as const).map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tab === t ? 'bg-amber-400 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>{t === 'food' ? '🥬 재료 넣기' : `🥣 소스 만들기${sauce ? ` · ${sauce.name}` : ''}`}</button>)}
      </div>}

      <div className="cook-row mb-1.5">
        <span className="flex-none text-[11px] font-bold text-slate-500 py-1.5">🥤 음료</span>
        {ICEBOX_DRINKS.map(d => <button key={d.id} type="button" aria-pressed={session.drink === d.id} onClick={() => setGame(prev => prev.tableCook ? { ...prev, tableCook: { ...prev.tableCook, drink: prev.tableCook.drink === d.id ? undefined : d.id } } : prev)} className={`flex-none rounded-full border px-2.5 py-1 text-[11px] font-bold ${session.drink === d.id ? 'bg-sky-100 border-sky-300 text-sky-900' : 'bg-white border-slate-200 text-slate-600'}`}>{d.icon} {d.name}</button>)}
      </div>
      {session.broth === 'ramen' && <div className="mb-1.5 flex items-center gap-2">
        <p className="flex-1 text-xs font-bold text-[#191f28]">{session.emptied ? '🥣 국물까지 싹 비웠어요 · 재료를 넣으면 새로 끓여요' : !ramenNoodle ? (session.soupAt ? '🌶️ 국물 완성 · 면을 넣어주세요' : '💧 물이 끓어요 · 면과 스프를 넣어요') : ramenReady ? '✨ 다 익었어요! 먹어요' : '♨️ 보글보글 익는 중…'}</p>
        <button type="button" disabled={!ramenReady} onClick={eatRamen} className="rounded-2xl bg-[#191f28] text-white font-black px-4 py-2 text-sm disabled:opacity-40">🍜 한 번에 먹기</button>
      </div>}
      {tab === 'food' && <div className="cook-row">
        {ingredients.map(i => {
          const full = session.broth === 'ramen' ? (i.id === 'ramen_soup' ? !!session.soupAt : i.id === 'ramyeon' ? !!ramenNoodle : session.pieces.filter(p => p.ing !== 'ramyeon').length >= cooker.slots - 1) : session.pieces.length >= cooker.slots;
          const poor = getShells(game) < i.cost;
          return <button key={i.id} type="button" disabled={full || poor} onClick={() => add(i.id)} className="cook-chip disabled:opacity-40">
            <span className="cook-chip-icon">{i.icon}</span>
            <span className="cook-chip-name">{i.name}</span>
            <span className="cook-chip-cost">{i.cost ? `🐚${i.cost}` : '무료'}{sauce?.pairs.includes(i.id) ? ' · 💛' : ''}{broth?.pairs.includes(i.id) ? ' · 🔥' : ''}</span>
          </button>;
        })}
      </div>}

      {tab === 'sauce' && <div>
        <p className="text-[11px] text-slate-500 mb-1">2~3개 섞기 · 궁합 맞으면 1.5배 {sauce && <b className="text-[#333d4b]">→ {sauce.icon} {sauce.name}{sauce.pairs.length ? ` (${sauce.pairs.map(id => findIngredient(id)?.name).join('·')})` : ''}</b>}</p>
        <div className="cook-row">
          {SAUCE_BASES.map(b => { const on = session.sauceParts.includes(b.id); return <button key={b.id} type="button" onClick={() => toggleSauce(b.id)} aria-pressed={on} className={`cook-chip ${on ? 'on' : ''}`}>
            <span className="cook-chip-icon">{b.icon}</span><span className="cook-chip-name">{b.name}</span>
          </button>; })}
        </div>
      </div>}
      </>}
    </section>}
  </>;
}
