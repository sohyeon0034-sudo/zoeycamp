import React, { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ActivityJob, GameState } from '../types';
import { cancelActivity, findActivity, findCourse } from '../services/timedActivities';

/** Progress bubble that follows the avatar during a timed activity (same look as the cooking bubble). */
export default function ActivityBubble({ job, playerRef, setGame }: { job: ActivityJob; playerRef: React.RefObject<THREE.Group>; setGame: React.Dispatch<React.SetStateAction<GameState>> }) {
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
    anchor.current.position.y += job.activityId === 'snorkel' ? 0.7 : 1.75;
  });
  const activity = findActivity(job.activityId);
  const course = findCourse(job);
  const fraction = Math.min(1, Math.max(0, (now - job.startedAt) / (job.finishAt - job.startedAt)));
  const label = activity?.verb ?? '활동';
  return <group ref={anchor}>
    <Html zIndexRange={[22, 20]} className="progress-bubble-anchor progress-bubble-side">
      <div className="cooking-bubble activity-bubble" role="group" aria-label={course?.motion ?? `${label} 중`} title={course?.motion} onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()} onWheel={e => e.stopPropagation()}>
        <div className="cooking-bubble-row"><span aria-hidden="true">{course?.icon ?? '🤿'}</span><span className="cooking-bubble-label">{label} 중</span><span className="cooking-bubble-time">{Math.max(0, Math.ceil((job.finishAt - now) / 1000))}초</span><button onClick={() => setGame(cancelActivity)} aria-label={`${label} 그만하고 돌아오기`} title={`${label} 그만하기`}>×</button></div>
        <div className="cooking-bubble-track" role="progressbar" aria-label={`${label} 진행`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fraction * 100)}><div style={{ width: `${fraction * 100}%` }} /></div>
      </div>
    </Html>
  </group>;
}
