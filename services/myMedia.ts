import type { GameState } from '../types';
import { BOOKS, LISTEN_COURSES } from './timedActivities';

/**
 * "My taste": books, records/CDs and a phone playlist the player adds themself, with their own cover photos.
 * Books join the reading nook's list and albums the listening activity (ids prefixed my_ / album_my_).
 */
export type BookStatus = 'want' | 'reading' | 'done';
export interface BookNote { id: string; at: number; text: string; page?: string }
export interface MyBook { id: string; title: string; author?: string; cover?: string; status?: BookStatus; rating?: number; startedAt?: number; doneAt?: number; notes?: BookNote[] }
export const BOOK_STATUS: Record<BookStatus, string> = { want: '읽고 싶어요', reading: '읽는 중', done: '다 읽었어요' };
export interface MyAlbum { id: string; title: string; artist?: string; cover?: string; kind: 'LP' | 'CD' }
export interface MySong { id: string; title: string; artist?: string }
export interface Memory { id: string; photo?: string; memo: string; at: number }
export interface NowPlaying { title: string; artist?: string; cover?: string; at: number }

export const MAX_MEMORIES = 16, MAX_BOOKS = 20, MAX_ALBUMS = 20, MAX_SONGS = 60;
export const myBookCourseId = (id: string) => `my_${id}`;
export const myAlbumCourseId = (id: string) => `album_my_${id}`;
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Covers currently in use by the 3D props (set by the canvas each render). */
export const mediaNow: { bookCover?: string; albumCover?: string; albumKind: 'LP' | 'CD' } = { albumKind: 'LP' };

function replaceMine<T extends { id: string }>(list: T[], prefix: string, mine: T[]) {
  for (let i = list.length - 1; i >= 0; i--) if (list[i].id.startsWith(prefix)) list.splice(i, 1);
  list.push(...mine);
}

/** Keep the activity lists in step with what the player added (call whenever the save changes). */
export function syncMyMedia(state: Pick<GameState, 'myBooks' | 'myAlbums'>) {
  replaceMine(BOOKS, 'my_', (state.myBooks ?? []).map(b => ({
    id: myBookCourseId(b.id), tag: '내 책', name: b.title, icon: '📖', seconds: 12, motion: '좋아하는 문장에 밑줄 긋는 중',
    description: b.author ? `${b.author} · 내 책장에서 꺼낸 책` : '내 책장에서 꺼낸 책',
  })));
  replaceMine(LISTEN_COURSES, 'album_my_', (state.myAlbums ?? []).map(a => ({
    id: myAlbumCourseId(a.id), tag: a.kind, name: a.title, icon: a.kind === 'LP' ? '💿' : '📀', seconds: 30,
    motion: `♪ ${a.artist ? `${a.artist} — ` : ''}${a.title}`, description: `${a.artist ? `${a.artist} · ` : ''}${a.kind === 'LP' ? '턴테이블에 올려 들어요' : 'CD 플레이어로 들어요'} · 휴식 +10`,
  })));
}

export const findMyBook = (state: GameState, courseId?: string) => courseId?.startsWith('my_') ? state.myBooks?.find(b => myBookCourseId(b.id) === courseId) : undefined;
export const findMyAlbum = (state: GameState, courseId?: string) => courseId?.startsWith('album_my_') ? state.myAlbums?.find(a => myAlbumCourseId(a.id) === courseId) : undefined;

/** Crop a picked photo to the given aspect (centre) and shrink it so it fits in the save. */
export function photoToCover(file: File, w: number, h: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const want = w / h, have = img.width / img.height;
      const sw = have > want ? img.height * want : img.width, sh = have > want ? img.height : img.width / want;
      cv.getContext('2d')!.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}
