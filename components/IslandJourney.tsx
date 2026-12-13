import React, { useEffect, useRef, useState } from 'react';
import { FRIEND_ISLANDS, FRIEND_ISLAND_INFO } from '../services/friendIslands';

const STEPS = [
  ['🧳', '오늘은, 퇴근 말고 섬으로', '끝없는 메일과 야근에 지친 당신. 잠시 업무 알림을 끄고 작은 섬에 도착했어요. 여기서는 아무것도 해내지 않아도 괜찮아요.'],
  ['👣', '천천히 걸어볼까요?', '땅을 클릭하거나 WASD / 방향키로 걸어보세요. 스페이스바로 폴짝! 바다까지 천천히 산책해 보세요.'],
  ['🛖', '나만의 쉼터 만들기', '꾸미기 → 도구에서 비를 피하는 오두막을 놓아보세요. 편집을 마친 후 오두막을 누르면 안에 앉아 쉴 수 있어요. 꾸미기 → 주인공 → 악세서리에는 꽃 목걸이도 있어요.'],
  ['🌦️', '오늘의 기분에 맞춰', '상단 날씨 버튼으로 날씨와 시간을, 음악 버튼으로 음악을 바꿔보세요. 빗소리를 들으며 커피 한 잔도 좋아요.'],
  ['⛵', '친구에게 놀러가기', '섬 앞쪽 나무 선착장을 누르거나 상단 배 버튼을 눌러 배를 부르세요. 준비되면 친구 섬을 방문할 수 있어요.'],
  ['💾', '쉼도 저장할 수 있어요', '상단 저장 버튼을 누르면 이 브라우저에 섬이 저장돼요. 자동 저장도 함께 작동해요. 이제, 당신의 속도로 쉬어가세요.'],
];

