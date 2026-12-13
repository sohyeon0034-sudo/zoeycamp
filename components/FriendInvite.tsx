import React, { useState } from 'react';
import { GameState } from '../types';
import { encodeCard, encodeSave, extractCode, makeFriendCard, makeIslandCard, shareUrl } from '../services/shareLinks';

/** Invite panel: send my island or my character as a link, or open a link a friend sent. */
export default function FriendInvite({ open, game, setGame, onClose, onOpenCode, visiting }: {
  open: boolean; game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; onClose: () => void;
  onOpenCode: (text: string) => void; visiting: string | null;
}) {
  const [link, setLink] = useState<{ kind: 'island' | 'friend' | 'save'; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [paste, setPaste] = useState('');
  if (!open) return null;
  const name = game.profileName ?? '';
  const make = async (kind: 'island' | 'friend' | 'save') => {
    const who = name.trim() || '섬 주인';
    const code = kind === 'save' ? await encodeSave(game) : await encodeCard(kind === 'island' ? makeIslandCard(game, who) : makeFriendCard(game, who));
    setLink({ kind, url: shareUrl(code, kind) });
    setCopied(false);
  };
  const copy = async () => {
    if (!link) return;
    try { await navigator.clipboard.writeText(link.url); setCopied(true); } catch { setCopied(false); }
  };
  const share = async () => {
    if (!link || !navigator.share) return copy();
    try { await navigator.share({ title: '해피 아일랜드', text: link.kind === 'island' ? `${name || '내'} 섬에 놀러 와!` : `${name || '나'}를 네 섬에 초대해줘!`, url: link.url }); } catch { /* cancelled */ }
  };
  return <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/25 p-4" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-label="친구 초대" className="w-full max-w-sm max-h-[85vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4" onClick={e => e.stopPropagation()}>
      <div className="flex justify-between items-center"><h2 className="font-black text-lg text-[#191f28]">💌 친구 초대</h2><button type="button" className="dialog-close" aria-label="닫기" onClick={onClose}>✕</button></div>
      <p className="text-xs text-slate-500 leading-5">가입 없이 링크로 주고받아요. 링크에는 섬 배치와 캐릭터 모습만 담기고, 사진·편지·조개조각은 담기지 않아요. 받은 시점의 모습을 보여주는 방식이라 실시간은 아니에요.</p>
      <div>
        <label htmlFor="invite-name" className="block text-xs font-bold text-slate-600 mb-1">내 이름</label>
        <input id="invite-name" maxLength={12} value={name} onChange={e => { const v = e.target.value; setGame(prev => ({ ...prev, profileName: v })); setLink(null); }} placeholder="친구에게 보일 이름" className="w-full rounded-xl border border-[#e5e8eb] bg-white px-3 py-2 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button disabled={!!visiting} onClick={() => make('island')} className="rounded-2xl bg-[#191f28] text-white p-3 text-left disabled:opacity-40"><span className="block text-lg">🏝️</span><span className="block text-xs font-bold">내 섬으로 초대</span><span className="block text-[10px] opacity-80">친구가 내 섬을 구경해요</span></button>
        <button onClick={() => make('friend')} className="rounded-2xl bg-[#2f9e6b] text-white p-3 text-left"><span className="block text-lg">🙋</span><span className="block text-xs font-bold">내 캐릭터 보내기</span><span className="block text-[10px] opacity-80">친구 섬에 내가 놀러 가요</span></button>
      </div>
      {visiting && <p className="text-[11px] text-amber-700">섬 초대 링크는 내 섬에 있을 때 만들 수 있어요.</p>}
      {link && <div className="rounded-2xl bg-white border border-[#e5e8eb] p-3 space-y-2">
        <p className="text-xs font-bold text-[#191f28]">{link.kind === 'island' ? '🏝️ 섬 초대 링크' : link.kind === 'save' ? '📦 내 섬 옮기기 링크 (나만 쓰기)' : '🙋 캐릭터 카드 링크'} · {link.url.length.toLocaleString()}자</p>
        {link.kind === 'save' && <p className="text-[11px] text-amber-700 leading-4">이 링크를 폰에서 열면 폰의 섬이 지금 섬으로 바뀌어요. 내 모든 진행 상황이 들어 있으니 다른 사람에게는 보내지 마세요.</p>}
        <textarea readOnly value={link.url} rows={3} className="w-full rounded-lg bg-slate-50 p-2 text-[10px] text-slate-500 break-all" onFocus={e => e.currentTarget.select()} aria-label="초대 링크" />
        <div className="flex gap-2">
          <button onClick={copy} className="flex-1 rounded-xl bg-[#f2f4f6] py-2 text-xs font-bold text-[#333d4b]">{copied ? '✓ 복사했어요' : '링크 복사'}</button>
          {typeof navigator !== 'undefined' && 'share' in navigator && <button onClick={share} className="flex-1 rounded-xl bg-[#191f28] py-2 text-xs font-bold text-white">공유하기</button>}
        </div>
      </div>}
      <div className="border-t pt-4 space-y-2">
        <p className="text-xs font-bold text-slate-600">📱 다른 기기로 내 섬 옮기기</p>
        <p className="text-[11px] text-slate-500 leading-4">컴퓨터와 폰은 저장이 따로예요. 링크를 만들어 나에게 보내고 폰에서 열면 지금 섬(아이템·동물·옷·조개조각·진행도)을 그대로 이어서 할 수 있어요. 사진은 빠져요.</p>
        <button disabled={!!visiting} onClick={() => make('save')} className="w-full rounded-xl bg-slate-800 py-2 text-xs font-bold text-white disabled:opacity-40">📦 내 섬 옮기기 링크 만들기</button>
      </div>
      <div className="border-t pt-4 space-y-2">
        <label htmlFor="invite-paste" className="block text-xs font-bold text-slate-600">친구에게 받은 링크 열기</label>
        <textarea id="invite-paste" rows={2} value={paste} onChange={e => setPaste(e.target.value)} placeholder="받은 링크를 붙여 넣어요" className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs" />
        <button disabled={!extractCode(paste)} onClick={() => { onOpenCode(paste); setPaste(''); }} className="w-full rounded-xl bg-[#2f9e6b] py-2 text-xs font-black text-white disabled:opacity-40">열기</button>
      </div>
    </section>
  </div>;
}
