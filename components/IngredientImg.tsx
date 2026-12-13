import React from 'react';

/** Ingredients that have a picture in public/ingredients (soft clay-style renders). */
const HAS_PICTURE = new Set(['asparagus', 'beans', 'bread', 'butter', 'carrot', 'cheese', 'cherry', 'chocolate', 'coconut', 'crab', 'cucumber', 'egg', 'fish', 'flour', 'garlic', 'grape', 'ham', 'k_bulgogi', 'k_burdock', 'k_crab', 'k_mukeunji', 'k_perilla', 'k_pickle', 'k_spinach', 'k_tuna', 'lemon', 'lime', 'meat', 'milk', 'mint', 'mushroom', 'noodles', 'octopus', 'olive', 'onion', 'orange', 'pasta', 'potato', 'rice', 'ricecake', 'salt', 'seaweed', 'shrimp', 'spam', 'strawberry', 'sugar', 't_beaten_egg', 't_beef', 't_belly', 't_bokchoy', 't_brisket', 't_cabbage', 't_cheese_slice', 't_corn', 't_dice', 't_dumpling', 't_egg', 't_enoki', 't_eringi', 't_fishball', 't_fishcake', 't_harami', 't_kalbi', 't_kimchi', 't_konjac', 't_lamb', 't_lotus', 't_moksal', 't_pa', 't_pepper', 't_pumpkin', 't_radish', 't_ramen_soup', 't_sausage', 't_scallion', 't_shabu', 't_shiitake', 't_skewer', 't_tofu', 't_tongue', 't_tteokguk', 't_udon', 't_yubu', 'tea_chamomile', 'tea_earl', 'tea_green', 'tea_hibiscus', 'tomato', 'tuna', 'wine']);
/** Table-cooking (t:) and kimbap (k:) ids that reuse another picture. */
const ALIAS: Record<string, string> = {
  't:ramyeon': 'noodles', 't:raw_egg': 'egg', 't:egg': 't_egg', 'k:egg': 't_beaten_egg', 'k:kimchi': 't_kimchi', 'k:fishcake': 't_fishcake', 'k:tuna': 'k_tuna', 'k:crab': 'k_crab',
};

/** Picture file for an ingredient id: plain (kitchen pantry), 't:<id>' (table cooking) or 'k:<id>' (kimbap). */
function pictureFor(id: string): string | undefined {
  if (ALIAS[id]) return ALIAS[id];
  const [ns, raw] = id.includes(':') ? id.split(':') : ['', id];
  if (ns && HAS_PICTURE.has(`${ns}_${raw}`)) return `${ns}_${raw}`;
  if (ns === 'k' && HAS_PICTURE.has(`t_${raw}`)) return `t_${raw}`;
  return HAS_PICTURE.has(raw) ? raw : undefined;
}

export const ingredientSrc = (id: string) => { const f = pictureFor(id); return f ? `${import.meta.env.BASE_URL}ingredients/${f}.jpg` : undefined; };

export function IngredientImg({ id, size = 36, className = '' }: { id: string; size?: number; className?: string }) {
  const src = ingredientSrc(id);
  return <span className={`ing-img ${className}`} style={{ width: size, height: size }} aria-hidden="true">{src && <img src={src} alt="" loading="lazy" />}</span>;
}

/** Strip emoji from a label (the cooking screens are text + pictures only). */
export const noEmoji = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu, '').replace(/\s{2,}/g, ' ').trim();
