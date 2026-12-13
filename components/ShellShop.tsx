import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GameState } from '../types';
import { getShells } from '../services/timedActivities';
import { showRewardedAd } from '../services/entitlements';

/** Cash packs of shells. Payment is not connected yet: buying shows a "coming with the app" notice. */
const PACKS = [
  { id: 'p30', shells: 30, bonus: 0, price: 1200 },
  { id: 'p100', shells: 100, bonus: 10, price: 3300, tag: '인기' },
  { id: 'p300', shells: 300, bonus: 60, price: 8900 },
  { id: 'p700', shells: 700, bonus: 200, price: 19000, tag: '최고 혜택' },
];
const AD_SHELLS = 3;
const AD_LIMIT = 3;
const today = () => new Date().toISOString().slice(0, 10);

export default function ShellShop({ game, setGame, open, onClose }: { game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; open: boolean; onClose: () => void }) {
  const [note, setNote] = useState('');
  const [watching, setWatching] = useState(false);
  if (!open) return null;
  const adsToday = game.adRewards?.day === today() ? game.adRewards.count : 0;
  const watchAd = async () => {
    if (watching || adsToday >= AD_LIMIT) return;
    setWatching(true);
    const ok = await showRewardedAd();
    setWatching(false);
    if (!ok) return;
    setGame(prev => { const n = prev.adRewards?.day === today() ? prev.adRewards.count : 0; return { ...prev, shells: getShells(prev) + AD_SHELLS, adRewards: { day: today(), count: n + 1 } }; });
    setNote(`📺 광고 시청 완료! 🐚 +${AD_SHELLS}`);
  };
  return <div className="pd-backdrop" onClick={onClose}>
    <section className="pd-sheet ss-sheet" role="dialog" aria-modal="true" aria-label="조개조각 충전" onClick={e => e.stopPropagation()}>
      <header className="pd-head"><h2>🐚 조개조각 충전</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
      <p className="pd-sub">지금 <b>🐚 {getShells(game)}</b>개 있어요. 섬 활동으로도 모을 수 있어요.</p>
      <div className="ss-packs">{PACKS.map(p => <button key={p.id} type="button" className="ss-pack" onClick={() => setNote('💳 결제는 앱 출시와 함께 열려요. 조금만 기다려 주세요!')}>
        {p.tag && <span className="ss-tag">{p.tag}</span>}
        <strong>🐚 {p.shells.toLocaleString()}</strong>
        {p.bonus > 0 ? <small>+{p.bonus} 보너스</small> : <small>&nbsp;</small>}
        <em>₩{p.price.toLocaleString()}</em>
      </button>)}</div>
      <button type="button" className="ss-ad" disabled={watching || adsToday >= AD_LIMIT} onClick={watchAd}>
        {watching ? '광고 보는 중…' : adsToday >= AD_LIMIT ? '오늘 광고 보상은 다 받았어요' : `📺 광고 보고 🐚 +${AD_SHELLS} 받기 (오늘 ${AD_LIMIT - adsToday}번 남음)`}
      </button>
      {note && <p role="status" className="ss-note">{note}</p>}
      <p className="ss-fine">결제 금액은 부가세 포함이에요. 미사용 조개조각은 구매 후 7일 안에 환불을 요청할 수 있어요.</p>
    </section>
  </div>;
}
