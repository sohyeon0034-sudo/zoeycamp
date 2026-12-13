import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GameState } from '../types';
import { addRest, getShells } from '../services/timedActivities';
import { allLettersDone, GOOSE_QUESTS, questProgress } from '../services/gooseMail';

/** The goose's letter of the day: who it's from, what they ask, progress, and the gift once it's done. */
export default function GooseLetterSheet({ game, setGame, open, onClose, onToast }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; open: boolean; onClose: () => void; onToast: (t: string) => void;
}) {
  const [tab, setTab] = useState<'today' | 'stamps'>('today');
  if (!open) return null;
  const m = game.gooseMail;
  const { quest, have, done } = questProgress(game);
  const finished = allLettersDone(game);
  const claim = () => {
    if (!quest || !done || m?.claimed) return;
    setGame(prev => {
      const pm = prev.gooseMail; if (!pm || pm.claimed) return prev;
      return { ...prev, shells: getShells(prev) + quest.reward.shells, ...(quest.reward.rest ? { stats: addRest(prev, quest.reward.rest, Date.now()) } : {}), gooseMail: { ...pm, claimed: true, unread: false, stamps: [...pm.stamps, quest.stamp] } };
    });
    onToast(`🎁 ${quest.from}의 선물: 🐚 +${quest.reward.shells}${quest.reward.rest ? ` · 휴식 +${quest.reward.rest}` : ''} · 우표 ${quest.stamp}`);
  };
  const stamps = m?.stamps ?? [];
  return <div className="pd-backdrop" onClick={onClose}>
    <section className="pd-sheet gl-sheet" role="dialog" aria-modal="true" aria-label="기러기 편지" onClick={e => e.stopPropagation()}>
      <header className="pd-head"><h2>🪿 기러기 편지</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
      <div className="gl-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'today'} className={tab === 'today' ? 'on' : ''} onClick={() => setTab('today')}>편지</button>
        <button type="button" role="tab" aria-selected={tab === 'stamps'} className={tab === 'stamps' ? 'on' : ''} onClick={() => setTab('stamps')}>우표 모음 {stamps.length}/{GOOSE_QUESTS.length}</button>
      </div>
      {tab === 'today' && (quest ? <>
        <article className="gl-letter" key={quest.id}>
          <div className="gl-stamp" aria-hidden="true">{quest.stamp}</div>
          <div className="gl-postmark" aria-hidden="true"><span>마이마이섬</span><b>{new Date(m?.day ?? Date.now()).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })}</b></div>
          <small>{(m?.qi ?? 0) + 1}번째 편지</small>
          <p className="gl-to">To. {game.ownerName ? `${game.ownerName}에게` : '섬 주인에게'}</p>
          <h3>{quest.title}</h3>
          <p className="gl-body">{quest.body}</p>
          <p className="gl-from">From. {quest.from}</p>
        </article>
        <div className="gl-goal">
          <div className="gl-goal-head"><b>부탁: {quest.goal.label}</b><span>{have}/{quest.goal.n}</span></div>
          <div className="pf-bar"><i style={{ width: `${(have / quest.goal.n) * 100}%` }} /></div>
          <small>🎁 선물: 🐚 {quest.reward.shells}{quest.reward.rest ? ` · 휴식 +${quest.reward.rest}` : ''} · 우표 {quest.stamp}</small>
        </div>
        {m?.claimed
          ? <p className="gl-wait">{finished ? '🎉 50통의 편지를 모두 받았어요! 기러기가 고마워해요.' : '선물을 받았어요. 내일 기러기가 새 편지를 가져와요 🪿'}</p>
          : <button type="button" className="gl-claim" disabled={!done} onClick={claim}>{done ? '🎁 선물 받기' : '부탁을 들어주면 선물을 받을 수 있어요'}</button>}
      </> : <p className="gl-wait">기러기가 곧 첫 편지를 가져올 거예요 🪿</p>)}
      {tab === 'stamps' && <div className="gl-stamps">
        {GOOSE_QUESTS.map((g, i) => <span key={g.id} className={i < stamps.length ? 'on' : ''} title={i < stamps.length ? g.from : '아직 받지 않은 우표'}>{i < stamps.length ? g.stamp : '·'}</span>)}
      </div>}
    </section>
  </div>;
}
