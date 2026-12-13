import * as THREE from 'three';
import type { GameState } from '../types';

/**
 * Sunscreen and a gentle tan. Each calendar day that ends without sunscreen warms the skin a little
 * toward a healthy golden tone; a protected day lets it fade back a little. Only the colour changes.
 */
export const TAN_STEP = 0.1, TAN_FADE = 0.04, TAN_MAX = 0.7;
const GOLDEN = new THREE.Color('#c98f62');

export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayIndex = (key: string) => Math.round(new Date(`${key}T12:00:00`).getTime() / 86400000);

/** Settle the days that have passed since the last check; returns the same object when nothing changed. */
export function rollSunDays(state: GameState, now = Date.now()): GameState {
  const today = dayKey(now);
  const care = state.sunCare;
  if (!care) return { ...state, sunCare: { lastDay: today } };
  if (care.lastDay === today) return state;
  const passed = Math.max(1, Math.min(14, dayIndex(today) - dayIndex(care.lastDay)));
  let tan = state.avatar.tan ?? 0;
  // The day that just ended counts with its sunscreen; any days away from the island count as unprotected.
  tan += care.protectedDay === care.lastDay ? -TAN_FADE : TAN_STEP;
  tan += (passed - 1) * TAN_STEP;
  tan = Math.round(THREE.MathUtils.clamp(tan, 0, TAN_MAX) * 100) / 100;
  return { ...state, avatar: { ...state.avatar, tan }, sunCare: { lastDay: today } };
}

export function applySunscreen(state: GameState, now = Date.now()): GameState {
  const s = rollSunDays(state, now);
  return { ...s, sunCare: { lastDay: dayKey(now), protectedDay: dayKey(now) } };
}

export const sunscreenToday = (state: GameState, now = Date.now()) => state.sunCare?.protectedDay === dayKey(now);

/** Skin colour warmed toward a golden tan (tan 0..TAN_MAX). */
export function tannedSkin(base: string, tan = 0): string {
  if (tan <= 0) return base;
  return '#' + new THREE.Color(base).lerp(GOLDEN, Math.min(tan, TAN_MAX)).getHexString();
}

export const tanLabel = (tan = 0) => tan < 0.08 ? '뽀얀 피부' : tan < 0.25 ? '살짝 햇볕 머금은 피부' : tan < 0.45 ? '건강한 꿀빛 피부' : '구릿빛 피부';
