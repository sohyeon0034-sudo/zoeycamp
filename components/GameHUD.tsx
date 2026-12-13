import React, { useEffect, useState } from 'react';
import { BookOpen, Check, Diamond, Hammer, HelpCircle, Home, Map, Save, Settings, Sun, Video, Volume2, VolumeX, X, ChevronDown, ChevronUp, Smile } from 'lucide-react';
import { BirthdayField } from './IslandJourney';
import { GameState, TimeOfDay, WeatherType } from '../types';
import { currentRest, DANCES, getShells, getStats, isBusy, knowledgeLevel } from '../services/timedActivities';

export default function GameHUD({ game, editing, weatherOpen, musicOpen, musicOn, saved, visiting, onLife, onBuild, onStory, onTravel, onHelp, onWeather, onMusic, onSave, onHome, children, musicMenu, onDance, onUmbrella, onShop }: {
  game: GameState; editing: boolean; weatherOpen: boolean; musicOpen: boolean; musicOn: boolean; saved: boolean; visiting: string | null;
  onLife: () => void; onBuild: () => void; onStory: () => void; onTravel: () => void; onHelp: () => void; onWeather: () => void; onMusic: () => void; onSave: () => void; onHome: () => void;
  children?: React.ReactNode; musicMenu?: React.ReactNode;
  onDance?: (id: string) => void; onUmbrella?: () => void;
  /** Opens the 웰니스 가게. Left out while the shop is hidden. */
  onShop?: () => void;
}) {
  const [danceOpen, setDanceOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [comfort, setComfort] = useState<{ sens: number; comfort: boolean }>(() => {
    try { const v = JSON.parse(localStorage.getItem('zoey-comfort') ?? 'null'); return { sens: v?.sens ?? 0.5, comfort: !!v?.comfort }; } catch { return { sens: 0.5, comfort: false }; }
  });
  const saveComfort = (next: { sens: number; comfort: boolean }) => { setComfort(next); localStorage.setItem('zoey-comfort', JSON.stringify(next)); window.dispatchEvent(new Event('zc-comfort')); };
  // The status panel starts folded into a small chip; the choice is remembered.
  const [statsOpen, setStatsOpen] = useState(() => localStorage.getItem('zoey-stats-open') === '1');
  const toggleStats = () => setStatsOpen(o => { localStorage.setItem('zoey-stats-open', o ? '0' : '1'); return !o; });
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 5000); return () => window.clearInterval(t); }, []);
  // Escape finishes decorating, same as the button.
  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target instanceof HTMLInputElement)) onLife(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, onLife]);
  const rest = Math.round(currentRest(game, now));
  const knowledge = knowledgeLevel(getStats(game).knowledge);
  const shells = getShells(game);
  const time = ({ DAY: '낮', NIGHT: '밤', SUNSET: '노을', DAWN: '새벽', SUNRISE: '일출', PINK: '분홍 하늘' } as Record<TimeOfDay, string>)[game.time];
  const weather = ({ SUNNY: '맑음', RAINY: '비', CLOUDY: '흐림', SNOWY: '눈' } as Record<WeatherType, string>)[game.weather];
  const nav = [
    { label: '생활', emoji: '🏠', action: onLife, active: !editing },
    { label: '꾸미기', emoji: '🛠️', action: onBuild, active: editing },
    { label: '이야기', emoji: '📖', action: onStory },
    { label: '여행', emoji: '🗺️', action: onTravel },
    { label: '도움말', emoji: '💡', action: onHelp },
  ];
  const statsBlock = statsOpen ? <div className="island-needs" role="group" aria-label="캐릭터 상태">
      <div className="need" title="휴식: 시간이 지나면 조금씩 줄어요. 온천·사우나·요가·튜브로 채워요."><span aria-hidden="true">🌿</span><span className="need-label">휴식</span><span className="need-bar" role="progressbar" aria-label="휴식" aria-valuemin={0} aria-valuemax={100} aria-valuenow={rest}><i style={{ width: `${rest}%`, background: rest < 25 ? '#e0896b' : '#76ab7d' }} /></span><span className="need-value">{rest}/100</span></div>
      <div className="need" title="취미지수: 책 읽기 같은 취미 활동을 하면 올라요."><span aria-hidden="true">🎨</span><span className="need-label">취미 Lv.{knowledge.level}</span><span className="need-bar" role="progressbar" aria-label="취미 다음 레벨까지" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(knowledge.progress * 100)}><i style={{ width: `${knowledge.progress * 100}%`, background: '#e2b04a' }} /></span></div>
    </div> : null;
  return <div className="game-hud">
    <header className="island-topbar">
      <div className="island-brand-stack">
      <div className="hud-row">
        <button className="profile-card" onClick={toggleStats} aria-expanded={statsOpen} aria-label="상태 자세히 보기" title={`v${__BUILD_STAMP__}`}>
          <span className="profile-avatar" aria-hidden="true">🏝️</span>
          <span className="profile-body"><strong>{game.ownerName?.trim() ? `${game.ownerName.trim()}의 해피 아일랜드` : '해피 아일랜드'}</strong>
            <span className="profile-gauge" role="progressbar" aria-label="휴식" aria-valuemin={0} aria-valuemax={100} aria-valuenow={rest}><i style={{ width: `${rest}%` }} /><em>🌿 휴식 {rest}/100</em></span>
          </span>
          {statsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <div className="res-pill" title="조개조각: 노마드 워크, 해변 줍기, 바다 놀이로 모아요." key={shells}><span aria-hidden="true">🐚</span><b>{shells}</b></div>
      </div>
      {statsBlock}
      </div>
      <div className="island-utilities relative">
        {onShop && <button className="round-button" onClick={onShop} aria-label="웰니스 가게" title="섬 웰니스 가게"><span aria-hidden="true" style={{ fontSize: 20 }}>🛍️</span></button>}
        <button className={`round-button ${settingsOpen ? 'selected' : ''}`} onClick={() => setSettingsOpen(o => !o)} aria-label="설정" aria-expanded={settingsOpen}><Settings size={22} strokeWidth={2.4} /></button>
        {settingsOpen && <section className="hud-window settings-window" role="dialog" aria-label="설정">
          <div className="hud-window-title"><span>설정</span><button onClick={() => setSettingsOpen(false)} aria-label="설정 닫기"><X size={15} /></button></div>
          <div className="settings-rows">
            <button onClick={onSave}><Save size={16} /><span>게임 저장</span><em>{saved ? '저장 완료 ✓' : '지금 저장'}</em></button>
            <button onClick={() => { setSettingsOpen(false); onWeather(); }} aria-expanded={weatherOpen}><Sun size={16} /><span>날씨 · 시간</span><em>{weather} · {time}</em></button>
            <div className="settings-music"><button onClick={onMusic} aria-expanded={musicOpen}>{musicOn ? <Volume2 size={16} /> : <VolumeX size={16} />}<span>배경음악</span><em>{musicOn ? '켜짐' : '꺼짐'}</em></button>{musicOpen && musicMenu}</div>
            <button onClick={() => { localStorage.removeItem('zoey-cam'); window.dispatchEvent(new Event('zc-camera-reset')); }}><Video size={16} /><span>시점 초기화</span><em>기본 거리로</em></button>
            <label className="settings-slider"><span>🎥 화면 회전 감도</span><em>{Math.round(comfort.sens * 100)}%</em>
              <input type="range" min={0.2} max={1} step={0.05} value={comfort.sens} onChange={e => saveComfort({ ...comfort, sens: Number(e.target.value) })} aria-label="화면 회전 감도" />
            </label>
            <button onClick={() => saveComfort({ ...comfort, comfort: !comfort.comfort })} aria-pressed={comfort.comfort}><span aria-hidden="true">🌿</span><span>멀미 줄이기</span><em>{comfort.comfort ? '켜짐' : '꺼짐'}</em></button>
            <div className="settings-birthday"><BirthdayField /></div>
          </div>
        </section>}
      </div>
    </header>
    {editing && <button className="finish-edit" onClick={onLife}><Check size={18} strokeWidth={2.6} /><span>꾸미기 완료<small>생활 모드로 돌아가기 · Esc</small></span></button>}
    {children && <aside className="island-editor">{children}</aside>}
    <footer className="island-bottom">
      <div className="island-player"><div className="player-gem"><Diamond size={27} fill="#a9d9ac" /></div><div><strong>{game.avatar.pose === 'RIDE' ? '자전거 타는 중' : game.avatar.pose === 'YOGA' ? '요가하는 중' : game.avatar.pose === 'COOK' ? '요리하는 중' : game.avatar.pose === 'SNORKEL' ? '스노클링 중' : game.avatar.pose === 'READ' ? '책 읽는 중' : game.avatar.pose === 'WORK' ? '노마드 워크 중' : game.avatar.pose === 'MIX' ? '칵테일 만드는 중' : game.avatar.pose === 'FLOAT' ? '튜브 타는 중' : game.avatar.pose === 'IDLE' ? '느긋한 휴가 중' : '편안히 쉬는 중'}</strong><small>{game.storyMemories?.length ?? 0}개의 추억 · {visiting ? '친구 섬' : '우리 섬'}</small></div></div>
      <nav className="island-dock" aria-label="게임 메뉴">{nav.map(({ label, emoji, action, active }) => <button key={label} className={`dock-button ${active ? 'active' : ''}`} onClick={action} aria-pressed={!!active}><i className="dock-emoji" aria-hidden="true">{emoji}</i><span>{label}</span></button>)}
        {!editing && (onDance || onUmbrella) && <div className="dock-emote">
          <button className={`dock-button ${danceOpen ? 'active' : ''}`} onClick={() => setDanceOpen(o => !o)} aria-expanded={danceOpen} aria-label="표현하기"><i className="dock-emoji" aria-hidden="true">😊</i><span>표현</span></button>
          {danceOpen && <div className="emote-menu dock-emote-menu" role="menu" aria-label="표현 고르기">
            {onUmbrella && <button role="menuitem" onClick={() => { setDanceOpen(false); onUmbrella(); }} aria-pressed={!!game.umbrella}><span aria-hidden="true">☂️</span>{game.umbrella ? '우산 접기' : '우산 쓰기'}</button>}
            {onDance && DANCES.map(d => <button key={d.id} role="menuitem" disabled={isBusy(game)} onClick={() => { setDanceOpen(false); onDance(d.id); }}><span aria-hidden="true">{d.icon}</span>{d.name}</button>)}
          </div>}
        </div>}
      </nav>
      {visiting && <button className="return-home" onClick={onHome}><Home size={17} />내 섬으로</button>}
    </footer>
  </div>;
}
