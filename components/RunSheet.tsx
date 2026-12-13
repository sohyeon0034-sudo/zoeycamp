import React from 'react';
import { X } from 'lucide-react';
import { GameState } from '../types';
import { RUN_METERS_PER_UNIT, RUN_REWARD, RUN_SECONDS } from '../services/running';

type Run = NonNullable<GameState['runLog']>[number];

/** The course as a line over the island disc (island radius 22 → card). */
export function RunCourse({ run, size = 150, big = false }: { run: Run; size?: number; big?: boolean }) {
  const R = 24, s = size / (R * 2);
  const pts = run.path.map(([x, z]) => `${((x + R) * s).toFixed(1)},${((z + R) * s).toFixed(1)}`).join(' ');
  const [sx, sz] = run.path[0] ?? [0, 0], [ex, ez] = run.path[run.path.length - 1] ?? [0, 0];
  return <svg viewBox={`0 0 ${size} ${size}`} width="100%" className="run-course" aria-hidden="true">
    <circle cx={size / 2} cy={size / 2} r={size / 2 - 1} fill="#bfeee4" />
    <circle cx={size / 2} cy={size / 2} r={22 * s} fill="#f8f1de" />
    <circle cx={size / 2} cy={size / 2} r={14 * s} fill="#cfe9b8" opacity=".7" />
    {pts && <polyline points={pts} fill="none" stroke="#ff7a6b" strokeWidth={big ? 4 : 3} strokeLinecap="round" strokeLinejoin="round" />}
    <circle cx={(sx + R) * s} cy={(sz + R) * s} r={big ? 5 : 3.5} fill="#2f9e6b" />
    <circle cx={(ex + R) * s} cy={(ez + R) * s} r={big ? 5.5 : 4} fill="#191f28" />
    {big && <text x={(ex + R) * s} y={(ez + R) * s - 9} textAnchor="middle" fontSize="12">🏁</text>}
  </svg>;
}

const km = (run: Run) => (run.meters * RUN_METERS_PER_UNIT / 1000).toFixed(2);
const pace = (run: Run) => { const k = run.meters * RUN_METERS_PER_UNIT / 1000; if (k <= 0) return '-'; const sec = run.seconds / k; return `${Math.floor(sec / 60)}'${String(Math.round(sec % 60)).padStart(2, '0')}"`; };
const day = (t: number) => new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });

/** Running sheet: start a jog, see the finisher card of the one just done, and the collection of past cards. */
export default function RunSheet({ game, open, latest, onStart, onClose }: { game: GameState; open: boolean; latest?: Run | null; onStart: () => void; onClose: () => void }) {
  if (!open) return null;
  const log = [...(game.runLog ?? [])].reverse();
  const total = (game.runLog ?? []).reduce((a, r) => a + r.meters * RUN_METERS_PER_UNIT, 0) / 1000;
  return <div className="pd-backdrop" onClick={onClose}>
    <section className="pd-sheet run-sheet" role="dialog" aria-modal="true" aria-label="러닝" onClick={e => e.stopPropagation()}>
      <header className="pd-head"><h2>{latest ? '🏅 완주했어요!' : '🏃 섬 러닝'}</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
      {latest ? <article className="run-card big">
        <RunCourse run={latest} size={220} big />
        <div className="run-stats"><div><b>{km(latest)}</b><small>km</small></div><div><b>{Math.round(latest.seconds / 60)}:{String(latest.seconds % 60).padStart(2, '0')}</b><small>시간</small></div><div><b>{pace(latest)}</b><small>페이스</small></div></div>
        <p className="run-reward">휴식 +{RUN_REWARD.rest} · 🐚 +{RUN_REWARD.shells} · 완주표를 기록에 모아 뒀어요</p>
      </article> : <p className="pd-sub">해변을 따라 {RUN_SECONDS}초 동안 한 바퀴 달려요. 끝나면 코스가 그려진 완주표를 받아요. 휴식 +{RUN_REWARD.rest} · 🐚 +{RUN_REWARD.shells}</p>}
      <button type="button" className="run-start" onClick={onStart}>{latest ? '한 번 더 달리기' : '달리기 시작'}</button>
      <div className="run-log-head"><b>나의 완주 기록</b><span>{log.length}회 · 총 {total.toFixed(2)}km</span></div>
      {log.length === 0 ? <p className="run-empty">아직 기록이 없어요. 첫 완주표를 모아 볼까요?</p>
        : <div className="run-grid">{log.map(r => <article key={r.at} className="run-card"><RunCourse run={r} /><b>{km(r)}km</b><small>{day(r.at)} · {pace(r)}</small></article>)}</div>}
    </section>
  </div>;
}
