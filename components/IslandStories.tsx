import React, { useEffect, useState } from 'react';
import { GameState, TimeOfDay, WeatherType } from '../types';
import { AVAILABLE_ITEMS } from '../constants';
import { DuckStoryList } from './DuckStory';
import { GOOSE_QUESTS, questProgress } from '../services/gooseMail';

/** Letters the goose has brought so far (oldest first). */
const receivedLetters = (game: GameState) => game.gooseMail ? GOOSE_QUESTS.slice(0, game.gooseMail.qi + 1) : [];

/** Story tab: every goose letter received, newest on top; the current one opens the letter sheet. */
function GooseLetterBox({ game, onOpen }: { game: GameState; onOpen: () => void }) {
  const list = receivedLetters(game);
  const cur = game.gooseMail?.qi ?? -1, { done } = questProgress(game);
  if (!list.length) return <p className="text-sm text-slate-500 py-6">흰 기러기가 곧 첫 편지를 가져올 거예요.</p>;
  return <div className="space-y-3">{[...list].reverse().map((q, ri) => { const i = list.length - 1 - ri; const now = i === cur && !game.gooseMail?.claimed;
    return <article key={q.id} className={`rounded-2xl p-4 ${now ? 'bg-[#fffaf0] ring-1 ring-[#f1e6cf]' : 'bg-[#f7f8fa]'}`}>
      <div className="flex items-start gap-3"><span className="text-2xl" aria-hidden="true">{q.stamp}</span><div className="flex-1 min-w-0">
        <p className="text-[11px] font-bold text-slate-400">{i + 1}번째 편지 · {q.from}</p>
        <h4 className="font-black text-[15px] text-[#191f28] mt-0.5">{q.title}</h4>
        <p className="text-[13px] leading-6 text-slate-600 mt-1">{q.body}</p>
        <p className="text-xs mt-2 font-bold" style={{ color: now ? '#2f9e6b' : '#8b95a1' }}>{now ? (done ? '🎁 선물을 받을 수 있어요' : `진행 중 · ${q.goal.label}`) : '✓ 부탁 완료 · 선물 받음'}</p>
      </div></div>
      {now && <button type="button" onClick={onOpen} className="w-full mt-3 rounded-xl bg-teal-800 text-white text-sm font-bold py-2.5">편지 열기</button>}
    </article>; })}</div>;
}

const CHAPTERS = [
  { title: '오늘은 퇴근했습니다', icon: '🧳', letter: '메일 알림은 잠시 꺼두었어. 여긴 네가 빨리 답장하지 않아도 괜찮은 곳이야. 좋아하는 자리에 앉아 숨을 한번 골라봐.', task: '편집을 마치고 돗자리·오두막·사우나 등에서 앉거나 누워 쉬기', event: 'rested', reward: 'books', rewardName: '쉬는 날의 책', note: '아무것도 하지 않아도 되는 시간을 처음 허락했다.' },
  { title: '조금 서툰 첫 커피', icon: '☕', letter: '오늘은 네 속도로 물을 부어볼래? 커피 향이 퍼지는 동안 해야 할 일은 하나도 없어.', task: '야외 주방에서 드립커피를 만들고 완성한 커피 마시기', event: 'coffee', reward: 'coffee_cup', rewardName: '나만의 커피 한 잔', note: '서두르지 않고 내린 커피가 생각보다 맛있었다.' },
  { title: '비 오는 날의 방문객', icon: '🌧️', letter: '강아지도 비 구경을 좋아하나 봐. 빗소리가 들리는 지붕 아래에서 같이 쉬어가자.', task: '비 오는 날, 동물이 있는 내 섬의 오두막에서 쉬기', event: 'rainRest', reward: 'teddy_bear', rewardName: '포근한 곰 인형', note: '지붕을 두드리는 비와 곁에 있는 작은 친구. 그걸로 충분했다.' },
  { title: '홍해에서 온 초대장', icon: '🐠', letter: '이집트 홍해의 산호초가 정말 예뻐! 놀러 와서 같이 스노클링하자. 네 섬에 놓을 꽃 수반도 골라보면 어때? — 소라', task: '선착장에서 친구 섬을 방문하고 내 섬에 꽃 수반 놓기', event: 'invited', reward: 'flower_bowl', rewardName: '친구의 꽃 수반', note: '파도 너머에도 나를 반겨주는 친구가 생겼다.' },
  { title: '내가 좋아하는 저녁', icon: '🍝', letter: '오늘 저녁만큼은 끼니를 대충 넘기지 말자. 직접 만든 작은 한 접시면 돼.', task: '파스타·계란말이·주먹밥 중 하나를 만들어 먹기', event: 'dinner', reward: 'picnic_table_small', rewardName: '느긋한 식탁', note: '오늘은 나를 위해 제대로 한 끼를 차렸다.' },
  { title: '불을 켜두면', icon: '🏮', letter: '불빛이 있으면 밤도 조금 다정해져. 친구를 초대해서 작은 정원을 밝혀볼래?', task: '밤으로 바꾸고 내 섬에 조명을 켠 뒤 친구 추가하기', event: 'nightGarden', reward: 'festoon_lights', rewardName: '친구들과의 전구 가랜드', note: '불을 켜두니 친구들이 머물 자리가 보였다.' },
  { title: '아무것도 안 해도 좋은 날', icon: '🌅', letter: '오늘은 새로운 일을 하지 않아도 좋아. 노을 앞에 앉아 여기서 보낸 시간을 떠올려봐. 네 속도를 조금 찾은 것 같아.', task: '노을 시간에 내 섬에서 앉거나 누워 쉬기', event: 'sunsetRest', reward: 'bali_daybed', rewardName: '나를 위한 데이베드', note: '일을 끝낸 내가 아니라, 그냥 나로 있어도 괜찮았다.' },
];

