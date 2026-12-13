import React, { useMemo, useState } from 'react';
import { Check, ExternalLink } from 'lucide-react';
import { formatWon } from '../services/wellnessShop';
import { getPacked, picksFor, PickKind, togglePacked, TRAVEL_SPOTS, TravelPick, TripWhen, TRIP_WHEN } from '../services/travelPicks';

/** Travel picks that have a product photo in public/shop (the Guam · Hawaii · Maldives set first). */
const TRAVEL_PHOTOS = new Set(['pc_aloha_shirt', 'pc_crochet_cover', 'pc_rattan_bag', 'pc_snorkel_mask', 'pc_reef_sunscreen', 'pc_quickdry_towel']);

const KIND_LABEL: Record<PickKind, string> = { look: '👗 휴양지 룩', pack: '🎒 챙길 것' };

/**
 * 여행 추천템 코너 — where are you going, when do you leave → what to wear and pack there.
 * Lives inside the 웰니스 가게 sheet and uses its card styles (ws-*), so it adds no images or 3D.
 */
export default function TravelPicks({ initialSpot, onTravel }: { initialSpot?: string; onTravel?: (island: string) => void }) {
  const [spotId, setSpotId] = useState(initialSpot ?? TRAVEL_SPOTS[0].id);
  const [when, setWhen] = useState<TripWhen>('week');
  const [packed, setPacked] = useState<string[]>(getPacked);
  const [note, setNote] = useState<string | null>(null);
  const spot = TRAVEL_SPOTS.find(s => s.id === spotId) ?? TRAVEL_SPOTS[0];
  const picks = useMemo(() => picksFor(spot, when), [spot, when]);
  const packedHere = spot.picks.filter(p => packed.includes(p.id)).length;
  const hint = TRIP_WHEN.find(w => w.id === when)!.hint;

  const visit = (p: TravelPick) => {
    if (p.link) { window.open(p.link, '_blank', 'noopener,noreferrer'); return; }
    setNote(p.id);
  };

  return <div className="tp-wrap">
    <div className="ws-chips tp-spots" role="tablist" aria-label="여행지">
      {TRAVEL_SPOTS.map(s => <button key={s.id} type="button" role="tab" aria-selected={s.id === spot.id} className={s.id === spot.id ? 'on' : ''} onClick={() => { setSpotId(s.id); setNote(null); }}>{s.emoji} {s.name}</button>)}
    </div>

    <div className="tp-scroll">
      <section className="tp-spot">
        <div className="tp-spot-emoji" aria-hidden="true">{spot.emoji}</div>
        <div className="tp-spot-text">
          <h3>{spot.name}</h3>
          <p className="tp-places">{spot.places}</p>
          <p className="tp-mood">{spot.mood}</p>
        </div>
      </section>
      {spot.tip && <p className="tp-tip">💡 {spot.tip}</p>}
      {onTravel && spot.islands.length > 0 && <div className="tp-islands">
        <span>🏝️ 섬에서 먼저 놀러 가 보기</span>
        {spot.islands.map(name => <button key={name} type="button" onClick={() => onTravel(name)}>{name}</button>)}
      </div>}

      <div className="tp-when" role="radiogroup" aria-label="출발까지 남은 날">
        <span>출발이 언제예요?</span>
        <div>
          {TRIP_WHEN.map(w => <button key={w.id} type="button" role="radio" aria-checked={when === w.id} className={when === w.id ? 'on' : ''} onClick={() => setWhen(w.id)}>{w.label}</button>)}
        </div>
        <small>{hint}</small>
      </div>

      <p className="tp-progress">✅ 챙긴 것 {packedHere} / {spot.picks.length}</p>

      {(['look', 'pack'] as PickKind[]).map(kind => {
        const list = picks.filter(p => p.kind === kind);
        if (!list.length) return null;
        return <section key={kind} className="tp-group">
          <h4>{KIND_LABEL[kind]}</h4>
          <div className="ws-grid tp-grid">
            {list.map(p => {
              const done = packed.includes(p.id);
              return <article key={p.id} className={`ws-card ${done ? 'tp-done' : ''}`}>
                <div className="ws-tile" style={{ background: `radial-gradient(circle at 35% 30%, ${p.tint[0]} 0%, ${p.tint[1]} 85%)` }}>
                  {TRAVEL_PHOTOS.has(p.id) ? <img className="ws-photo" src={`${(import.meta as any).env?.BASE_URL ?? '/'}shop/${p.id}.jpg`} alt="" loading="lazy" /> : <span className="ws-emoji" aria-hidden="true">{p.emoji}</span>}
                  {p.fast && <span className="ws-badge tp-fast">🚀 빠른 배송</span>}
                  <button type="button" className={`ws-wish tp-check ${done ? 'on' : ''}`} aria-pressed={done} aria-label={done ? `${p.name} 챙김 취소` : `${p.name} 챙겼어요`} onClick={() => setPacked(togglePacked(p.id))}>
                    <Check size={15} strokeWidth={3} />
                  </button>
                </div>
                <h3>{p.name}</h3>
                <p className="ws-blurb">{p.blurb}</p>
                {p.link ? <strong className="ws-price ws-price-live">가격·도착일은 쿠팡에서 확인</strong> : p.price != null && <strong className="ws-price">{formatWon(p.price)}</strong>}
                <button type="button" className="ws-visit" onClick={() => visit(p)}>쿠팡에서 보기 <ExternalLink size={13} /></button>
                {note === p.id && <small role="status" className="ws-note">쿠팡 링크를 아직 연결하지 않았어요</small>}
              </article>;
            })}
          </div>
        </section>;
      })}
      {picks.length === 0 && <p className="tp-empty">빠른 배송으로 받을 수 있는 상품을 아직 고르지 않았어요.</p>}
    </div>
  </div>;
}
