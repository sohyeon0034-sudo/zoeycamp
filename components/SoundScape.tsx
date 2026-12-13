import { useEffect, useRef, useState } from 'react';
import { GameState } from '../types';
import { cookwareFor } from './RetreatModels';
import { LoopName, onSfxChange, play, setLoops, sfxEnabled, unlockSfx } from '../services/sfx';

const SIZZLE = new Set(['wok', 'skillet', 'grill', 'tamago', 'pancake', 'takoyaki', 'fryer', 'shallow', 'pizzastone']);
const BOIL = new Set(['stockpot', 'ramenpot', 'boilpot', 'jeongol', 'kettle']);
const WATER_ACTS = new Set(['snorkel', 'float', 'swimrace', 'sea', 'paddle', 'boat', 'tidepool', 'plankton']);

/** Plays the island's sounds for what is happening right now: no UI, just listens to the game state. */
export default function SoundScape({ game, visiting }: { game: GameState; visiting: string | null }) {
  const [, bump] = useState(0);
  const lastJob = useRef<string>('');
  useEffect(() => onSfxChange(() => bump(n => n + 1)), []);
  // Browsers only let audio start from a tap.
  useEffect(() => {
    const on = () => unlockSfx();
    window.addEventListener('pointerdown', on, { passive: true });
    return () => window.removeEventListener('pointerdown', on);
  }, []);
  useEffect(() => () => setLoops({}), []);

  const job = game.activityJob;
  const station = job ? game.placedItems.find(i => i.id === job.stationId)?.itemId ?? '' : '';
  const cook = game.cookingJob ? cookwareFor(game.cookingJob.recipeId) : '';
  const table = game.tableCook?.cooker;
  const pose = game.avatar.pose;

  useEffect(() => {
    const want: Partial<Record<LoopName, number>> = {};
    if (sfxEnabled() && !document.hidden) {
      const day = ['DAY', 'SUNRISE', 'DAWN', 'PINK'].includes(game.time as string);
      if (game.weather !== 'RAINY' && game.weather !== 'SNOWY' && day) want.birds = 0.7;
      want.wind = game.weather === 'CLOUDY' ? 0.9 : 0.55;
      const sauna = station.includes('sauna');
      if (job?.activityId === 'soak') { if (sauna) want.sauna = 1; else want.water = 1; }
      if (pose === 'LOYLY') want.sauna = 1;
      if (job && WATER_ACTS.has(job.activityId)) want.water = 0.6;
      if (job?.activityId === 'roast') want.fire = 1;
      if (job?.activityId === 'bungeo') want.sizzle = 0.6;
      if (job?.activityId === 'tea') want.boil = 0.35;
      if (SIZZLE.has(cook)) want.sizzle = cook === 'fryer' ? 1.3 : 1;
      if (BOIL.has(cook)) want.boil = 1;
      if (table === 'grill') want.sizzle = 1;
      if (table === 'hotpot') want.boil = 0.9;
    }
    setLoops(want);
  });

  // One-shots when something starts: a splash into the onsen, a hiss of steam, a pour, chopping.
  useEffect(() => {
    const key = job ? `${job.activityId}:${job.courseId}:${job.startedAt}` : game.cookingJob ? `cook:${game.cookingJob.recipeId}` : '';
    if (key === lastJob.current) return;
    lastJob.current = key;
    if (!job && !game.cookingJob) return;
    const timers: number[] = [];
    if (job?.activityId === 'soak' && !station.includes('sauna')) play('splash');
    if (job?.activityId === 'tea') { play('pour'); timers.push(window.setTimeout(() => play('pour'), 9000)); }
    if (game.cookingJob && cook === 'board') { play('chop'); timers.push(window.setInterval(() => play('chop'), 1400)); }
    if (game.cookingJob && cook === 'kettle') play('pour');
    return () => timers.forEach(t => { clearTimeout(t); clearInterval(t); });
  }, [job?.activityId, job?.courseId, job?.startedAt, game.cookingJob?.recipeId]); // eslint-disable-line react-hooks/exhaustive-deps

  // 로울리: a hiss each time water hits the stones.
  useEffect(() => {
    if (!(pose === 'LOYLY' || job?.courseId === 'loyly')) return;
    play('steam');
    const t = window.setInterval(() => play('steam'), 3600);
    return () => clearInterval(t);
  }, [pose, job?.courseId]);

  void visiting;
  return null;
}