export default function IslandStories({ game, setGame, visiting, openRequest = 0, hideTrigger = false, onHelp }: { onHelp?: () => void; openRequest?: number; hideTrigger?: boolean; game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; visiting: string | null }) {
  const [open, setOpen] = useState(false);
  const [album, setAlbum] = useState(false);
  const [mail, setMail] = useState(false);
  const gooseLetters = receivedLetters(game);
  useEffect(() => { if (openRequest) { setOpen(true); setAlbum(false); } }, [openRequest]);
  useEffect(() => { const dismiss = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; window.addEventListener('keydown', dismiss); return () => window.removeEventListener('keydown', dismiss); }, []);
  const memories = game.storyMemories ?? [];
  const index = memories.length;
  const chapter = CHAPTERS[index];
  const events = game.storyEvents ?? {};
  const resting = game.avatar.pose === 'SIT' || game.avatar.pose === 'LIE';
  useEffect(() => {
    if (visiting) return;
    const gained: Record<string, boolean> = {};
    if (resting) gained.rested = true;
    if (events.visited && game.placedItems.some(i => i.itemId === 'flower_bowl')) gained.invited = true;
    if (resting && game.time === TimeOfDay.SUNSET) gained.sunsetRest = true;
    if (game.time === TimeOfDay.NIGHT && game.partners.length > 0 && game.placedItems.some(i => ['stone_lantern','festoon_lights','bamboo_torch','wood_lamp','lantern','candle'].includes(i.itemId) && i.itemState?.isLit !== false)) gained.nightGarden = true;
    if (resting && game.weather === WeatherType.RAINY && game.pets.length > 0 && game.placedItems.some(i => i.itemId === 'rain_shelter' && Math.hypot(i.position[0] - game.avatar.position[0], i.position[2] - game.avatar.position[2]) < 1.2)) gained.rainRest = true;
    if (Object.keys(gained).some(key => !events[key])) setGame(prev => ({ ...prev, storyEvents: { ...prev.storyEvents, ...gained } }));
  }, [game.avatar.pose, game.avatar.position, game.placedItems, game.time, game.weather, game.pets.length, game.partners.length, events, resting, visiting, setGame]);
  const ready = chapter && !!events[chapter.event];
  const claim = () => {
    if (!ready || visiting) return;
    setGame(prev => {
      const n = prev.storyMemories?.length ?? 0;
      if (n !== index || !prev.storyEvents?.[chapter.event]) return prev;
      const blueprint = AVAILABLE_ITEMS.find(i => i.id === chapter.reward)!;
      return { ...prev,
        storyMemories: [...(prev.storyMemories ?? []), { chapter: n + 1, title: chapter.title, note: chapter.note, weather: prev.weather, time: prev.time, createdAt: Date.now() }],
        placedItems: [...prev.placedItems, { ...blueprint, id: `story_reward_${n}`, itemId: chapter.reward, name: chapter.rewardName, position: [-7 + (n % 4) * 2, 0, 8 + Math.floor(n / 4) * 2], rotation: [0, 0, 0] }],
      };
    });
    setAlbum(true);
  };
  return <>
    {!hideTrigger && <button onClick={() => { setOpen(true); setAlbum(false); }} className="absolute left-4 bottom-32 z-20 pointer-events-auto rounded-2xl bg-[#fff8e8]/95 border border-white shadow-lg px-4 py-3 text-left max-w-[190px]">
      <span className="block text-xs font-bold text-[#333d4b]">✉️ 나를 위한 작은 휴가 {Math.min(index + 1, 7)}/7</span>
      <span className="block text-xs text-slate-600 mt-1">{chapter ? `${ready ? '🎁 ' : ''}${chapter.title}` : '📔 일곱 장의 추억이 모였어요'}</span>
    </button>}
    {open && <div className="absolute inset-0 z-30 bg-slate-900/30 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
      <section role="dialog" aria-modal="true" aria-label="나를 위한 작은 휴가" onClick={e => e.stopPropagation()} className="w-full max-w-md max-h-[82vh] overflow-auto bg-white rounded-3xl shadow-2xl p-6">
        <div className="flex justify-between items-center"><h2 className="font-black text-[#191f28]">나를 위한 작은 휴가</h2><span className="flex-1" />{onHelp && <button type="button" className="story-help" onClick={() => { setOpen(false); onHelp(); }}>💡 도움말</button>}<button type="button" className="dialog-close" aria-label="이야기 닫기" onClick={() => setOpen(false)}>✕</button></div>
        <div className="mt-3" onClick={e => { if ((e.target as HTMLElement).closest('[data-story-open]')) setOpen(false); }}><DuckStoryList game={game} setGame={setGame} /></div>
        <div className="flex gap-2 my-4"><button onClick={() => { setAlbum(false); setMail(false); }} className={`px-4 py-2 rounded-full text-sm ${!album && !mail ? 'bg-teal-800 text-white' : 'bg-white'}`}>✉️ 오늘의 편지</button><button onClick={() => { setAlbum(true); setMail(false); }} className={`px-4 py-2 rounded-full text-sm ${album && !mail ? 'bg-teal-800 text-white' : 'bg-white'}`}>📔 추억 앨범 · {memories.length}</button><button onClick={() => setMail(true)} className={`px-4 py-2 rounded-full text-sm ${mail ? 'bg-teal-800 text-white' : 'bg-white'}`}>🪿 기러기 편지함 · {gooseLetters.length}</button></div>
        {mail && <GooseLetterBox game={game} onOpen={() => { setOpen(false); window.dispatchEvent(new Event('zc-letter-open')); }} />}
        {!mail && (album ? <div className="space-y-3">{memories.length === 0 && <p className="text-sm text-slate-500 py-6">작은 휴식을 즐기면 여기에 추억 카드가 쌓여요.</p>}{memories.map(m => <article key={m.chapter} className="bg-white rounded-2xl p-4 border border-amber-100"><span className="text-2xl">{CHAPTERS[m.chapter - 1]?.icon}</span><h3 className="font-bold text-[#191f28] my-2">{m.chapter}. {m.title}</h3><p className="text-sm text-slate-600 leading-6">{m.note}</p><p className="text-xs text-slate-400 mt-3">{new Date(m.createdAt).toLocaleDateString('ko-KR')} · {m.weather} · {m.time}</p></article>)}</div> : chapter ? <>
          <span className="text-4xl block my-5">{chapter.icon}</span><p className="text-xs text-teal-600 font-bold">{index + 1}번째 이야기</p><h3 className="font-black text-xl mt-2 mb-4 text-[#191f28]">{chapter.title}</h3><p className="text-sm leading-7 text-slate-600">{chapter.letter}</p>
          <div className="bg-white rounded-2xl p-4 mt-5"><p className="text-xs font-bold text-[#4e5968] mb-2">오늘의 작은 경험</p><p className="text-sm text-slate-600">{chapter.task}</p><p className="text-xs text-amber-700 mt-3">선물: {chapter.rewardName} · 내 섬에 배치돼요</p></div>
          <button disabled={!ready || !!visiting} onClick={claim} className="w-full bg-teal-800 disabled:bg-slate-200 disabled:text-slate-500 text-white font-bold text-sm rounded-2xl py-3 mt-4">{visiting ? '내 섬으로 돌아와 추억 남기기' : ready ? '추억 남기고 선물 받기' : '섬에서 천천히 즐겨보세요'}</button>
          <p className="text-xs text-slate-400 text-center mt-3">출석 기한도, 연속 접속 숙제도 없어요. 언제든 이어갈 수 있어요.</p>
        </> : <div className="py-8"><h3 className="text-xl font-black text-[#191f28] mb-3">내 속도로 쉬는 법</h3><p className="text-sm text-slate-600 leading-7">일곱 장의 추억을 모았어요. 이제 섬은 언제든 돌아와 쉬어갈 수 있는 당신의 자리예요. 추억 앨범을 펼쳐 그 시간을 다시 만나보세요.</p></div>)}
      </section>
    </div>}
  </>;
}
