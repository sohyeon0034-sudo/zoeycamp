import React, { useCallback, useEffect, useState } from 'react';
import { GameState } from '../types';
import { addRest, getShells } from '../services/timedActivities';
import { isUnlocked } from '../services/entitlements';

/**
 * Story scenes told like a room-escape game: one line at a time, Space / Enter / tap (or "다음") to go on,
 * and a choice at the turning point. The host is 덕덕이, a little duck MC with a bow tie and a microphone.
 */
type Who = 'duck' | 'narrator' | 'boss' | 'me' | 'bird';
type Effect = { flag?: string; shells?: number; rest?: number };
type Node = { who: Who; text: string | ((g: GameState) => string); next?: string; askName?: boolean; choices?: { label: string; next: string }[]; effect?: Effect; end?: boolean };
export type Scene = { id: string; title: string; icon: string; start: string; nodes: Record<string, Node>; doneFlag: string };

const quit = (g: GameState) => !!g.storyEvents?.origin_quit;
/** How 덕덕이 addresses the player: the island owner's name, or 주인님 until one is set. */
export const ownerCall = (g: GameState) => g.ownerName?.trim() ? `${g.ownerName.trim()}님` : '주인님';

export const SCENES: Scene[] = [
  {
    id: 'origin', title: '이 섬에 오게 된 날', icon: '🏢', start: 'a', doneFlag: 'origin_done',
    nodes: {
      a: { who: 'duck', text: '꽥! 반가워요. 저는 이 섬의 사회자, 덕덕이에요. 🎤', next: 'n' },
      n: { who: 'duck', text: '이 섬의 주인님! 제가 뭐라고 불러드리면 될까요?', askName: true, next: 'b' },
      b: { who: 'duck', text: g => `${ownerCall(g)}, 오늘은 ${ownerCall(g)}이 어떻게 이 섬에 오게 됐는지 그 이야기부터 들려드릴게요.`, next: 'c' },
      c: { who: 'narrator', text: '월요일 오전 9시 58분. 회의실 문이 쾅 하고 닫혔다.', next: 'd' },
      d: { who: 'boss', text: '"이 보고서, 대체 누가 이렇게 만들라고 했어?!"', next: 'e' },
      e: { who: 'narrator', text: '분명 지난주에 시킨 그대로였다. 하지만 아무도 그 말을 기억하지 못했다.', next: 'f' },
      f: { who: 'narrator', text: '모두가 보는 앞에서, 억울하게 크게 혼났다. 그날따라 모니터 불빛이 유난히 차가웠다.', next: 'g' },
      g: { who: 'duck', text: g => `꽥… 그날 ${ownerCall(g)}은 결심했죠. 어떤 선택을 했나요?`, choices: [{ label: '🚪 그 길로 퇴사하고 왔다', next: 'q1' }, { label: '🗓️ 그 길로 연차를 쓰고 왔다', next: 'l1' }] },
      q1: { who: 'narrator', text: '사직서는 생각보다 짧았다. "그동안 감사했습니다." 단 한 줄.', next: 'q2' },
      q2: { who: 'narrator', text: '가방 하나를 메고 배에 올랐다. 휴대폰 알림은 전부 껐다.', next: 'q3' },
      q3: { who: 'duck', text: g => `용기 있는 선택이에요! 이제 이 섬이 ${ownerCall(g)}의 새 출발점이에요. 정착 축하금 🐚 5개! 꽥!`, effect: { flag: 'origin_quit', shells: 5 }, end: true },
      l1: { who: 'narrator', text: '"개인 사유로 연차 사용합니다." 결재 버튼을 누르는 손끝이 살짝 떨렸다.', next: 'l2' },
      l2: { who: 'narrator', text: '딱 일주일. 아무 연락도 받지 않기로 했다.', next: 'l3' },
      l3: { who: 'duck', text: g => `현명한 쉼표네요, ${ownerCall(g)}! 돌아갈 곳이 있다는 것도 든든한 일이죠. 여기선 푹 쉬어요. 휴식 +15! 꽥!`, effect: { flag: 'origin_leave', rest: 15 }, end: true },
    },
  },
  {
    id: 'bird', title: '새가 물어온 전갈', icon: '🕊️', start: 'a', doneFlag: 'bird_done',
    nodes: {
      a: { who: 'narrator', text: '평화로운 오후. 하늘에서 작은 새 한 마리가 파닥파닥 내려앉았다.', next: 'b' },
      b: { who: 'bird', text: '삐약! (부리에 꼬깃꼬깃 접힌 쪽지가 물려 있다)', next: 'c' },
      c: { who: 'narrator', text: g => quit(g) ? '펼쳐보니 익숙한 글씨체. 퇴사한 회사의 그 상사였다.' : '펼쳐보니 익숙한 글씨체. 연차를 결재해준 그 상사였다.', next: 'd' },
      d: { who: 'boss', text: g => quit(g) ? '"자네 퇴사한 거 알아… 그래도 이것 좀 도와주겠어? 내일 발표 자료가 통째로 사라졌어! 급해!!"' : '"연차 중인 거 알아… 그래도 이것 좀 도와주겠어? 내일 발표 자료가 통째로 사라졌어! 급해!!"', next: 'e' },
      e: { who: 'duck', text: g => `꽥?! 쉬러 온 섬까지 쪽지가 날아오다니! ${ownerCall(g)}, 어떻게 할까요?`, choices: [{ label: '🙅 거절한다', next: 'r1' }, { label: '🤝 도와준다', next: 'h1' }] },
      r1: { who: 'me', text: '쪽지 뒷면에 또박또박 적었다. "죄송해요. 지금은 저를 돌보는 중이에요."', next: 'r2' },
      r2: { who: 'narrator', text: '새는 고개를 갸웃하더니 쪽지를 물고 다시 날아갔다. 마음이 이상하게 가벼웠다.', next: 'r3' },
      r3: { who: 'duck', text: g => `선 긋기 성공! 휴식 +20. ${ownerCall(g)}의 시간은 소중하니까요. 꽥!`, effect: { flag: 'boss_refused', rest: 20 }, end: true },
      h1: { who: 'me', text: '한숨을 한 번 쉬고 노트북을 열었다. 백업 폴더에서 파일을 찾아 정리해 보냈다.', next: 'h2' },
      h2: { who: 'boss', text: '"살았다…! 정말 고마워. 작은 성의를 보낼게!"', next: 'h3' },
      h3: { who: 'narrator', text: '잠시 뒤 새가 다시 날아와 조개 주머니를 툭 떨어뜨렸다. 그런데 어깨가 조금 뻐근하다.', next: 'h4' },
      h4: { who: 'duck', text: g => `${ownerCall(g)}, 착한 마음씨! 🐚 15개를 받았지만 휴식이 10 줄었어요. 오늘은 꼭 푹 쉬어요. 꽥!`, effect: { flag: 'boss_helped', shells: 15, rest: -10 }, end: true },
    },
  },
];

