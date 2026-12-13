import React, { useState } from 'react';
import { X, Plus, Trash2, Play, ChevronUp } from 'lucide-react';
import { GameState } from '../types';
import { HERE_STATION, isBusy, LISTEN_COURSES, startActivity } from '../services/timedActivities';
import BookLog from './BookLog';
import { BOOK_STATUS, MAX_ALBUMS, MAX_BOOKS, MAX_SONGS, MyAlbum, myAlbumCourseId, newId, photoToCover } from '../services/myMedia';

export type TasteTab = 'books' | 'albums' | 'playlist';

/** "My taste": my bookshelf, my records/CDs and my phone playlist, each with my own pictures and words. */
export default function MyTasteSheet({ game, setGame, open, tab, setTab, onClose, onToast }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState>>; open: boolean; tab: TasteTab; setTab: (t: TasteTab) => void; onClose: () => void; onToast: (t: string) => void;
}) {
  const [title, setTitle] = useState(''), [who, setWho] = useState(''), [cover, setCover] = useState<string | undefined>(), [kind, setKind] = useState<'LP' | 'CD'>('LP');
  const [adding, setAdding] = useState(false);
  const [bookId, setBookId] = useState<string | null>(null);
  if (!open) return null;
  const reset = () => { setTitle(''); setWho(''); setCover(undefined); setAdding(false); };
  const pick = async (f: File | undefined, w: number, h: number) => { if (!f) return; try { setCover(await photoToCover(f, w, h)); } catch { onToast('사진을 읽지 못했어요. 다른 사진으로 해 볼까요?'); } };
  const books = game.myBooks ?? [], albums = game.myAlbums ?? [], songs = game.myPlaylist ?? [];
  const busy = isBusy(game);
  const play = (song: { title: string; artist?: string; cover?: string }) => setGame(prev => ({ ...prev, nowPlaying: { ...song, at: Date.now() } }));
  const listen = (courseId: string, a?: MyAlbum) => {
    if (busy) { onToast('하던 일을 마친 뒤에 들을 수 있어요.'); return; }
    const c = LISTEN_COURSES.find(x => x.id === courseId);
    setGame(prev => ({ ...startActivity(prev, 'listen', courseId, HERE_STATION), nowPlaying: { title: a?.title ?? c?.name ?? '', artist: a?.artist, cover: a?.cover, at: Date.now() } }));
    onClose();
  };
  const save = () => {
    const t = title.trim().slice(0, 40), w = who.trim().slice(0, 30) || undefined;
    if (!t) return;
    if (tab === 'books') setGame(prev => ({ ...prev, myBooks: [...(prev.myBooks ?? []), { id: newId(), title: t, author: w, cover }].slice(-MAX_BOOKS) }));
    if (tab === 'albums') setGame(prev => ({ ...prev, myAlbums: [...(prev.myAlbums ?? []), { id: newId(), title: t, artist: w, cover, kind }].slice(-MAX_ALBUMS) }));
    if (tab === 'playlist') setGame(prev => ({ ...prev, myPlaylist: [...(prev.myPlaylist ?? []), { id: newId(), title: t, artist: w }].slice(-MAX_SONGS) }));
    onToast(tab === 'books' ? `📚 『${t}』을 책장에 꽂았어요. 독서 공간에서 읽을 수 있어요` : tab === 'albums' ? `${kind === 'LP' ? '💿' : '📀'} 『${t}』 추가! 바로 들어 볼까요?` : `🎧 플레이리스트에 담았어요`);
    reset();
  };
  const removeBook = (id: string) => setGame(prev => ({ ...prev, myBooks: (prev.myBooks ?? []).filter(b => b.id !== id) }));
  const removeAlbum = (id: string) => setGame(prev => ({ ...prev, myAlbums: (prev.myAlbums ?? []).filter(b => b.id !== id) }));
  const removeSong = (id: string) => setGame(prev => ({ ...prev, myPlaylist: (prev.myPlaylist ?? []).filter(b => b.id !== id) }));
  const moveUp = (i: number) => setGame(prev => { const l = [...(prev.myPlaylist ?? [])]; if (i <= 0) return prev; [l[i - 1], l[i]] = [l[i], l[i - 1]]; return { ...prev, myPlaylist: l }; });
  const label = tab === 'books' ? ['책 제목', '지은이 (선택)'] : tab === 'albums' ? ['앨범 이름', '아티스트 (선택)'] : ['노래 제목', '가수 (선택)'];
  const aspect: [number, number] = tab === 'books' ? [240, 340] : [300, 300];

  return <div className="pd-backdrop" onClick={onClose}>
    <section className="pd-sheet mt-sheet" role="dialog" aria-modal="true" aria-label="내 취향" onClick={e => e.stopPropagation()}>
      <header className="pd-head"><h2>🌿 내 취향 보관함</h2><button type="button" className="pd-close" aria-label="닫기" onClick={onClose}><X size={18} /></button></header>
      <div className="gl-tabs" role="tablist">
        {([['books', '📚 책장'], ['albums', '💿 LP · CD'], ['playlist', '🎧 플레이리스트']] as const).map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => { setTab(id); reset(); setBookId(null); }}>{l}</button>)}
      </div>

      {tab === 'books' && bookId && books.find(b => b.id === bookId) && <BookLog book={books.find(b => b.id === bookId)!} setGame={setGame} onBack={() => setBookId(null)} onToast={onToast} />}
      {tab === 'books' && !(bookId && books.find(b => b.id === bookId)) && <div className="mt-shelf">
        {books.length === 0 && !adding && <p className="mt-empty">좋아하는 책 표지를 찍거나 캡쳐해서 올리면<br />섬에서 그 책을 펼쳐 읽어요.</p>}
        <div className="mt-books">{books.map(b => <figure key={b.id} className="mt-book">
          <button type="button" className="mt-cover" style={b.cover ? { backgroundImage: `url(${b.cover})` } : undefined} onClick={() => setBookId(b.id)} aria-label={`${b.title} 독서 기록 열기`}>{!b.cover && <span>{b.title}</span>}{b.status && <i className={`mt-badge ${b.status}`}>{BOOK_STATUS[b.status]}</i>}</button>
          <figcaption><b>{b.title}</b><small>{b.rating ? '★'.repeat(b.rating) : b.author ?? ''}{b.notes?.length ? ` · 기록 ${b.notes.length}` : ''}</small></figcaption>
          <button type="button" className="mt-del" aria-label={`${b.title} 빼기`} onClick={() => removeBook(b.id)}><Trash2 size={13} /></button>
        </figure>)}</div>
        {books.length > 0 && <p className="mt-hint">책을 누르면 독서 기록을 남길 수 있어요 · 독서 공간에서 그 책을 펼쳐 읽어요</p>}
      </div>}

      {tab === 'albums' && <div>
        <ul className="mt-albums">
          {[...albums.map(a => ({ a, id: myAlbumCourseId(a.id) })), ...LISTEN_COURSES.filter(c => !c.id.startsWith('album_my_')).map(c => ({ a: undefined, id: c.id, c }))].map(({ a, id, c }: { a?: MyAlbum; id: string; c?: typeof LISTEN_COURSES[number] }) =>
            <li key={id} className="mt-album">
              <div className={`mt-disc ${(a?.kind ?? c?.tag) === 'CD' ? 'cd' : 'lp'}`}><div className="mt-sleeve" style={a?.cover ? { backgroundImage: `url(${a.cover})` } : undefined}>{!a?.cover && <span>{(a?.kind ?? c?.tag) === 'CD' ? '📀' : '💿'}</span>}</div></div>
              <div className="mt-meta"><b>{a?.title ?? c?.name}</b><small>{a ? `${a.artist ? `${a.artist} · ` : ''}${a.kind}` : `${c?.tag} · 기본 앨범`}</small></div>
              <button type="button" className="mt-play" aria-label="듣기" onClick={() => listen(id, a)}><Play size={15} fill="currentColor" /></button>
              {a && <button type="button" className="mt-del" aria-label={`${a.title} 빼기`} onClick={() => removeAlbum(a.id)}><Trash2 size={13} /></button>}
            </li>)}
        </ul>
        <p className="mt-hint">▶를 누르면 그 자리에 턴테이블(또는 CD 플레이어)을 두고 앉아서 들어요.</p>
      </div>}

      {tab === 'playlist' && <div className="mt-pl">
        <div className="mt-pl-head">
          <div className="mt-pl-art" aria-hidden="true">🎧</div>
          <div><small>PLAYLIST</small><b>{game.ownerName?.trim() ? `${game.ownerName.trim()}의 섬 플레이리스트` : '나의 섬 플레이리스트'}</b><span>{songs.length}곡</span></div>
        </div>
        {songs.length === 0 && !adding && <p className="mt-empty">요즘 자주 듣는 노래를 적어 두세요.<br />누르면 섬에 그 노래가 흐르는 것처럼 보여요.</p>}
        <ol className="mt-songs">{songs.map((s, i) => <li key={s.id} className={game.nowPlaying?.title === s.title && game.nowPlaying?.artist === s.artist ? 'on' : ''}>
          <button type="button" className="mt-song" onClick={() => play(s)}><em>{i + 1}</em><span><b>{s.title}</b>{s.artist && <small>{s.artist}</small>}</span></button>
          <button type="button" className="mt-icon" aria-label="위로" disabled={i === 0} onClick={() => moveUp(i)}><ChevronUp size={15} /></button>
          <button type="button" className="mt-icon" aria-label={`${s.title} 빼기`} onClick={() => removeSong(s.id)}><Trash2 size={13} /></button>
        </li>)}</ol>
      </div>}

      {tab === 'books' && bookId && books.some(b => b.id === bookId) ? null : adding ? <div className="mt-form">
        {tab !== 'playlist' && <label className={`mt-pick ${tab === 'books' ? 'book' : 'sq'}`} style={cover ? { backgroundImage: `url(${cover})` } : undefined} aria-label={tab === 'books' ? '책 표지 사진 올리기' : '앨범 커버 사진 올리기'}>
          {!cover && <span>📷<small>{tab === 'books' ? '표지 사진' : '커버 사진'}</small></span>}
          <input type="file" accept="image/*" onChange={e => { pick(e.target.files?.[0], aspect[0], aspect[1]); e.target.value = ''; }} />
        </label>}
        <div className="mt-fields">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder={label[0]} maxLength={40} aria-label={label[0]} />
          <input value={who} onChange={e => setWho(e.target.value)} placeholder={label[1]} maxLength={30} aria-label={label[1]} />
          {tab === 'albums' && <div className="mt-kind" role="radiogroup" aria-label="형태">{(['LP', 'CD'] as const).map(k => <button key={k} type="button" role="radio" aria-checked={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{k === 'LP' ? '💿 LP' : '📀 CD'}</button>)}</div>}
          <div className="mt-actions"><button type="button" className="mt-cancel" onClick={reset}>취소</button><button type="button" className="mt-save" disabled={!title.trim()} onClick={save}>담기</button></div>
        </div>
      </div> : <button type="button" className="mt-add" onClick={() => setAdding(true)}><Plus size={16} />{tab === 'books' ? '책 꽂기' : tab === 'albums' ? '앨범 추가' : '노래 추가'}</button>}
    </section>
  </div>;
}
