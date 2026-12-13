import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { GameState } from '../types';
import { currentRest } from '../services/timedActivities';
import { SEA_ICONS, SeaIcon } from './SeaIcon';
import { FLOWER_ICONS, FlowerIcon, photoToIcon, ProfileIcon } from './FlowerIcon';
import { sunscreenToday, tanLabel, tannedSkin } from '../services/sun';

/** Tapping the top-left island card: set the islander's name, and read what the 휴식 gauge means. */
export default function ProfileSheet({ game, setGame, open, onClose }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; open: boolean; onClose: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (open) { setDraft(game.ownerName ?? ''); setSaved(false); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return null;
  const name = draft.trim().slice(0, 12);
  const rest = Math.round(currentRest(game));
  const save = () => { setGame(prev => ({ ...prev, ownerName: name || undefined })); setSaved(true); };
  return <div className="pd-backdrop" onClick={onClose}>
    <section className="pd-sheet pf-sheet" role="dialog" aria-modal="true" aria-label="내 섬 프로필" onClick={e => e.stopPropagation()}>
      <header className="pd-head"><h2>🌺 {name ? `${name}의 마이마이섬` : '나의 마이마이섬'}</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
      <div className="pf-icon-row">
        <span className="pf-icon-now"><ProfileIcon icon={game.profileIcon} /></span>
        <div className="pf-icons" role="radiogroup" aria-label="섬 아이콘">
          {Object.entries(FLOWER_ICONS).map(([id, f]) => <button key={id} type="button" role="radio" aria-checked={(game.profileIcon ?? 'flower:classic') === `flower:${id}`} aria-label={`${f.label} 꽃`} className={(game.profileIcon ?? 'flower:classic') === `flower:${id}` ? 'on' : ''} onClick={() => setGame(prev => ({ ...prev, profileIcon: `flower:${id}` }))}><FlowerIcon id={id} /></button>)}
          {Object.entries(SEA_ICONS).map(([id, label]) => <button key={id} type="button" role="radio" aria-checked={game.profileIcon === `sea:${id}`} aria-label={label} className={game.profileIcon === `sea:${id}` ? 'on' : ''} onClick={() => setGame(prev => ({ ...prev, profileIcon: `sea:${id}` }))}><SeaIcon id={id} /></button>)}
          <label className={`pf-photo ${game.profileIcon?.startsWith('data:') ? 'on' : ''}`} aria-label="사진으로 설정">📷<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { const icon = await photoToIcon(f); setGame(prev => ({ ...prev, profileIcon: icon })); } catch { /* unreadable image: keep the current icon */ } }} /></label>
        </div>
      </div>
      <label className="pf-label" htmlFor="pf-name">내 이름</label>
      <form className="pf-row" onSubmit={e => { e.preventDefault(); save(); }}>
        <input id="pf-name" value={draft} onChange={e => { setDraft(e.target.value); setSaved(false); }} maxLength={12} placeholder="이름을 적어 주세요 (12자까지)" autoComplete="nickname" />
        <button type="submit" disabled={name === (game.ownerName ?? '').trim()}>저장</button>
      </form>
      {saved && <p className="pf-saved" role="status">저장했어요! 오리도 이 이름으로 불러줄 거예요.</p>}
      <div className="pf-sun">
        <span className="pf-sun-dot" style={{ background: tannedSkin('#ffdecb', game.avatar.tan) }} aria-hidden="true" />
        <span><b>☀️ {tanLabel(game.avatar.tan)}</b><small>{sunscreenToday(game) ? '오늘은 썬크림을 발랐어요 ✓' : '썬크림 없이 하루가 지나면 조금씩 햇볕에 타요 (캐릭터를 눌러 🧴)'}</small></span>
      </div>
      <div className="pf-rest">
        <div className="pf-rest-head"><b>🌿 휴식 게이지</b><span>{rest}/100</span></div>
        <div className="pf-bar"><i style={{ width: `${rest}%` }} /></div>
        <ul>
          <li><b>무엇인가요?</b> 섬에서 얼마나 푹 쉬었는지 보여주는 마음의 배터리예요.</li>
          <li><b>채우는 법</b> 온천·사우나, 요가, 낮잠, 튜브 타기, 맛있는 요리, 러닝, 디지털 디톡스처럼 쉬어 가는 활동을 하면 차올라요.</li>
          <li><b>줄어드는 때</b> 시간이 흐르면 1분에 1씩 천천히 줄고, 수공예 만들기나 일하기처럼 조개조각을 버는 활동에 조금씩 쓰여요.</li>
          <li><b>왜 중요해요?</b> 휴식이 넉넉해야 돈 버는 활동을 할 수 있어요. 일하고 쉬고, 쉬고 일하는 섬의 리듬이에요.</li>
        </ul>
      </div>
    </section>
  </div>;
}
