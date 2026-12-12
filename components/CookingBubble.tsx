import React, { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CookingJob, GameState } from '../types';
import { RECIPES, STARTER_PANTRY } from '../services/retreatActivities';

export default function CookingBubble({ job, playerRef, setGame }: { job: CookingJob; playerRef: React.RefObject<THREE.Group>; setGame: React.Dispatch<React.SetStateAction<GameState>> }) {
  const anchor = useRef<THREE.Group>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, []);
  useFrame(({ camera }) => {
    if (!anchor.current || !playerRef.current) return;
    playerRef.current.getWorldPosition(anchor.current.position);
    // Sit right beside the head (on the screen's right side) so it's close by but never covers the face.
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).setY(0).normalize();
    anchor.current.position.addScaledVector(right, 0.5);
    anchor.current.position.y += 1.75;
  });
  const recipe = RECIPES.find(r => r.id === job.recipeId);
  const fraction = Math.min(1, Math.max(0, (now - job.startedAt) / (job.finishAt - job.startedAt)));
  const cancel = () => setGame(prev => {
    if (!prev.cookingJob) return prev;
    const active = RECIPES.find(r => r.id === prev.cookingJob!.recipeId);
    const stock = { ...(prev.pantry ?? STARTER_PANTRY) };
    if (active) Object.entries(active.needs).forEach(([key, amount]) => { stock[key] = (stock[key] ?? 0) + amount; });
    return { ...prev, pantry: stock, cookingJob: null, avatar: { ...prev.avatar, pose: 'IDLE' } };
  });
  return <group ref={anchor}>
    <Html zIndexRange={[22, 20]} className="progress-bubble-anchor progress-bubble-side">
      <div className="cooking-bubble" role="group" aria-label={recipe?.motion ?? '조리 중'} onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()} onWheel={e => e.stopPropagation()}>
        <div className="cooking-bubble-row"><span aria-hidden="true">{recipe?.icon ?? '🍳'}</span><span className="cooking-bubble-label">조리 중</span><span className="cooking-bubble-time">{Math.max(0, Math.ceil((job.finishAt - now) / 1000))}초</span><button onClick={cancel} aria-label="조리 취소하고 재료 돌려받기" title="조리 취소 · 재료 돌려받기">×</button></div>
        <div className="cooking-bubble-track" role="progressbar" aria-label="조리 진행" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fraction * 100)}><div style={{ width: `${fraction * 100}%` }} /></div>
      </div>
    </Html>
  </group>;
}
