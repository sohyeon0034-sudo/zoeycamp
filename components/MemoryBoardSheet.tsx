import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { GameState } from '../types';
import { MAX_MEMORIES, newId, photoToCover } from '../services/myMedia';

const TAPE = ['#ffd6a5', '#cdeac0', '#bde0fe', '#ffc8dd', '#fff1a8'];
const fmtDay = (t: number) => { const d = new Date(t); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };

/** Memory board: pin my own photos (polaroids) and little notes; the last 8 show on the board in the island. */
export default function MemoryBoardSheet({ game, setGame, open, onClose, onToast }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; open: boolean; onClose: () => void; onToast: (t: string) => void;
}) {
  const [adding, setAdding] = useState(false), [photo, setPhoto] = useState<string | undefined>(), [memo, setMemo] = useState('');
  if (!open) return null;
  const list = game.memories ?? [];
  const reset = () => { setAdding(false); setPhoto(undefined); setMemo(''); };
  const save = () => {
    const m = memo.trim().slice(0, 80);
    if (!m && !photo) return;
    setGame(prev => ({ ...prev, memories: [...(prev.memories ?? []), { id: newId(), photo, memo: m, at: Date.now() }].slice(-MAX_MEMORIES) }));
    onToast('📌 추억 기록판에 붙였어요!');
    reset();
  };
  return <div className="pd-backdrop" onClick={onClose}>
    <section className="pd-sheet mb-sheet" role="dialog" aria-modal="true" aria-label="추억 기록판" onClick={e => e.stopPropagation()}>
      <header className="pd-head"><h2>📌 추억 기록판</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
      <div className="mb-cork">
        {list.length === 0 && !adding && <p className="mb-empty">좋았던 날의 사진과 한 줄 메모를 붙여 보세요.<br />최근 8장이 섬의 기록판에 걸려요.</p>}
        <div className="mb-grid">{[...list].reverse().map((m, i) => <figure key={m.id} className={`mb-pol ${m.photo ? '' : 'note'}`} style={{ transform: `rotate(${((i * 37) % 7) - 3}deg)` }}>
          <i className="mb-tape" style={{ background: TAPE[i % TAPE.length] }} aria-hidden="true" />
          {m.photo && <img src={m.photo} alt="" />}
          <figcaption>{m.memo && <span>{m.memo}</span>}<small>{fmtDay(m.at)}</small></figcaption>
          <button type="button" className="mt-del" aria-label="떼기" onClick={() => setGame(prev => ({ ...prev, memories: (prev.memories ?? []).filter(x => x.id !== m.id) }))}><Trash2 size={13} /></button>
        </figure>)}</div>
      </div>
      {adding ? <div className="mt-form">
        <label className="mt-pick sq" style={photo ? { backgroundImage: `url(${photo})` } : undefined} aria-label="사진 올리기">
          {!photo && <span>📷<small>사진 (선택)</small></span>}
          <input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { setPhoto(await photoToCover(f, 320, 320)); } catch { onToast('사진을 읽지 못했어요.'); } }} />
        </label>
        <div className="mt-fields">
          <textarea className="mb-memo" value={memo} onChange={e => setMemo(e.target.value)} placeholder="오늘의 한 줄 메모" maxLength={80} aria-label="메모" rows={3} />
          <div className="mt-actions"><button type="button" className="mt-cancel" onClick={reset}>취소</button><button type="button" className="mt-save" disabled={!memo.trim() && !photo} onClick={save}>붙이기</button></div>
        </div>
      </div> : <button type="button" className="mt-add" onClick={() => setAdding(true)}><Plus size={16} />사진 · 메모 붙이기</button>}
    </section>
  </div>;
}
