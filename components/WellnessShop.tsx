import ProductArt, { hasProductArt } from './ProductArt';
import React, { useEffect, useRef, useState } from 'react';
import { X, Heart, ExternalLink } from 'lucide-react';
import { formatWon, getWishlist, sampleImage, SHOP_CATEGORIES, SHOP_DISCLOSURE, SHOP_PRODUCTS, SHOP_SUBS, ShopCategory, ShopProduct, ShopSort, shopLikes, shopViews, toggleWish } from '../services/wellnessShop';
import { spotForIsland } from '../services/travelPicks';
import TravelPicks from './TravelPicks';

/**
 * 섬 웰니스 가게 — a plain 2D sheet over the island (no 3D, no images to download), lazy-loaded from App
 * so it costs nothing until it is opened. Products open their 쿠팡 파트너스 link only when tapped.
 */
export default function WellnessShop({ open, focus, onClose, visiting, onTravel }: {
  open: boolean; focus?: string; onClose: () => void;
  /** The friend island being visited: the shop then opens on the 여행 추천템 tab for that kind of trip. */
  visiting?: string | null;
  /** Sail to a friend island from the 여행 추천템 tab. */
  onTravel?: (island: string) => void;
}) {
  const visitSpot = spotForIsland(visiting);
  const [sub, setSub] = useState<string | null>(null);
  const [sort, setSort] = useState<ShopSort>('new');
  const [tab, setTab] = useState<'wellness' | 'travel' | 'wish'>(visitSpot && !focus ? 'travel' : 'wellness');
  const [cat, setCat] = useState<ShopCategory | 'all'>('all');
  const [wish, setWish] = useState<string[]>(getWishlist);
  const [note, setNote] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setNote(null);
    if (focus) {
      setTab('wellness');
      setCat('all');
      requestAnimationFrame(() => listRef.current?.querySelector(`[data-product="${focus}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, focus, onClose]);

  if (!open) return null;
  const subs = cat === 'all' ? [] : SHOP_SUBS[cat] ?? [];
  const subIds = subs.find(x => x.label === sub)?.ids;
  const base = tab === 'wish' ? SHOP_PRODUCTS.filter(p => wish.includes(p.id)) : SHOP_PRODUCTS.filter(p => (cat === 'all' || p.category === cat) && (!subIds || subIds.includes(p.id)));
  const likes = (p: ShopProduct) => shopLikes(p.id) + (wish.includes(p.id) ? 1 : 0);
  const shown = sort === 'new' ? [...base].reverse() : sort === 'popular' ? [...base].sort((a, b) => shopViews(b.id) - shopViews(a.id)) : [...base].sort((a, b) => likes(b) - likes(a));

  const visit = (p: ShopProduct) => {
    if (p.link) { window.open(p.link, '_blank', 'noopener,noreferrer'); return; }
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
      <div className="ws-tabs" role="tablist" aria-label="가게 코너">
        <button type="button" role="tab" aria-selected={tab === 'wellness'} className={tab === 'wellness' ? 'on' : ''} onClick={() => setTab('wellness')}>🧖 웰니스</button>
        <button type="button" role="tab" aria-selected={tab === 'travel'} className={tab === 'travel' ? 'on' : ''} onClick={() => setTab('travel')}>✈️ 여행 추천템</button>
        <button type="button" role="tab" aria-selected={tab === 'wish'} className={tab === 'wish' ? 'on' : ''} onClick={() => setTab('wish')}>♡ 찜 {wish.length > 0 ? wish.length : ''}</button>
      </div>
      {tab === 'travel' ? <TravelPicks initialSpot={visitSpot?.id} onTravel={onTravel} /> : <>
      {tab === 'wellness' && <div className="ws-chips" role="tablist" aria-label="상품 종류">
        {SHOP_CATEGORIES.map(c => <button key={c.id} type="button" role="tab" aria-selected={cat === c.id} className={cat === c.id ? 'on' : ''} onClick={() => { setCat(c.id); setSub(null); }}>{c.label}</button>)}
      </div>}
      {tab === 'wellness' && subs.length > 1 && <div className="ws-subs" role="group" aria-label="세부 종류">
        {[null, ...subs.map(x => x.label)].map(l => <button key={l ?? 'all'} type="button" aria-pressed={sub === l} className={sub === l ? 'on' : ''} onClick={() => setSub(l)}>{l ?? '모두'}</button>)}
      </div>}
      <div className="ws-sort" role="group" aria-label="정렬">
        <span>{shown.length}개</span>
        {([['new', '최신순'], ['popular', '인기순'], ['liked', '좋아요순']] as const).map(([id, l]) => <button key={id} type="button" aria-pressed={sort === id} className={sort === id ? 'on' : ''} onClick={() => setSort(id)}>{l}</button>)}
      </div>
      {tab === 'wish' && shown.length === 0 && <p className="ws-empty">마음에 드는 상품의 ♡를 누르면 여기 모여요.</p>}
      <div className="ws-grid" ref={listRef}>
        {shown.map(p => {
          const wished = wish.includes(p.id);
          return <article key={p.id} data-product={p.id} className={`ws-card ${focus === p.id ? 'focus' : ''}`}>
            <div className="ws-tile" style={{ background: `radial-gradient(circle at 35% 30%, ${p.tint[0]} 0%, ${p.tint[1]} 85%)` }}>
              {(p.image ?? sampleImage(p.id)) ? <img className="ws-photo" src={p.image ?? sampleImage(p.id)} alt="" loading="lazy" /> : hasProductArt(p.id) ? <span className="ws-art"><ProductArt id={p.id} /></span> : <span className="ws-emoji" aria-hidden="true">{p.emoji}</span>}
              {p.badge && <span className="ws-badge">{p.badge}</span>}
              <button type="button" className={`ws-wish ${wished ? 'on' : ''}`} aria-pressed={wished} aria-label={wished ? `${p.name} 찜 빼기` : `${p.name} 찜하기`} onClick={() => setWish(toggleWish(p.id))}>
                <Heart size={15} fill={wished ? '#f28aa5' : 'none'} />
              </button>
              <span className="ws-likes" aria-label={`좋아요 ${likes(p)}개`}>♥ {likes(p).toLocaleString()}</span>
            </div>
            <h3>{p.name}</h3>
            <p className="ws-blurb">{p.blurb}</p>
            {p.link ? <strong className="ws-price ws-price-live">가격은 쿠팡에서 확인</strong> : p.price != null && <strong className="ws-price">{formatWon(p.price)} </strong>}
            {p.gameItemName && <small className="ws-pair">🏝️ 섬 속 짝꿍: {p.gameItemName}</small>}
            <button type="button" className="ws-visit" onClick={() => visit(p)}>쿠팡에서 보기 <ExternalLink size={13} /></button>
            {note === p.id && <small role="status" className="ws-note">쿠팡 링크를 아직 연결하지 않았어요</small>}
          </article>;
        })}
      </div>
      </>}
      <footer className="ws-foot">구매와 배송·환불은 쿠팡에서 이뤄져요. 실제 상품을 사도 게임 속 아이템이 생기지는 않아요.</footer>
    </section>
  </div>;
}
