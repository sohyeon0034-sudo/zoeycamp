import React, { useState } from 'react';
import { ChevronLeft, Trash2 } from 'lucide-react';
import { GameState } from '../types';
import { BOOK_STATUS, BookStatus, MyBook, newId, photoToCover } from '../services/myMedia';

const day = (t?: number) => { if (!t) return ''; const d = new Date(t); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };

/** One book's reading log: cover (tap to change), status, stars, dates and my notes / favourite lines. */
export default function BookLog({ book, setGame, onBack, onToast }: { book: MyBook; setGame: React.Dispatch<React.SetStateAction<GameState>>; onBack: () => void; onToast: (t: string) => void }) {
  const [text, setText] = useState(''), [page, setPage] = useState('');
  const patch = (p: Partial<MyBook>) => setGame(prev => ({ ...prev, myBooks: (prev.myBooks ?? []).map(b => b.id === book.id ? { ...b, ...p } : b) }));
  const setStatus = (s: BookStatus) => patch({ status: s, ...(s === 'reading' && !book.startedAt ? { startedAt: Date.now() } : {}), ...(s === 'done' ? { doneAt: Date.now() } : { doneAt: undefined }) });
  const addNote = () => {
    const t = text.trim().slice(0, 300); if (!t) return;
    patch({ notes: [...(book.notes ?? []), { id: newId(), at: Date.now(), text: t, page: page.trim().slice(0, 8) || undefined }], ...(book.status ? {} : { status: 'reading', startedAt: Date.now() }) });
    setText(''); setPage(''); onToast('📝 독서 기록을 남겼어요');
  };
  const notes = [...(book.notes ?? [])].reverse();
  return <div className="bl">
    <button type="button" className="bl-back" onClick={onBack}><ChevronLeft size={16} />책장으로</button>
    <div className="bl-head">
      <label className="bl-cover" style={book.cover ? { backgroundImage: `url(${book.cover})` } : undefined} aria-label="표지 사진 바꾸기">
        {!book.cover && <span>{book.title}</span>}
        <em>표지 바꾸기</em>
        <input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { patch({ cover: await photoToCover(f, 240, 340) }); } catch { onToast('사진을 읽지 못했어요.'); } }} />
      </label>
      <div className="bl-info">
        <b>{book.title}</b>
        {book.author && <small>{book.author}</small>}
        <div className="bl-stars" role="radiogroup" aria-label="별점">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" role="radio" aria-checked={book.rating === n} aria-label={`${n}점`} className={(book.rating ?? 0) >= n ? 'on' : ''} onClick={() => patch({ rating: book.rating === n ? undefined : n })}>★</button>)}</div>
        <p className="bl-dates">{book.startedAt ? `시작 ${day(book.startedAt)}` : '아직 시작 전'}{book.doneAt ? ` · 완독 ${day(book.doneAt)}` : ''}</p>
      </div>
    </div>
    <div className="bl-status" role="radiogroup" aria-label="읽기 상태">{(Object.keys(BOOK_STATUS) as BookStatus[]).map(s => <button key={s} type="button" role="radio" aria-checked={book.status === s} className={book.status === s ? 'on' : ''} onClick={() => setStatus(s)}>{BOOK_STATUS[s]}</button>)}</div>
    <div className="bl-write">
      <textarea value={text} onChange={e => setText(e.target.value)} rows={3} maxLength={300} placeholder="마음에 남은 문장이나 오늘 읽은 느낌을 적어요" aria-label="독서 기록" />
      <div className="bl-write-row"><input value={page} onChange={e => setPage(e.target.value)} placeholder="쪽 (선택)" inputMode="numeric" maxLength={8} aria-label="쪽수" /><button type="button" className="mt-save" disabled={!text.trim()} onClick={addNote}>기록하기</button></div>
    </div>
    <h4 className="bl-title">독서 기록 {notes.length ? `· ${notes.length}` : ''}</h4>
    {notes.length === 0 ? <p className="mt-empty">아직 기록이 없어요. 첫 문장을 남겨 볼까요?</p>
      : <ul className="bl-notes">{notes.map(n => <li key={n.id}>
        <p>{n.text}</p>
        <small>{day(n.at)}{n.page ? ` · p.${n.page}` : ''}</small>
        <button type="button" className="mt-icon" aria-label="기록 지우기" onClick={() => patch({ notes: (book.notes ?? []).filter(x => x.id !== n.id) })}><Trash2 size={13} /></button>
      </li>)}</ul>}
  </div>;
}
