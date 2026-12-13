import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Heart, Lock } from 'lucide-react';
import { GameState } from '../types';
import { addRest, getShells } from '../services/timedActivities';

/** Detox lengths the player can pick, with what a finished detox gives back. */
const DETOX_OPTIONS = [
  { min: 10, label: '10분', rest: 15, shells: 2 },
  { min: 30, label: '30분', rest: 30, shells: 5 },
  { min: 60, label: '1시간', rest: 50, shells: 10 },
];

/** Original little healing "reels": a looping CSS scene, a caption and a creator handle (all made up). */
const REELS = [
  { scene: 'waves', emoji: ['🌊', '🐚', '☀️'], bg: ['#7fd6e8', '#2f8fc2'], who: '@slow.sea', caption: '파도 소리 10초만 들어봐요', tag: '#바다멍' },
  { scene: 'cat', emoji: ['🐈', '🧶', '💤'], bg: ['#ffe2c9', '#f3a77c'], who: '@nap.cat', caption: '오후 3시의 고양이는 이렇게 잡니다', tag: '#낮잠' },
  { scene: 'latte', emoji: ['☕', '🤍', '🌿'], bg: ['#f3e5d2', '#b88a5e'], who: '@morning.cup', caption: '라떼 아트 한 번에 성공한 날', tag: '#모닝커피' },
  { scene: 'sauna', emoji: ['🧖', '♨️', '🌲'], bg: ['#ffd3b8', '#c56e4f'], who: '@sauna.mood', caption: '핀란드식 사우나 후 찬물 입수 루틴', tag: '#사우나' },
  { scene: 'rain', emoji: ['🌧️', '☂️', '🍵'], bg: ['#c7d3e6', '#6b7fa8'], who: '@rainy.window', caption: '창밖 빗소리랑 따뜻한 차 한 잔', tag: '#비오는날' },
  { scene: 'sunset', emoji: ['🌅', '🌴', '🥥'], bg: ['#ffc59a', '#e86f8c'], who: '@island.walk', caption: '해 질 녘 해변 산책 브이로그', tag: '#노을' },
  { scene: 'puppy', emoji: ['🐶', '🎾', '💛'], bg: ['#fff0b8', '#f2b84b'], who: '@puppy.days', caption: '공 하나로 세상 행복한 강아지', tag: '#댕댕이' },
  { scene: 'garden', emoji: ['🌷', '🐝', '🌼'], bg: ['#d9f2c9', '#6fb35e'], who: '@tiny.garden', caption: '베란다 텃밭 첫 수확했어요', tag: '#가드닝' },
  { scene: 'stars', emoji: ['🌙', '✨', '🏕️'], bg: ['#4a4f8c', '#1d2147'], who: '@night.camp', caption: '별 보며 캠핑하는 밤', tag: '#별멍' },
  { scene: 'yoga', emoji: ['🧘', '🌸', '🕊️'], bg: ['#f6dff0', '#b98ad6'], who: '@stretch.time', caption: '잠들기 전 3분 스트레칭', tag: '#요가' },
];

const fmt = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };

export default function PhoneDetox({ game, setGame, kind, onClose }: { game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; kind: 'phone' | 'jail' | null; onClose: () => void }) {
  const [now, setNow] = useState(Date.now());
  const [reels, setReels] = useState(false);
  const [notice, setNotice] = useState('');
  const detox = game.phoneDetox;
  const locked = !!detox && now < detox.until;
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  // A finished detox pays out once, whether or not a sheet is open.
  useEffect(() => {
    if (!detox || now < detox.until) return;
    const opt = DETOX_OPTIONS.find(o => Math.abs(o.min * 60000 - (detox.until - detox.start)) < 2000) ?? DETOX_OPTIONS[0];
    setGame(prev => prev.phoneDetox ? { ...prev, phoneDetox: undefined, stats: addRest(prev, opt.rest, Date.now()), shells: getShells(prev) + opt.shells } : prev);
    setNotice(`🌿 디지털 디톡스 성공! 휴식 +${opt.rest} · 🐚 +${opt.shells}`);
  }, [now, detox, setGame]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 4500); return () => clearTimeout(t); }, [notice]);
  useEffect(() => { if (!kind) setReels(false); }, [kind]);

  const jail = (min: number) => { const t = Date.now(); setGame(prev => ({ ...prev, phoneDetox: { start: t, until: t + min * 60000 } })); setReels(false); onClose(); setNotice(`🔒 스마트폰을 감옥에 넣었어요. ${min}분 동안 푹 쉬어요`); };
  const release = () => { setGame(prev => ({ ...prev, phoneDetox: undefined })); setNotice('📱 스마트폰을 일찍 꺼냈어요. 보상은 다음에!'); onClose(); };

  const toast = notice ? <div role="status" aria-live="polite" className="toast-bottom bg-teal-900 text-white px-4 py-3 rounded-2xl shadow-xl text-sm">{notice}</div> : null;
  if (!kind) return toast;
  if (reels && !locked) return <>{toast}<ReelsViewer onClose={() => setReels(false)} onJail={() => setReels(false)} /></>;

  const total = detox ? detox.until - detox.start : 1;
  const left = detox ? detox.until - now : 0;
  return <>{toast}
    <div className="pd-backdrop" onClick={onClose}>
      <section className="pd-sheet" role="dialog" aria-modal="true" aria-label={kind === 'jail' ? '스마트폰 감옥' : '스마트폰'} onClick={e => e.stopPropagation()}>
        <header className="pd-head"><h2>{locked ? '🔒 디지털 디톡스 중' : kind === 'jail' ? '🔒 스마트폰 감옥' : '📱 스마트폰'}</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
        {locked ? <>
          <p className="pd-sub">스마트폰은 감옥에서 쉬는 중이에요. 그동안 바다를 보거나 산책해 보세요.</p>
          <div className="pd-timer"><strong>{fmt(left)}</strong><span>남았어요</span></div>
          <div className="pd-bar" role="progressbar" aria-label="디톡스 진행" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((1 - left / total) * 100)}><i style={{ width: `${(1 - left / total) * 100}%` }} /></div>
          <button type="button" className="pd-ghost" onClick={release}>일찍 꺼내기 (보상 없음)</button>
        </> : <>
          {kind === 'phone' && <button type="button" className="pd-primary" onClick={() => setReels(true)}>▶ 릴스 보기</button>}
          {kind === 'phone' && <button type="button" className="pd-ghost" style={{ marginTop: 8 }} onClick={() => { onClose(); window.dispatchEvent(new CustomEvent('zc-taste-open', { detail: 'playlist' })); }}>🎧 내 플레이리스트 {game.myPlaylist?.length ? `· ${game.myPlaylist.length}곡` : '만들기'}</button>}
          <p className="pd-sub">{kind === 'phone' ? '아니면 잠깐 스마트폰 감옥에 가두고 디지털 디톡스 해볼까요?' : '스마트폰을 가둬 두고 쉬면 끝날 때 휴식과 조개조각을 받아요.'}</p>
          <div className="pd-options">{DETOX_OPTIONS.map(o => <button key={o.min} type="button" onClick={() => jail(o.min)}><Lock size={14} /> {o.label}<small>휴식 +{o.rest} · 🐚 +{o.shells}</small></button>)}</div>
        </>}
      </section>
    </div>
  </>;
}

/** Full-screen vertical reels: swipe or scroll to snap between short looping healing clips. */
function ReelsViewer({ onClose, onJail }: { onClose: () => void; onJail: () => void }) {
  const [liked, setLiked] = useState<Record<number, boolean>>({});
  const [seen, setSeen] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const likes = useMemo(() => REELS.map((_, i) => 1200 + ((i * 7919) % 48000)), []);
  const onScroll = () => { const el = listRef.current; if (el) setSeen(s => Math.max(s, Math.round(el.scrollTop / el.clientHeight))); };
  return <div className="reels" role="dialog" aria-modal="true" aria-label="릴스">
    <button type="button" className="reels-close" aria-label="릴스 닫기" onClick={onClose}><X size={20} /></button>
    <div className="reels-list" ref={listRef} onScroll={onScroll}>
      {REELS.map((r, i) => <article key={r.scene} className={`reel reel-${r.scene}`} style={{ background: `linear-gradient(170deg, ${r.bg[0]}, ${r.bg[1]})` }}>
        <div className="reel-stage" aria-hidden="true">
          <span className="reel-main">{r.emoji[0]}</span>
          <span className="reel-a">{r.emoji[1]}</span>
          <span className="reel-b">{r.emoji[2]}</span>
          <i className="reel-ripple" /><i className="reel-ripple r2" />
        </div>
        <div className="reel-side">
          <button type="button" aria-pressed={!!liked[i]} aria-label="좋아요" onClick={() => setLiked(l => ({ ...l, [i]: !l[i] }))}><Heart size={26} fill={liked[i] ? '#ff4d6d' : 'none'} color={liked[i] ? '#ff4d6d' : '#fff'} /><small>{(likes[i] + (liked[i] ? 1 : 0)).toLocaleString()}</small></button>
        </div>
        <footer className="reel-info"><strong>{r.who}</strong><p>{r.caption} <span>{r.tag}</span></p></footer>
        <div className="reel-progress"><i /></div>
      </article>)}
      <article className="reel reel-end" style={{ background: 'linear-gradient(170deg, #d8f0e3, #7fbf9a)' }}>
        <div className="reel-stage" aria-hidden="true"><span className="reel-main">🌿</span></div>
        <div className="reel-end-card"><strong>오늘 릴스는 여기까지!</strong><p>눈이 피곤하지 않나요? 스마트폰을 잠깐 감옥에 넣고 쉬어 봐요.</p><button type="button" onClick={onJail}>🔒 디톡스 하러 가기</button></div>
      </article>
    </div>
    {seen >= 5 && seen < REELS.length && <div className="reels-nudge" role="status">벌써 {seen}개째 보고 있어요 👀 잠깐 쉬어 갈까요?</div>}
  </div>;
}
