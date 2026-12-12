import React, { useState } from 'react';
import { GameState } from '../types';
import { getPearls, lockFor, showRewardedAd, unlockWithAd, unlockWithPearls } from '../services/entitlements';

/** The 🔒 sheet a player sees when they tap locked content: open it with 💎 pearls or a short ad. */
export default function UnlockSheet({ id, game, setGame, onClose, onUnlocked }: { id: string; game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; onClose: () => void; onUnlocked?: () => void }) {
  const lock = lockFor(id);
  const [watching, setWatching] = useState(false);
  if (!lock) return null;
  const pearls = getPearls(game);
  const done = () => { onUnlocked?.(); onClose(); };
  return <div className="fixed inset-0 z-[70] bg-slate-900/40 flex items-center justify-center p-4" onClick={onClose}>
    <section role="dialog" aria-label={`${lock.name} 열기`} className="bg-[#fffaf0] rounded-3xl p-6 w-full max-w-xs shadow-xl text-center" onClick={e => e.stopPropagation()}>
      <div className="text-4xl mb-2">🔒</div>
      <h2 className="text-lg font-black text-slate-800">{lock.name}</h2>
      <p className="text-xs text-slate-500 mt-1 mb-4">{lock.note ?? '잠긴 콘텐츠예요. 한 번 열면 계속 쓸 수 있어요.'}</p>
      {lock.way.pearls && <button type="button" disabled={pearls < lock.way.pearls} onClick={() => { setGame(g => unlockWithPearls(g, id)); done(); }} className="w-full rounded-2xl bg-sky-500 text-white font-black py-3 mb-2 disabled:opacity-40">💎 {lock.way.pearls}로 열기 <span className="font-normal text-xs">(보유 {pearls})</span></button>}
      {lock.way.ad && <button type="button" disabled={watching} onClick={async () => { setWatching(true); const ok = await showRewardedAd(); setWatching(false); if (ok) { setGame(g => unlockWithAd(g, id)); done(); } }} className="w-full rounded-2xl bg-amber-400 text-amber-950 font-black py-3 mb-2 disabled:opacity-60">{watching ? '광고 보는 중…' : '📺 광고 보고 열기'}</button>}
      <button type="button" onClick={onClose} className="text-xs text-slate-500 underline">다음에 할게요</button>
    </section>
  </div>;
}
