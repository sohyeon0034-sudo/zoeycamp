import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronLeft, Heart, Plus, Trash2, X } from 'lucide-react';
import { GameState } from '../types';
import { loadStore, logStore, MEMO_MAX, MERCHANT_NAME, openRealProduct, StoreData, StoreItem, toyFor, WishState, wishOf } from '../services/wishStore';
import { spotForIsland } from '../services/travelPicks';
import TravelPicks from './TravelPicks';

/**
 * 마이마이섬 셀렉트숍 (docs/WISH_STORE.md): theme shelves → product sheet (입혀보기 / 내 서랍에 넣기 / 진짜 상품 보기)
 * → my wish baskets. Lazy-loaded; product data loads only when the shop opens. Nothing here gives rewards.
 */
const bucketTitle = (b: { id: string; title: string }) => b.id === 'default' ? '기본 서랍' : b.title;

export default function WellnessShop({ open, focus, onClose, visiting, onTravel, game, setGame, onTryOn }: {
  open: boolean; focus?: string; onClose: () => void;
  visiting?: string | null; onTravel?: (island: string) => void;
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>;
  /** Put the toy version on her for a moment (the shop closes so you can see it). */
  onTryOn: (item: StoreItem) => void;
}) {
  const visitSpot = spotForIsland(visiting);
  const [data, setData] = useState<StoreData | null>(null);
  const [tab, setTab] = useState<'shelf' | 'travel' | 'wish'>(visitSpot && !focus ? 'travel' : 'shelf');
  const [detail, setDetail] = useState<string | null>(focus ?? null);
  const [saving, setSaving] = useState(false);
  const [memo, setMemo] = useState(''), [bucketPick, setBucketPick] = useState('default');
  const [bucketView, setBucketView] = useState('default');
  const [newBucket, setNewBucket] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const wish = wishOf(game.wish);
  const setWish = (f: (w: WishState) => WishState) => setGame(prev => ({ ...prev, wish: f(wishOf(prev.wish)) }));

  useEffect(() => {
    if (!open) return;
    logStore('visit');
    loadStore().then(setData);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  useEffect(() => { if (open && focus) { setTab('shelf'); setDetail(focus); } }, [open, focus]);
  useEffect(() => { setSaving(false); setMemo(''); setNote(null); }, [detail]);

  const byId = useMemo(() => new Map((data?.items ?? []).map(i => [i.id, i])), [data]);
  if (!open) return null;
  const item = detail ? byId.get(detail) : undefined;
  const savedIn = (id: string) => wish.entries.filter(e => e.itemId === id);
  const disclosure = data?.disclosure.coupang;

  const save = () => {
    if (!item) return;
    setWish(w => w.entries.some(e => e.itemId === item.id && e.bucketId === bucketPick) ? w
      : { ...w, entries: [...w.entries, { itemId: item.id, bucketId: bucketPick, memo: memo.trim().slice(0, MEMO_MAX), owned: false, addedAt: new Date().toISOString() }] });
    logStore('save', item.id);
    setSaving(false); setMemo('');
    setNote(`'${bucketTitle(wish.buckets.find(b => b.id === bucketPick) ?? { id: 'default', title: '' })}'에 넣었어요`);
  };

  const Tile = ({ it, big }: { it: StoreItem; big?: boolean }) => <div className={`wsx-tile ${big ? 'big' : ''}`}>
    {it.imageUrl ? <img src={it.imageUrl} alt="" width={300} height={300} decoding="async" onLoad={e => e.currentTarget.classList.add('on')} /> : <span>{it.name}</span>}
  </div>;

  return <div className="wellness-shop-backdrop" onClick={onClose}>
    <section role="dialog" aria-label="마이마이섬 셀렉트숍" className="wellness-shop wsx" onClick={e => e.stopPropagation()}>
      <header className="ws-head">
        <div><h2>마이마이섬 셀렉트숍</h2><p>섬에서 먼저 입어 보고, 마음에 들면 서랍에 넣어 두기</p></div>
        <button type="button" className="ws-close" onClick={onClose} aria-label="숍 닫기"><X size={18} /></button>
      </header>
      {disclosure && !item && <p className="ws-disclosure">{disclosure}</p>}

      {item ? <div className="wsx-detail">
        <p className="ws-disclosure wsx-disc">{data!.disclosure[item.merchant]}</p>
        <button type="button" className="wsx-back" onClick={() => setDetail(null)}><ChevronLeft size={16} />{tab === 'wish' ? '내 서랍' : '진열대'}</button>
        <Tile it={item} big />
        <h3 className="wsx-name">{item.name}</h3>
        <p className="wsx-comment">{item.comment}</p>
        <p className="wsx-price">가격은 {MERCHANT_NAME[item.merchant]}에서 확인</p>
        {(() => { const toy = toyFor(item.toyItemId); return toy && <p className="wsx-toy">게임 속 토이 버전 · {toy.name}{toy.kind === 'place' ? ' (섬에 놓는 가구)' : ''}</p>; })()}
        <div className="wsx-actions">
          {(() => { const toy = toyFor(item.toyItemId); return toy && toy.kind !== 'place' && <button type="button" className="wsx-try" onClick={() => { logStore('tryon', item.id); onTryOn(item); }}>캐릭터에게 입혀보기</button>; })()}
          <button type="button" className={`wsx-save ${savedIn(item.id).length ? 'on' : ''}`} onClick={() => { setSaving(s => !s); setBucketPick(wish.buckets[0].id); }}>
            <Heart size={15} fill={savedIn(item.id).length ? 'currentColor' : 'none'} />{savedIn(item.id).length ? '다른 서랍에도 넣기' : '내 서랍에 넣기'}
          </button>
        </div>
        {saving && <div className="wsx-form">
          <input value={memo} maxLength={MEMO_MAX} onChange={e => setMemo(e.target.value)} placeholder="한 줄 메모 (예: 다음 달 월급날 살 거야)" aria-label="메모" />
          <div className="wsx-buckets">{wish.buckets.map(b => <button key={b.id} type="button" className={bucketPick === b.id ? 'on' : ''} onClick={() => setBucketPick(b.id)}>{bucketTitle(b)}</button>)}</div>
          <button type="button" className="wsx-confirm" onClick={save}>넣기</button>
        </div>}
        {note && <p className="wsx-note" role="status">{note}</p>}
        {savedIn(item.id).length > 0 && <p className="wsx-in">넣어 둔 서랍 · {savedIn(item.id).map(e => wish.buckets.find(b => b.id === e.bucketId)).filter(Boolean).map(b => bucketTitle(b!)).join(', ')}</p>}
        {/* The outbound link sits apart from the game buttons, in a quieter style, and gives nothing. */}
        <div className="wsx-out">
          {item.sample ? <span className="wsx-out-off">예시 상품이에요 · 링크 연결 전</span>
            : <button type="button" className="wsx-outlink" onClick={() => openRealProduct(item)}>진짜 상품 보기 <ArrowUpRight size={14} /></button>}
          <small>{MERCHANT_NAME[item.merchant]} 페이지가 새 창으로 열려요. 실제 상품을 사도 게임 속 아이템이 생기지는 않아요.</small>
        </div>
      </div> : <>
        <div className="ws-tabs" role="tablist" aria-label="숍 코너">
          {([['shelf', '진열대'], ['travel', '여행 추천템'], ['wish', `내 서랍${wish.entries.length ? ` ${wish.entries.length}` : ''}`]] as const).map(([id, l]) =>
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{l}</button>)}
        </div>
        {tab === 'travel' && <TravelPicks initialSpot={visitSpot?.id} onTravel={onTravel} />}

        {tab === 'shelf' && <div className="wsx-body">
          {!data && <p className="ws-empty">진열대를 꺼내는 중…</p>}
          {data && !data.items.length && <p className="ws-empty">새 진열대를 준비하고 있어요. 조금만 기다려 주세요.</p>}
          {data?.sample && <p className="wsx-sample">관리자 미리보기 · store-items.json에 상품을 채우기 전 예시 진열대예요</p>}
          {data?.themes.map(t => { const list = data.items.filter(i => i.themeIds.includes(t.id)); if (!list.length) return null;
            return <section key={t.id} className="wsx-shelf">
              <h3>{t.title}</h3><p>{t.subtitle}</p>
              <div className="wsx-row">{list.map(i => <button key={i.id} type="button" className="wsx-card" onClick={() => setDetail(i.id)}>
                <Tile it={i} />{savedIn(i.id).length > 0 && <Heart className="wsx-heart" size={14} fill="currentColor" />}
                <b>{i.name}</b><small>{i.comment}</small>
              </button>)}</div>
            </section>; })}
        </div>}

        {tab === 'wish' && <div className="wsx-body">
          <div className="wsx-buckets wsx-bucket-tabs">
            {wish.buckets.map(b => <button key={b.id} type="button" className={bucketView === b.id ? 'on' : ''} onClick={() => setBucketView(b.id)}>{bucketTitle(b)} <em>{wish.entries.filter(e => e.bucketId === b.id).length}</em></button>)}
            {newBucket == null ? <button type="button" className="wsx-add" onClick={() => setNewBucket('')}><Plus size={14} />새 서랍</button>
              : <form className="wsx-newb" onSubmit={e => { e.preventDefault(); const t = newBucket.trim().slice(0, 14); if (!t) return; const id = `b${Date.now().toString(36)}`; setWish(w => ({ ...w, buckets: [...w.buckets, { id, title: t, emoji: '', createdAt: new Date().toISOString() }] })); setBucketView(id); setNewBucket(null); }}>
                <input autoFocus value={newBucket} maxLength={14} onChange={e => setNewBucket(e.target.value)} placeholder="예: 발리 여행" aria-label="새 서랍 이름" /><button type="submit">만들기</button></form>}
          </div>
          {(() => { const list = wish.entries.filter(e => e.bucketId === bucketView);
            return <>
              {list.length === 0 && <p className="ws-empty">진열대에서 마음에 드는 걸 서랍에 넣어 보세요.</p>}
              <ul className="wsx-list">{list.map(e => { const it = byId.get(e.itemId);
                const patch = (p: Partial<typeof e>) => setWish(w => ({ ...w, entries: w.entries.map(x => x.itemId === e.itemId && x.bucketId === e.bucketId ? { ...x, ...p } : x) }));
                return <li key={e.itemId} className={e.owned ? 'owned' : ''}>
                  <button type="button" className="wsx-li-main" onClick={() => it && setDetail(it.id)} disabled={!it}>{it ? <Tile it={it} /> : <div className="wsx-tile" />}<b>{it?.name ?? '진열대에서 내려간 상품'}</b></button>
                  <input className="wsx-memo" defaultValue={e.memo} maxLength={MEMO_MAX} placeholder="메모 남기기" aria-label="메모" onBlur={ev => ev.target.value !== e.memo && patch({ memo: ev.target.value.trim() })} />
                  <div className="wsx-li-act">
                    <button type="button" aria-pressed={e.owned} className={e.owned ? 'on' : ''} onClick={() => patch({ owned: !e.owned })}>{e.owned ? '샀어요 ✓' : '샀어요'}</button>
                    <button type="button" aria-label="서랍에서 빼기" onClick={() => setWish(w => ({ ...w, entries: w.entries.filter(x => !(x.itemId === e.itemId && x.bucketId === e.bucketId)) }))}><Trash2 size={14} /></button>
                  </div>
                </li>; })}</ul>
              {bucketView !== 'default' && <button type="button" className="wsx-delb" onClick={() => { setWish(w => ({ buckets: w.buckets.filter(b => b.id !== bucketView), entries: w.entries.filter(x => x.bucketId !== bucketView) })); setBucketView('default'); }}>이 서랍 지우기</button>}
            </>; })()}
        </div>}
      </>}
    </section>
  </div>;
}
