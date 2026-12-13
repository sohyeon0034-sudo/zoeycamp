import React, { useId } from 'react';
import { SeaIcon } from './SeaIcon';

/** Colour sets for the profile flower: [background top, background bottom, petal centre, petal mid, petal tip]. */
export const FLOWER_ICONS: Record<string, { label: string; c: [string, string, string, string, string] }> = {
  classic: { label: '하양', c: ['#5fe2cf', '#1fb3ad', '#ffbf2e', '#ffe27a', '#ffffff'] },
  pink: { label: '분홍', c: ['#ffd9e4', '#ffb3c8', '#ffd04d', '#ff9fbd', '#ff7aa6'] },
  coral: { label: '코랄', c: ['#ffe6c9', '#ffc79a', '#ffd84d', '#ff9a7a', '#ff6f61'] },
  lilac: { label: '라일락', c: ['#e9e2ff', '#c9b8f5', '#ffd84d', '#d6c3ff', '#a98bec'] },
  sky: { label: '하늘', c: ['#d8f0ff', '#9fd3f5', '#ffe066', '#d9f1ff', '#7fc4ef'] },
  sunset: { label: '노을', c: ['#ffd7a6', '#ff9f7a', '#fff1a8', '#ffcf5c', '#ff8c42'] },
  red: { label: '빨강', c: ['#fff1e6', '#ffd6c2', '#ffd04d', '#ff6b6b', '#d92f45'] },
  night: { label: '밤', c: ['#3b4a7a', '#1f2a4f', '#ffd84d', '#fff3d6', '#ffffff'] },
};

const PETAL = 'M256 256 C 266 181, 406 136, 446 216 C 471 271, 406 316, 256 256 Z';

/** The 5-petal frangipani on a soft square, filled shapes only (no outlines). */
export function FlowerIcon({ id = 'classic' }: { id?: string }) {
  const uid = useId().replace(/:/g, '');
  const c = (FLOWER_ICONS[id] ?? FLOWER_ICONS.classic).c;
  return <svg viewBox="0 0 512 512" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
    <defs>
      <linearGradient id={`b${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>
      <radialGradient id={`p${uid}`} cx="256" cy="256" r="200" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={c[2]} /><stop offset="0.28" stopColor={c[3]} /><stop offset="0.55" stopColor={c[3]} /><stop offset="1" stopColor={c[4]} /></radialGradient>
    </defs>
    <rect width="512" height="512" fill={`url(#b${uid})`} />
    {[-90, -18, 54, 126, 198].map(a => <path key={a} d={PETAL} transform={`rotate(${a} 256 256)`} fill={`url(#p${uid})`} />)}
  </svg>;
}

/** The island card's picture: an uploaded photo (data URL) or one of the flowers. */
export function ProfileIcon({ icon }: { icon?: string }) {
  if (icon?.startsWith('data:')) return <img src={icon} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />;
  if (icon?.startsWith('sea:')) return <SeaIcon id={icon.slice(4)} />;
  return <FlowerIcon id={icon?.startsWith('flower:') ? icon.slice(7) : 'classic'} />;
}

/** Shrink a picked photo to a 160px square (centre crop) so it fits in the save. */
export function photoToIcon(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const S = 160, cv = document.createElement('canvas'); cv.width = cv.height = S;
      const side = Math.min(img.width, img.height);
      cv.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}
