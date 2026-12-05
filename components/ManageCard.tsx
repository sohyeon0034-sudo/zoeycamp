import React, { useEffect, useState } from 'react';
import { GameItem, GameState } from '../types';
import { AMENITIES, LODGES, paidPrice, REFUND_RATE, RIDES, STALLS, TABLE_SEATS } from '../services/tourism';

const KIND_LABEL = (itemId: string) =>
  RIDES[itemId] ? '🎡 놀이기구' : STALLS[itemId] ? '🏪 가게' : LODGES[itemId] ? '⛺ 손님 숙소' : AMENITIES[itemId] ? '🪑 편의시설' : TABLE_SEATS[itemId] ? '🍽️ 식사 테이블' : '🌿 장식';

/** What the island manager sees when tapping something: earnings, prices and simple management actions. */
export default function ManageCard({ game, item, onClose, onMove, onRemove }: {
  game: GameState;
  item: GameItem;
  onClose: () => void;
  onMove: () => void;
  onRemove: () => void;
}) {
  const [confirmRemove, setConfirmRemove] = useState(false);
  useEffect(() => setConfirmRemove(false), [item.id]);
  const earned = game.revenue?.[item.id] ?? 0;
  const stall = STALLS[item.itemId];
  const fee = RIDES[item.itemId]?.ticket ?? AMENITIES[item.itemId]?.fee ?? LODGES[item.itemId]?.fee;
  const seats = TABLE_SEATS[item.itemId]?.length ?? AMENITIES[item.itemId]?.spots.length ?? LODGES[item.itemId]?.beds;
  const price = paidPrice(item.itemId);
  const refund = price !== null && item.itemState?.opened ? Math.floor(price * REFUND_RATE) : 0;
  const earns = !!(stall || fee !== undefined);

  return <div className="manage-card" role="dialog" aria-label={`${item.name} 관리`}>
    <div className="manage-head">
      <span className="manage-icon" aria-hidden="true">{item.icon}</span>
      <div className="flex-1 min-w-0"><strong>{item.name}</strong><small>{KIND_LABEL(item.itemId)}</small></div>
      <button type="button" onClick={onClose} aria-label="닫기">✕</button>
    </div>
    {earns && <div className="manage-earned"><span>누적 수익</span><strong>🪙 {earned}</strong></div>}
    <ul className="manage-facts">
      {fee !== undefined && <li><span>손님 이용료</span><b>🪙 {fee} / 회</b></li>}
      {seats !== undefined && <li><span>{TABLE_SEATS[item.itemId] ? '좌석' : LODGES[item.itemId] ? '침대' : '동시 이용'}</span><b>{seats}명</b></li>}
      {price !== null && <li><span>건설 비용</span><b>🪙 {price}</b></li>}
      {!earns && !TABLE_SEATS[item.itemId] && <li><span>역할</span><b>섬을 꾸며 레벨을 올려요</b></li>}
    </ul>
    {stall && <div className="manage-menu">{stall.menu.map(m => <span key={m.name}>{m.icon} {m.name} <b>🪙{m.cost}</b></span>)}</div>}
    {stall?.menu.some(m => !m.drink && !m.souvenir) && <p className="manage-tip">🍽️ 손님은 음식을 테이블에 앉아서 먹어요. 근처에 테이블을 두세요.</p>}
    <div className="manage-actions">
      <button type="button" onClick={onMove}>↔️ 옮기기·회전</button>
      <button type="button" className={confirmRemove ? 'danger confirm' : 'danger'} onClick={() => (confirmRemove ? onRemove() : setConfirmRemove(true))}>
        {confirmRemove ? `정말 철거할까요?${refund ? ` (🪙 +${refund})` : ''}` : `🗑️ 철거${refund ? ` · 🪙 ${refund} 환불` : ''}`}
      </button>
    </div>
  </div>;
}
