import React, { useEffect, useRef, useState } from 'react';
import { X, Heart, ExternalLink } from 'lucide-react';
import { formatWon, getWishlist, SHOP_CATEGORIES, SHOP_DISCLOSURE, SHOP_LINKS_LIVE, SHOP_PRODUCTS, ShopCategory, ShopProduct, toggleWish } from '../services/wellnessShop';

/**
 * 섬 웰니스 가게 — a plain 2D sheet over the island (no 3D, no images to download), lazy-loaded from App
 * so it costs nothing until it is opened. Prototype: prices and links are placeholders.
 */
export default function WellnessShop({ open, focus, onClose }: { open: boolean; focus?: string; onClose: () => void }) {
  const [cat, setCat] = useState<ShopCategory | 'all'>('all');
  const [wish, setWish] = useState<string[]>(getWishlist);
  const [note, setNote] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setNote(null);
    if (focus) {
      setCat('all');
      requestAnimationFrame(() => listRef.current?.querySelector(`[data-product="${focus}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, focus, onClose]);

  if (!open) return null;
  const shown = cat === 'all' ? SHOP_PRODUCTS : SHOP_PRODUCTS.filter(p => p.category === cat);

  const visit = (p: ShopProduct) => {
    if (SHOP_LINKS_LIVE && p.link) { window.open(p.link, '_blank', 'noopener,noreferrer'); return; }
    setNote(p.id);
  };

  return <div className="wellness-shop-backdrop" onClick={onClose}>
    <section role="dialog" aria-label="섬 웰니스 가게" className="wellness-shop" onClick={e => e.stopPropagation()}>
      <header className="ws-head">
        <div>
          <h2>🛍️ 섬 웰니스 가게</h2>
          <p>섬에서 쉬던 그 느낌, 집에서도 이어가요</p>
        </div>
        <button type="button" className="ws-close" onClick={onClose} aria-label="가게 닫기"><X size={18} /></button>
      </header>
      <p className="ws-disclosure">{SHOP_DISCLOSURE}</p>
      <div className="ws-chips" role="tablist" aria-label="상품 종류">
        {SHOP_CATEGORIES.map(c => <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>{c.label}</button>)}
      </div>
      <div className="ws-grid" ref={listRef}>
        {shown.map(p => {
          const wished = wish.includes(p.id);
          return <article key={p.id} data-product={p.id} className={`ws-card ${focus === p.id ? 'focus' : ''}`}>
            <div className="ws-tile" style={{ background: `radial-gradient(circle at 35% 30%, ${p.tint[0]} 0%, ${p.tint[1]} 85%)` }}>
              <span className="ws-emoji" aria-hidden="true">{p.emoji}</span>
              <span className="ws-ad">광고</span>
              {p.badge && <span className="ws-badge">{p.badge}</span>}
              <button type="button" className={`ws-wish ${wished ? 'on' : ''}`} aria-pressed={wished} aria-label={wished ? `${p.name} 찜 빼기` : `${p.name} 찜하기`} onClick={() => setWish(toggleWish(p.id))}>
                <Heart size={15} fill={wished ? '#f28aa5' : 'none'} />
              </button>
            </div>
            <h3>{p.name}</h3>
            <p className="ws-blurb">{p.blurb}</p>
            <strong className="ws-price">{formatWon(p.price)}</strong>
            {p.gameItemName && <small className="ws-pair">🏝️ 섬 속 짝꿍: {p.gameItemName}</small>}
            <button type="button" className="ws-visit" onClick={() => visit(p)}>구경하러 가기 <ExternalLink size={13} /></button>
            {note === p.id && <small role="status" className="ws-note">판매 링크는 아직 연결 전이에요 (시제품)</small>}
          </article>;
        })}
      </div>
      <footer className="ws-foot">가격과 사진은 예시예요. 구매는 판매처 페이지에서 이뤄지고, 게임 속 아이템과는 따로예요.</footer>
    </section>
  </div>;
}