export default function IslandJourney({ open, onClose, visiting, onTravel, onHome, onBoatChange, onInvite, hideTriggers = false, tutorialRequest = 0 }: {
  onInvite?: () => void;
  hideTriggers?: boolean; tutorialRequest?: number;
  open: boolean; onClose: () => void; visiting: string | null; onTravel: (id: string) => void;
  onHome: () => void; onBoatChange: (ready: boolean) => void;
}) {
  const [tutorial, setTutorial] = useState(() => !localStorage.getItem('zoey-tutorial-v1'));
  const [step, setStep] = useState(0);
  useEffect(() => { if (tutorialRequest) { setStep(0); setTutorial(true); } }, [tutorialRequest]);
  const [boat, setBoat] = useState<'AWAY' | 'COMING' | 'READY'>('AWAY');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const finish = () => { localStorage.setItem('zoey-tutorial-v1', 'done'); setTutorial(false); };
  const callBoat = () => {
    setBoat('COMING');
    timer.current = setTimeout(() => { setBoat('READY'); onBoatChange(true); }, 2500);
  };
  return <>
    {!hideTriggers && <div className="absolute bottom-5 left-4 z-20 flex gap-2 pointer-events-auto">
      <button onClick={() => { setStep(0); setTutorial(true); }} className="bg-white/90 rounded-full px-3 py-2 text-xs font-bold shadow-lg" aria-label="튜토리얼 다시 보기">📖 섬 안내</button>
      {visiting && <button onClick={onHome} className="bg-emerald-50 rounded-full px-3 py-2 text-xs font-bold shadow-lg">🏡 내 섬으로</button>}
    </div>}
    {open && <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-900/25 p-4" onClick={onClose}>
      <section role="dialog" aria-modal="true" aria-label="선착장" className="w-full max-w-sm max-h-[85dvh] overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 shadow-2xl" style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center"><h2 className="font-black text-lg text-[#333d4b]">⛵ 느긋한 선착장</h2><button type="button" className="dialog-close" aria-label="닫기" onClick={onClose}>✕</button></div>
        <p className="text-sm text-slate-500 my-4">{visiting ? `${visiting}에서 쉬는 중이에요.` : '파도 너머, 친구의 섬으로 놀러 가요.'}</p>
        <p className="text-xs text-slate-400 mb-4">게임 속 친구의 섬 방문 · 온라인 연결 없이 즐길 수 있어요.</p>
        {onInvite && <button onClick={onInvite} className="w-full mb-3 rounded-2xl bg-pink-50 border border-pink-100 px-4 py-3 text-left"><span className="block text-sm font-bold text-pink-700">💌 진짜 친구 초대하기</span><span className="block text-[11px] text-pink-600/80">링크로 내 섬에 초대하거나, 친구 섬에 놀러 가요</span></button>}
        {boat !== 'READY' ? <button disabled={boat === 'COMING'} onClick={callBoat} className="w-full rounded-2xl bg-[#191f28] text-white py-3 font-bold disabled:opacity-60">{boat === 'COMING' ? '배가 다가오고 있어요…' : '🔔 배 부르기'}</button> : <div className="space-y-2">
          <p role="status" className="text-sm text-[#4e5968] mb-3">배가 도착했어요! 어디로 갈까요?</p>
          {FRIEND_ISLANDS.map(name => <button key={name} onClick={() => { onTravel(name); onClose(); }} className="w-full text-left rounded-2xl bg-[#f2f4f6] px-4 py-3 text-sm font-bold text-[#333d4b]">{FRIEND_ISLAND_INFO[name]?.icon ?? '🏝️'} {name} →{FRIEND_ISLAND_INFO[name]?.blurb && <span className="desc-text block font-normal text-[#4e5968]/80 mt-0.5">{FRIEND_ISLAND_INFO[name].blurb}</span>}</button>)}
          {visiting && <button onClick={() => { onHome(); onClose(); }} className="w-full rounded-2xl bg-amber-50 py-3 text-sm font-bold">🏡 내 섬으로 돌아가기</button>}
        </div>}
      </section>
    </div>}
    {tutorial && <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4">
      <section role="dialog" aria-modal="true" aria-label="첫 섬 안내" className="w-full max-w-md bg-white rounded-3xl p-7 shadow-2xl">
        <div className="flex justify-between text-xs text-slate-500"><span>나를 위한 작은 휴가 · {step + 1}/{STEPS.length}</span><button onClick={finish}>건너뛰기</button></div>
        <div className="text-5xl mt-7 mb-5">{STEPS[step][0]}</div>
        <h2 className="text-xl font-black text-[#191f28] mb-3">{STEPS[step][1]}</h2>
        <p className="text-sm leading-7 text-slate-600">{STEPS[step][2]}</p>
        <BirthdayField />
        <div className="flex justify-between items-center mt-7"><button disabled={step === 0} onClick={() => setStep(step - 1)} className="text-sm text-slate-500 disabled:opacity-0">이전</button><button onClick={() => step === STEPS.length - 1 ? finish() : setStep(step + 1)} className="bg-teal-800 text-white px-5 py-3 rounded-full text-sm font-bold">{step === STEPS.length - 1 ? '나의 휴가 시작하기' : '다음 →'}</button></div>
      </section>
    </div>}
  </>;
}

/** "My birthday" (month/day), kept on this device. On that day a white goose flies a cake over. */
export function BirthdayField() {
  const [value, setValue] = useState(() => localStorage.getItem('zoey-birthday') ?? '');
  const [m, d] = value ? value.split('-').map(Number) : [0, 0];
  const save = (mm: number, dd: number) => {
    if (!mm || !dd) return;
    const v = `${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    localStorage.setItem('zoey-birthday', v); setValue(v);
    window.dispatchEvent(new Event('zc-birthday-set'));
  };
  return <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-pink-50 px-3 py-2 text-xs text-pink-700">
    <span className="font-bold">🎂 내 생일</span>
    <label className="sr-only" htmlFor="bday-m">월</label>
    <select id="bday-m" value={m || ''} onChange={e => save(Number(e.target.value), d || 1)} className="rounded-lg bg-white px-1 py-1">
      <option value="">월</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}월</option>)}
    </select>
    <label className="sr-only" htmlFor="bday-d">일</label>
    <select id="bday-d" value={d || ''} onChange={e => save(m || 1, Number(e.target.value))} className="rounded-lg bg-white px-1 py-1">
      <option value="">일</option>{Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}일</option>)}
    </select>
    <span className="text-pink-400">흰 기러기가 케이크를 배달해요</span>
  </div>;
}
