import React from 'react';
import { BookOpen, Diamond, Hammer, HelpCircle, Home, Map, Save, Sun, Volume2, VolumeX } from 'lucide-react';
import { GameState, TimeOfDay, WeatherType } from '../types';

export default function GameHUD({ game, editing, weatherOpen, musicOpen, musicOn, saved, visiting, onLife, onBuild, onStory, onTravel, onHelp, onWeather, onMusic, onSave, onHome, children, musicMenu }: {
  game: GameState; editing: boolean; weatherOpen: boolean; musicOpen: boolean; musicOn: boolean; saved: boolean; visiting: string | null;
  onLife: () => void; onBuild: () => void; onStory: () => void; onTravel: () => void; onHelp: () => void; onWeather: () => void; onMusic: () => void; onSave: () => void; onHome: () => void;
  children?: React.ReactNode; musicMenu?: React.ReactNode;
}) {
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
      <div className="island-brand"><Diamond size={22} fill="#9ac6a1" strokeWidth={1.5} /><div><strong>Zoey’s camp</strong><small>{visiting ?? '나만의 작은 휴가'}</small></div></div>
      <div className="island-utilities">
        <button className="utility-button" onClick={onSave} aria-label="게임 저장" title="게임 저장"><Save size={17} /><span>{saved ? '저장 완료' : '저장'}</span></button>
        <button className={`utility-button ${weatherOpen ? 'selected' : ''}`} onClick={onWeather} aria-label="날씨 설정" aria-expanded={weatherOpen}><Sun size={18} /><span>{weather} · {time}</span></button>
        <div className="relative"><button className={`utility-button ${musicOpen ? 'selected' : ''}`} onClick={onMusic} aria-label="배경음악 설정" aria-expanded={musicOpen}>{musicOn ? <Volume2 size={18} /> : <VolumeX size={18} />}<span>음악</span></button>{musicOpen && musicMenu}</div>
      </div>
    </header>
    <div className="mode-hint" role="status"><span className="mode-dot" />{editing ? '꾸미는 중 · 사물을 선택해 끌어서 옮겨요' : game.cookingJob ? '요리하는 중 · 잠시 향기를 즐겨요' : '생활 모드 · 사물을 누르면 할 수 있는 일이 보여요'}</div>
    {children && <aside className="island-editor">{children}</aside>}
    <footer className="island-bottom">
      <div className="island-player"><div className="player-gem"><Diamond size={27} fill="#a9d9ac" /></div><div><strong>{game.avatar.pose === 'RIDE' ? '자전거 타는 중' : game.avatar.pose === 'YOGA' ? '요가하는 중' : game.avatar.pose === 'COOK' ? '요리하는 중' : game.avatar.pose === 'IDLE' ? '느긋한 휴가 중' : '편안히 쉬는 중'}</strong><small>{game.storyMemories?.length ?? 0}개의 추억 · {visiting ? '친구 섬' : '우리 섬'}</small></div></div>
      <nav className="island-dock" aria-label="게임 메뉴">{nav.map(({ label, icon: Icon, action, active }) => <button key={label} className={`dock-button ${active ? 'active' : ''}`} onClick={action} aria-pressed={!!active}><Icon size={21} strokeWidth={1.8} /><span>{label}</span></button>)}</nav>
      {visiting && <button className="return-home" onClick={onHome}><Home size={17} />내 섬으로</button>}
    </footer>
  </div>;
}