const NAMES: Record<Who, string> = { duck: '🦆 덕덕이', narrator: '', boss: '💼 상사', me: '🙂 나', bird: '🐦 작은 새' };

/** Original duck MC: round yellow body, orange beak, a tiny red bow tie and a microphone. */
export function DuckHost({ talking = false, size = 120 }: { talking?: boolean; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" style={{ overflow: 'visible' }}>
    <g style={{ transformOrigin: '60px 110px', animation: talking ? 'duckBob 0.5s ease-in-out infinite' : undefined }}>
      <ellipse cx="60" cy="112" rx="34" ry="6" fill="rgba(0,0,0,0.12)" />
      <ellipse cx="60" cy="80" rx="36" ry="30" fill="#ffd84d" />
      <ellipse cx="38" cy="82" rx="12" ry="16" fill="#ffcc2e" transform="rotate(20 38 82)" />
      <circle cx="62" cy="44" r="27" fill="#ffe066" />
      <path d="M60 22 q4 -10 10 -6 q-6 2 -6 8" fill="#ffd84d" />
      <circle cx="52" cy="42" r="4.2" fill="#2b2118" /><circle cx="72" cy="42" r="4.2" fill="#2b2118" />
      <circle cx="53.4" cy="40.6" r="1.4" fill="#fff" /><circle cx="73.4" cy="40.6" r="1.4" fill="#fff" />
      <circle cx="46" cy="52" r="5" fill="#ffb1a8" opacity="0.7" /><circle cx="79" cy="52" r="5" fill="#ffb1a8" opacity="0.7" />
      <ellipse cx="62" cy={talking ? 54 : 53} rx="11" ry={talking ? 6.5 : 4.5} fill="#ff9a2e" />
      <path d="M51 53 q11 4 22 0" stroke="#e07a14" strokeWidth="1.4" fill="none" />
      <path d="M50 70 l10 5 l-10 5 z M74 70 l-10 5 l10 5 z" fill="#e8434f" /><circle cx="62" cy="75" r="3" fill="#c22f3c" />
      <g transform="rotate(-18 92 84)"><rect x="89" y="82" width="5" height="22" rx="2.5" fill="#55565e" /><circle cx="91.5" cy="80" r="7" fill="#8e909a" /></g>
      <ellipse cx="88" cy="88" rx="9" ry="7" fill="#ffcc2e" />
      <ellipse cx="48" cy="110" rx="9" ry="4" fill="#ff9a2e" /><ellipse cx="74" cy="110" rx="9" ry="4" fill="#ff9a2e" />
    </g>
  </svg>;
}

export default function DuckStory({ game, setGame, visiting }: { game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; visiting: string | null }) {
  const [scene, setScene] = useState<Scene | null>(null);
  const [nodeId, setNodeId] = useState('');
  const [shown, setShown] = useState(0); // typewriter progress
  const events = game.storyEvents ?? {};

  const open = useCallback((id: string) => { const s = SCENES.find(x => x.id === id); if (!s) return; setScene(s); setNodeId(s.start); setShown(0); }, []);
  useEffect(() => { const h = (e: Event) => open((e as CustomEvent).detail); window.addEventListener('zc-duck-story', h); return () => window.removeEventListener('zc-duck-story', h); }, [open]);
  // First visit: how you came to the island. A few minutes later: the bird with the boss's note.
  useEffect(() => {
    if (visiting || scene) return;
    if (!events.origin_done && !events.origin_seen) { const t = setTimeout(() => open('origin'), 1800); return () => clearTimeout(t); }
    if (!events.bird_done && !events.bird_seen && isUnlocked(game, 'story:bird')) { const t = setTimeout(() => open('bird'), 4 * 60 * 1000); return () => clearTimeout(t); }
  }, [visiting, scene, events.origin_done, events.bird_done, open]);

  const node = scene?.nodes[nodeId];
  useEffect(() => { if (node?.askName) setNameDraft(game.ownerName ?? ''); }, [nodeId]); // eslint-disable-line react-hooks/exhaustive-deps
  const text = node ? (typeof node.text === 'function' ? node.text(game) : node.text) : '';
  useEffect(() => { if (!node) return; setShown(0); const t = setInterval(() => setShown(n => { if (n >= text.length) { clearInterval(t); return n; } return n + 1; }), 28); return () => clearInterval(t); }, [nodeId, scene, text]);

  const finish = useCallback(() => {
    if (!scene || !node) return;
    const fx = node.effect ?? {};
    setGame(prev => {
      const now = Date.now();
      const flags = { ...prev.storyEvents, [scene.doneFlag]: true, ...(fx.flag ? { [fx.flag]: true } : {}) };
      const next: GameState = { ...prev, storyEvents: flags };
      if (prev.storyEvents?.[scene.doneFlag]) return next; // replays don't pay out again
      if (fx.shells) next.shells = Math.max(0, getShells(prev) + fx.shells);
      if (fx.rest) { const s = addRest(prev, fx.rest, now); next.stats = { ...s, rest: Math.max(0, Math.min(100, s.rest)) }; }
      return next;
    });
    setScene(null);
  }, [scene, node, setGame]);

  /** Skipping counts as seen, so it doesn't pop up again by itself (it can be replayed from the story menu). */
  const skip = useCallback(() => {
    if (scene) setGame(prev => ({ ...prev, storyEvents: { ...prev.storyEvents, [`${scene.id}_seen`]: true } }));
    setScene(null);
  }, [scene, setGame]);
  const [nameDraft, setNameDraft] = useState('');
  const saveName = useCallback(() => {
    const n = nameDraft.trim().slice(0, 12);
    setGame(prev => ({ ...prev, ownerName: n || prev.ownerName }));
    if (node?.next) setNodeId(node.next);
  }, [nameDraft, node, setGame]);
  const advance = useCallback(() => {
    if (!node) return;
    if (shown < text.length) { setShown(text.length); return; } // first tap completes the line
    if (node.choices || node.askName) return;
    if (node.end) { finish(); return; }
    if (node.next) setNodeId(node.next);
  }, [node, shown, text, finish]);

  useEffect(() => {
    if (!scene) return;
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); advance(); }
      if (e.key === 'Escape') { e.stopPropagation(); skip(); }
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [scene, advance]);

  if (!scene || !node) return null;
  const typing = shown < text.length;
  const narrator = node.who === 'narrator';
  return <div className="fixed inset-0 z-[60] flex flex-col justify-end" style={{ background: 'linear-gradient(to top, rgba(20,24,40,0.78), rgba(20,24,40,0.25) 60%, rgba(20,24,40,0.1))' }} onClick={advance}>
    <style>{'@keyframes duckBob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4px) rotate(-3deg)}}'}</style>
    <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-4 py-1.5 text-xs font-black text-slate-700 shadow">{scene.icon} {scene.title}</div>
    <button type="button" className="absolute top-4 right-4 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-slate-600" onClick={e => { e.stopPropagation(); skip(); }}>건너뛰기 ✕</button>
    <div className="relative mx-auto w-full max-w-xl px-4 pb-6">
      <div className="flex items-end gap-2">
        <div className="shrink-0 -mb-2"><DuckHost talking={node.who === 'duck' && typing} size={110} /></div>
        <section role="dialog" aria-label={scene.title} className={`flex-1 rounded-3xl p-4 shadow-xl ${narrator ? 'bg-slate-900/85 text-slate-50' : 'bg-[#fffaf0] text-slate-800'}`}>
          {NAMES[node.who] && <p className="text-xs font-black mb-1 text-amber-600">{NAMES[node.who]}</p>}
          <p className={`text-[15px] leading-7 min-h-[3.5rem] ${narrator ? 'italic' : ''}`}>{text.slice(0, shown)}{typing && <span className="opacity-60">▍</span>}</p>
          {!typing && node.choices && <div className="mt-3 grid gap-2" onClick={e => e.stopPropagation()}>
            {node.choices.map(c => <button key={c.label} type="button" className="rounded-2xl bg-amber-400 text-amber-950 font-black py-3 text-sm shadow active:scale-95" onClick={() => setNodeId(c.next)}>{c.label}</button>)}
          </div>}
          {!typing && node.askName && <form className="mt-3 flex gap-2" onClick={e => e.stopPropagation()} onSubmit={e => { e.preventDefault(); saveName(); }}>
            <input autoFocus value={nameDraft} onChange={e => setNameDraft(e.target.value)} maxLength={12} placeholder={game.ownerName || '이름 또는 별명'} aria-label="섬 주인 이름" className="flex-1 min-w-0 rounded-2xl border-2 border-amber-300 bg-white px-3 py-2 text-sm text-slate-800" />
            <button type="submit" className="rounded-2xl bg-amber-400 text-amber-950 font-black px-4 text-sm">이걸로 할래요</button>
          </form>}
          {!typing && !node.choices && !node.askName && <div className="mt-2 flex justify-end"><button type="button" className="rounded-full bg-teal-700 text-white px-4 py-1.5 text-xs font-bold" onClick={e => { e.stopPropagation(); advance(); }}>{node.end ? '마치기 ✓' : '다음 ▶'}</button></div>}
          <p className="mt-1 text-[10px] opacity-50">스페이스바·엔터·화면 터치로 넘겨요</p>
        </section>
      </div>
    </div>
  </div>;
}

