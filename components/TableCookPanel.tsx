import React, { useEffect, useMemo, useState } from 'react';
import { GameState } from '../types';
import { addRest, findActivity, getShells, inFront, isBusy } from '../services/timedActivities';
import { COOKERS, CookerId, findBroth, HUOGUO_BROTHS, EOMUK_BROTH, findFilling, KIMBAP_FILLINGS, KIMBAP_MAX_FILLINGS, KIMBAP_RECIPES, KIMBAP_ROLL_MS, KIMBAP_SLICES, kimbapRecipe, kimbapSlicePoints, findIngredient, mixSauce, pieceState, PieceState, SAUCE_BASES, TABLE_INGREDIENTS, TableCookSession } from '../services/tableCook';

/**
 * Table cooking UI. Tapping a picnic table opens a cooker picker; once seated, a bottom sheet runs the
 * little tycoon loop: add ingredients (meat costs shells), flip meat when it asks, eat things at their
 * best for taste points, toss burnt bits, and mix a dipping sauce that boosts the foods it suits.
 */

const STATE_LABEL: Record<PieceState, string> = { raw: '굽는 중', cooking: '익는 중', flip: '뒤집어!', ready: '다 익었어요', soft: '푹 익음', burnt: '탔어요' };
const STATE_STYLE: Record<PieceState, string> = {
  raw: 'bg-white border-slate-200 text-slate-500',
  cooking: 'bg-amber-50 border-amber-200 text-amber-700',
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
  const ingredients = useMemo(() => !cooker ? [] : broth?.menu ? TABLE_INGREDIENTS.filter(i => broth.menu!.includes(i.id)) : TABLE_INGREDIENTS.filter(i => i.on.includes(cooker.id) && !EOMUK_ONLY.includes(i.id)), [cooker, broth]);
  const sauce = session?.sauceParts.length ? mixSauce(session.sauceParts) : null;
  const kb = session?.kimbap;

  const add = (ingId: string) => setGame(prev => {
    const s = prev.tableCook; const ing = findIngredient(ingId);
    if (!s || !ing) return prev;
    const slots = COOKERS.find(c => c.id === s.cooker)!.slots;
    const used = new Set(s.pieces.map(p => p.slot));
    const slot = Array.from({ length: slots }, (_, i) => i).find(i => !used.has(i));
    if (slot === undefined || getShells(prev) < ing.cost) return prev;
    return { ...prev, shells: getShells(prev) - ing.cost, tableCook: { ...s, nextUid: s.nextUid + 1, pieces: [...s.pieces, { uid: s.nextUid, ing: ingId, slot, addedAt: Date.now() }] } };
  });

  const act = (uid: number) => {
    const s = game.tableCook; if (!s) return;
    const piece = s.pieces.find(p => p.uid === uid); if (!piece) return;
    const ing = findIngredient(piece.ing)!;
    const { state } = pieceState(piece, s.cooker, Date.now());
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

  // Tapping a piece on the table in 3D does the same as tapping its chip.
  useEffect(() => {
    const onPiece = (e: Event) => act((e as CustomEvent).detail?.uid);
    window.addEventListener('zc-table-piece', onPiece);
    return () => window.removeEventListener('zc-table-piece', onPiece);
  });

  // ---- kimbap
  const toggleFilling = (id: string) => setGame(prev => {
    const s = prev.tableCook, k = s?.kimbap; if (!s || !k || k.stage !== 'fill') return prev;
    const has = k.fillings.includes(id);
    const fillings = has ? k.fillings.filter(f => f !== id) : k.fillings.length >= KIMBAP_MAX_FILLINGS ? k.fillings : [...k.fillings, id];
    return { ...prev, tableCook: { ...s, kimbap: { ...k, fillings } } };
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
    {pop && <div key={pop.key} role="status" aria-live="polite" className="fixed left-1/2 -translate-x-1/2 z-40 bg-white/95 text-teal-900 font-bold text-sm px-4 py-2 rounded-full shadow-lg" style={{ bottom: session ? 'calc(min(40vh, 330px) + 14px)' : 120 }}>{pop.text}</div>}

    {picker && <div className="absolute inset-0 z-30 bg-slate-900/25 flex items-center justify-center p-4" onClick={() => setPicker(null)}>
      <section role="dialog" aria-modal="true" aria-label="테이블 요리" className="bg-[#fffaf0] rounded-3xl p-6 w-full max-w-sm shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-1"><h2 className="text-lg font-black text-teal-900">🔥 테이블 요리</h2><button type="button" className="dialog-close" aria-label="닫기" onClick={() => setPicker(null)}>✕</button></div>
        <p className="text-xs text-slate-500 mb-4">테이블에 앉아 직접 굽고 데쳐 먹어요. 고기는 🐚 조개조각이 들고, 채소는 무료예요.</p>
        <div className="space-y-2">{COOKERS.map(c => <button key={c.id} type="button" onClick={() => start(c.id)} className="w-full text-left rounded-2xl border border-amber-200 bg-white px-4 py-3 hover:bg-amber-50">
          <span className="block font-bold text-teal-900">{c.icon} {c.dish} <span className="text-xs font-normal text-slate-500">· {c.name}</span></span>
          <span className="block text-xs text-slate-500 mt-0.5">{c.description}</span>
        </button>)}
          <button type="button" onClick={() => start('hotpot', 'eomuk')} className="w-full text-left rounded-2xl border border-amber-200 bg-white px-4 py-3 hover:bg-amber-50">
            <span className="block font-bold text-teal-900">🍢 어묵탕 <span className="text-xs font-normal text-slate-500">· 전골냄비</span></span>
            <span className="block text-xs text-slate-500 mt-0.5">{EOMUK_BROTH.description}. 곤약·무·달걀·유부주머니도 퐁당!</span>
          </button>
          <div className="rounded-2xl border border-red-200 bg-white px-4 py-3">
            <span className="block font-bold text-teal-900">🫕 훠궈 <span className="text-xs font-normal text-slate-500">· 전골냄비 · 육수를 골라요</span></span>
            <div className="grid grid-cols-3 gap-1.5 mt-2">{HUOGUO_BROTHS.map(b => <button key={b.id} type="button" onClick={() => start('hotpot', b.id)} className="rounded-xl border border-slate-200 px-1 py-2 text-center hover:bg-red-50">
              <span className="block text-lg leading-5">{b.icon}</span>
              <span className="block text-xs font-bold text-slate-700">{b.name}</span>
              <span className="block text-[9px] leading-3 text-slate-400 mt-0.5">{b.description}</span>
            </button>)}</div>
          </div>
        </div>
      </section>
    </div>}

    {session && cooker && <section aria-label={`${cooker.dish} 테이블 요리`} className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-xl rounded-t-3xl px-3 pt-3 pb-3" style={{ maxHeight: 'min(40vh, 330px)', overflowY: 'auto', background: '#fffaf0', boxShadow: '0 -6px 24px #173e3322' }}>
      <div className="flex items-center gap-2 mb-2">
        <strong className="text-teal-900">{broth ? (broth.id === 'eomuk' ? '🍢 어묵탕' : `🫕 훠궈 · ${broth.icon} ${broth.name}`) : `${cooker.icon} ${cooker.dish}`}</strong>
        <span className="text-xs text-slate-500">맛점수 <b className="text-amber-600">{session.score}</b> · {session.eaten}개{session.combo >= 2 ? ` · 콤보 x${session.combo}` : ''}</span>
        <span className="ml-auto text-xs text-slate-500">🐚 {getShells(game)}</span>
        <button type="button" onClick={finish} className="rounded-full bg-teal-700 text-white text-xs font-bold px-3 py-1.5">다 먹었어요</button>
      </div>

      {kb && (() => {
        const rec = kimbapRecipe(kb.stage === 'fill' ? kb.fillings : (kb.rolled ?? kb.fillings));
        return <div>
          {kb.stage === 'fill' && <>
            <p className="text-xs text-slate-500 mb-2">김 위에 밥을 폈어요. 속재료를 2~{KIMBAP_MAX_FILLINGS}개 골라요 {kb.fillings.length >= 2 && <b className="text-teal-800">→ {rec.name}{rec.bonus > 1 ? ` (맛 x${rec.bonus})` : ''}</b>}</p>
            <div className="grid grid-cols-5 gap-1 mb-2">{KIMBAP_FILLINGS.map(f => { const on = kb.fillings.includes(f.id); return <button key={f.id} type="button" aria-pressed={on} onClick={() => toggleFilling(f.id)} className={`rounded-xl border py-1 text-center ${on ? 'bg-amber-100 border-amber-400' : 'bg-white border-slate-200'}`}>
              <span className="block text-lg leading-5">{f.icon}</span><span className="block text-[10px] font-bold text-slate-600">{f.name}</span><span className="block text-[9px] text-slate-400">{f.cost ? `🐚 ${f.cost}` : '무료'}</span>
            </button>; })}</div>
            <button type="button" onClick={rollUp} disabled={kb.fillings.length < 2 || getShells(game) < rollCost} className="w-full rounded-2xl bg-amber-400 text-white font-black py-2.5 disabled:opacity-40">🍙 돌돌 말기{rollCost ? ` · 🐚 ${rollCost}` : ''}</button>
            <p className="text-[10px] text-slate-400 mt-1">레시피 힌트: {KIMBAP_RECIPES.map(r => r.name).join(' · ')}</p>
          </>}
          {kb.stage === 'rolling' && <p className="text-sm font-bold text-teal-800 py-6 text-center animate-pulse">김발로 돌돌돌… 꾹꾹 💪</p>}
          {kb.stage === 'sliced' && <div className="text-center py-2">
            <p className="text-sm font-bold text-teal-900 mb-1">✨ {rec.name} · 남은 조각 {kb.slices}/{KIMBAP_SLICES}</p>
            <p className="text-xs text-slate-500 mb-2">한 조각에 +{kimbapSlicePoints(kb.rolled ?? kb.fillings)} · 접시 위 김밥을 눌러도 먹을 수 있어요</p>
            <button type="button" onClick={eatSlice} className="rounded-2xl bg-teal-700 text-white font-black px-6 py-2.5">🥢 한 조각 냠</button>
          </div>}
        </div>;
      })()}

      {!kb && <>
      {/* What's cooking: tap to flip / eat / toss */}
      <div className="flex flex-wrap gap-1.5 mb-3 min-h-[40px]">
        {session.pieces.length === 0 && <p className="text-xs text-slate-400 py-2">아래에서 재료를 골라 {cooker.name}에 올려보세요.</p>}
        {[...session.pieces].sort((a, b) => a.slot - b.slot).map(p => {
          const ing = findIngredient(p.ing)!;
          const st = pieceState(p, session.cooker, now);
          return <button key={p.uid} type="button" onClick={() => act(p.uid)} className={`relative rounded-xl border px-2 py-1 text-xs font-bold overflow-hidden ${STATE_STYLE[st.state]}`}>
            <span className="relative z-10">{ing.icon} {ing.name} · {STATE_LABEL[st.state]}</span>
            {(st.state === 'raw' || st.state === 'cooking') && <i className="absolute left-0 bottom-0 h-[3px] bg-amber-400" style={{ width: `${Math.min(100, st.progress * 100)}%` }} />}
          </button>;
        })}
      </div>

      <div className="flex gap-1 mb-2" role="tablist">
        {(['food', 'sauce'] as const).map(t => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1 text-xs font-bold ${tab === t ? 'bg-amber-400 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>{t === 'food' ? '🥬 재료 넣기' : `🥣 소스 만들기${sauce ? ` · ${sauce.name}` : ''}`}</button>)}
      </div>

      {tab === 'food' && <div className="grid grid-cols-5 gap-1">
        {ingredients.map(i => {
          const full = session.pieces.length >= cooker.slots;
          const poor = getShells(game) < i.cost;
          return <button key={i.id} type="button" disabled={full || poor} onClick={() => add(i.id)} className="rounded-xl bg-white border border-slate-200 py-1 text-center disabled:opacity-40">
            <span className="block text-lg leading-5">{i.icon}</span>
            <span className="block text-[10px] font-bold text-slate-600">{i.name}</span>
            <span className="block text-[9px] text-slate-400">{i.cost ? `🐚 ${i.cost}` : '무료'}{sauce?.pairs.includes(i.id) ? ' · 💛' : ''}{broth?.pairs.includes(i.id) ? ' · 🔥' : ''}</span>
          </button>;
        })}
      </div>}

      {tab === 'sauce' && <div>
        <p className="text-xs text-slate-500 mb-2">재료를 2~3개 골라 섞어요. 궁합이 맞는 음식은 맛점수 1.5배! {sauce && <b className="text-teal-800">→ {sauce.icon} {sauce.name}{sauce.pairs.length ? ` (${sauce.pairs.map(id => findIngredient(id)?.name).join('·')})` : ''}</b>}</p>
        <div className="grid grid-cols-5 gap-1.5">
          {SAUCE_BASES.map(b => { const on = session.sauceParts.includes(b.id); return <button key={b.id} type="button" onClick={() => toggleSauce(b.id)} aria-pressed={on} className={`rounded-xl border py-1.5 text-center ${on ? 'bg-amber-100 border-amber-400' : 'bg-white border-slate-200'}`}>
            <span className="block text-base leading-5">{b.icon}</span><span className="block text-[10px] font-bold text-slate-600">{b.name}</span>
          </button>; })}
        </div>
      </div>}
      </>}
    </section>}
  </>;
}
