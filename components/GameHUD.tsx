import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { BookOpen, Check, Diamond, Hammer, HelpCircle, Home, Map, Save, Sun, Volume2, VolumeX } from 'lucide-react';
import { GameState, TimeOfDay, WeatherType } from '../types';
import { DANCES, isBusy } from '../services/timedActivities';
import { getCoins, islandLevel, maxTourists, tourismLive } from '../services/tourism';

export default function GameHUD({ game, editing, weatherOpen, musicOpen, musicOn, saved, visiting, onLife, onBuild, onStory, onTravel, onHelp, onWeather, onMusic, onSave, onHome, children, musicMenu, onDance, onUmbrella }: {
  game: GameState; editing: boolean; weatherOpen: boolean; musicOpen: boolean; musicOn: boolean; saved: boolean; visiting: string | null;
  onLife: () => void; onBuild: () => void; onStory: () => void; onTravel: () => void; onHelp: () => void; onWeather: () => void; onMusic: () => void; onSave: () => void; onHome: () => void;
  children?: React.ReactNode; musicMenu?: React.ReactNode;
  onDance?: (id: string) => void; onUmbrella?: () => void;
}) {
  const [danceOpen, setDanceOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 5000); return () => window.clearInterval(t); }, []);
  // Escape finishes decorating, same as the button.
  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target instanceof HTMLInputElement)) onLife(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing, onLife]);
  const coins = getCoins(game);
  const island = islandLevel(game.placedItems);
  const live = useSyncExternalStore(tourismLive.subscribe, tourismLive.get);
  const [tourOpen, setTourOpen] = useState(false);
  const earners = Object.entries(game.revenue ?? {}).map(([id, coins]) => {
    if (id === '__entrance') return { id, coins, icon: '🎟️', name: '섬 입장료' };
    const it = game.placedItems.find(i => i.id === id);
    return it ? { id, coins, icon: it.icon, name: it.name } : null;
  }).filter((e): e is { id: string; coins: number; icon: string; name: string } => !!e && e.coins > 0).sort((x, y) => y.coins - x.coins).slice(0, 8);
  const time = ({ DAY: '낮', NIGHT: '밤', SUNSET: '노을', DAWN: '새벽', SUNRISE: '일출', PINK: '분홍 하늘' } as Record<TimeOfDay, string>)[game.time];
  const weather = ({ SUNNY: '맑음', RAINY: '비', CLOUDY: '흐림', SNOWY: '눈' } as Record<WeatherType, string>)[game.weather];
  const nav = [
    { label: '생활하기', icon: Home, action: onLife, active: !editing },
    { label: '꾸미기', icon: Hammer, action: onBuild, active: editing },
    { label: '이야기', icon: BookOpen, action: onStory },
    { label: '여행', icon: Map, action: onTravel },
    { label: '도움말', icon: HelpCircle, action: onHelp },
  ];
  return <div className="game-hud">
    <header className="island-topbar">
      <div className="island-brand"><Diamond size={22} fill="#9ac6a1" strokeWidth={1.5} /><div><strong title={`v${__BUILD_STAMP__}`}>워커홀릭의 휴가</strong></div></div>
      <div className="island-utilities">
        <button className="utility-button" onClick={onSave} aria-label="게임 저장" title="게임 저장"><Save size={17} /><span>{saved ? '저장 완료' : '저장'}</span></button>
        <button className={`utility-button ${weatherOpen ? 'selected' : ''}`} onClick={onWeather} aria-label="날씨 설정" aria-expanded={weatherOpen}><Sun size={18} /><span>{weather} · {time}</span></button>
        <div className="relative"><button className={`utility-button ${musicOpen ? 'selected' : ''}`} onClick={onMusic} aria-label="배경음악 설정" aria-expanded={musicOpen}>{musicOn ? <Volume2 size={18} /> : <VolumeX size={18} />}<span>음악</span></button>{musicOpen && musicMenu}</div>
      </div>
    </header>
    <div className="island-needs" role="group" aria-label="섬 관광 현황">
      <div className="need need-shells" title="코인: 관광객이 입장료·놀이기구·편의시설·매점에서 내요. 놀이기구와 가게를 짓는 데 써요."><span aria-hidden="true">🪙</span><span className="need-label">코인</span><strong key={coins} className="need-count">{coins}</strong></div>
      {!visiting && <>
        <div className="need" title="손님 만족도: 놀거리·먹거리·쉴 곳이 충분하면 올라가요."><span aria-hidden="true">{live.satisfaction >= 70 ? '😊' : live.satisfaction >= 40 ? '🙂' : '😞'}</span><span className="need-label">만족도</span><span className="need-bar" role="progressbar" aria-label="손님 만족도" aria-valuemin={0} aria-valuemax={100} aria-valuenow={live.satisfaction}><i style={{ width: `${live.satisfaction}%`, background: live.satisfaction < 40 ? '#e0896b' : '#76ab7d' }} /></span><span className="need-value">{live.satisfaction}</span></div>
        <div className="need need-shells" title="지금 섬에 있는 관광객"><span aria-hidden="true">👥</span><span className="need-label">관광객</span><strong className="need-count">{live.guests}<small> / {maxTourists(island.level)}</small></strong></div>
        <button type="button" className="need need-tour" onClick={() => setTourOpen(o => !o)} aria-expanded={tourOpen} title="섬 레벨과 가게별 수익"><span aria-hidden="true">🏝️</span><span className="need-label">섬 Lv.{island.level}</span><span className="need-bar" role="progressbar" aria-label="다음 섬 레벨까지" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(island.progress * 100)}><i style={{ width: `${island.progress * 100}%`, background: '#5ab3a7' }} /></span></button>
      </>}
      {tourOpen && !visiting && <div className="tour-panel" role="dialog" aria-label="섬 관광 현황">
        <div className="tour-head"><strong>🏝️ Lv.{island.level} {island.name}</strong><button type="button" onClick={() => setTourOpen(false)} aria-label="닫기">✕</button></div>
        <p className="tour-sub">꾸미기 점수 {island.score}{island.next !== null ? ` / 다음 레벨 ${island.next}` : ' · 최고 레벨!'} · 최대 관광객 {maxTourists(island.level)}명</p>
        <div className="tour-stats"><span>👥 {live.guests}명</span><span>😊 {live.satisfaction}</span><span>🪙 이번 접속 +{live.earnedToday}</span></div>
        <p className="tour-title">💰 수익 순위</p>
        {earners.length ? <ul className="tour-thoughts">{earners.map(e => <li key={e.id}><span aria-hidden="true">{e.icon}</span><span className="flex-1">{e.name}</span><strong>🪙 {e.coins}</strong></li>)}</ul> : <p className="tour-sub">아직 번 돈이 없어요.</p>}
        <p className="tour-title">💭 손님들의 생각</p>
        {live.thoughts.length ? <ul className="tour-thoughts">{live.thoughts.map(t => <li key={t.text}><span aria-hidden="true">{t.icon}</span>{t.text}</li>)}</ul> : <p className="tour-sub">아직 들려온 이야기가 없어요.</p>}
        <p className="tour-tip">💡 가게나 시설을 누르면 그곳의 누적 수익을 볼 수 있어요. 다양한 장식을 놓을수록 섬 레벨이 올라 손님이 늘어요.</p>
      </div>}
    </div>
    {editing && <button className="finish-edit" onClick={onLife}><Check size={18} strokeWidth={2.6} /><span>꾸미기 완료<small>생활 모드로 돌아가기 · Esc</small></span></button>}
    {children && <aside className="island-editor">{children}</aside>}
    {!editing && (onDance || onUmbrella) && <div className="emote-dock">
      {danceOpen && <div className="emote-menu" role="menu" aria-label="춤 고르기">
        {DANCES.map(d => <button key={d.id} role="menuitem" disabled={isBusy(game)} onClick={() => { setDanceOpen(false); onDance?.(d.id); }}><span aria-hidden="true">{d.icon}</span>{d.name}</button>)}
      </div>}
      {onDance && <button className={`emote-button ${danceOpen ? 'selected' : ''}`} onClick={() => setDanceOpen(o => !o)} aria-expanded={danceOpen} aria-label="춤추기"><span aria-hidden="true">💃</span>춤</button>}
      {onUmbrella && <button className={`emote-button ${game.umbrella ? 'selected' : ''}`} onClick={onUmbrella} aria-pressed={!!game.umbrella} aria-label="우산 쓰기"><span aria-hidden="true">☂️</span>{game.umbrella ? '우산 접기' : '우산'}</button>}
    </div>}
    <footer className="island-bottom">
      <div className="island-player"><div className="player-gem"><Diamond size={27} fill="#a9d9ac" /></div><div><strong>{visiting ? '친구 섬 구경 중' : '🏝️ 섬 관리 중'}</strong><small>{visiting ? '친구 섬' : `섬 관리자 · Lv.${island.level} ${island.name}`}</small></div></div>
      <nav className="island-dock" aria-label="게임 메뉴">{nav.map(({ label, icon: Icon, action, active }) => <button key={label} className={`dock-button ${active ? 'active' : ''}`} onClick={action} aria-pressed={!!active}><Icon size={21} strokeWidth={1.8} /><span>{label}</span></button>)}</nav>
      {visiting && <button className="return-home" onClick={onHome}><Home size={17} />내 섬으로</button>}
    </footer>
  </div>;
}