/** Replay list shown in the 이야기 menu. */
export function DuckStoryList({ game, setGame }: { game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>> }) {
  const [draft, setDraft] = useState(game.ownerName ?? '');
  const save = () => setGame(prev => ({ ...prev, ownerName: draft.trim().slice(0, 12) || undefined }));
  return <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
    <div className="flex items-center gap-2 mb-2"><DuckHost size={34} /><p className="text-sm font-black text-amber-900">덕덕이의 사건 파일</p></div>
    <form className="flex items-center gap-2 mb-2" onSubmit={e => { e.preventDefault(); save(); }}>
      <label className="text-xs font-bold text-amber-900 shrink-0" htmlFor="owner-name">🏝️ 섬 주인</label>
      <input id="owner-name" value={draft} onChange={e => setDraft(e.target.value)} onBlur={save} maxLength={12} placeholder="이름 또는 별명" className="flex-1 min-w-0 rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-sm" />
      <button type="submit" className="rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-amber-950">저장</button>
    </form>
    <div className="grid gap-1.5">{SCENES.map(s => { const done = !!game.storyEvents?.[s.doneFlag]; return <button key={s.id} type="button" data-story-open onClick={() => window.dispatchEvent(new CustomEvent('zc-duck-story', { detail: s.id }))} className="flex items-center justify-between rounded-xl bg-white border border-amber-200 px-3 py-2 text-left">
      <span className="text-sm font-bold text-slate-700">{s.icon} {s.title}</span><span className="text-[11px] text-slate-400">{done ? '다시 보기' : '새 이야기'}</span>
    </button>; })}</div>
  </div>;
}
