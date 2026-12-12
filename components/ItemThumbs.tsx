import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GameItem, ItemCategory } from '../types';

/**
 * Catalog thumbnails: the decorate panel asks for pictures of items, and a small baker inside the
 * game canvas renders each real 3D model off-screen (one at a time) into a 128px image.
 * Pictures live in memory for the session; until one is ready the emoji is shown.
 */
const SIZE = 128;
const thumbs = new Map<string, string>();
const queue: string[] = [];
const failed = new Set<string>();
const EVT = 'zc-thumb';

export function requestThumbs(ids: string[]) {
  let added = false;
  for (const id of ids) if (!thumbs.has(id) && !failed.has(id) && !queue.includes(id)) { queue.push(id); added = true; }
  if (added) window.dispatchEvent(new Event(EVT));
}

export function useThumb(id: string) {
  const [src, setSrc] = useState(() => thumbs.get(id));
  useEffect(() => {
    const on = () => setSrc(thumbs.get(id));
    window.addEventListener(EVT, on);
    on();
    return () => window.removeEventListener(EVT, on);
  }, [id]);
  return src;
}

/** Picture of the item if it has been baked, otherwise its emoji. */
export function ItemIcon({ id, icon, size = 44 }: { id: string; icon: string; size?: number }) {
  const src = useThumb(id);
  return src
    ? <img src={src} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain' }} draggable={false} />
    : <span style={{ fontSize: size * 0.55, lineHeight: `${size}px`, height: size }} aria-hidden="true">{icon}</span>;
}

const fakeItem = (itemId: string): GameItem => ({ id: `thumb-${itemId}`, itemId, name: '', icon: '', category: ItemCategory.DECORATION, position: [0, 0, 0], rotation: [0, 0, 0], itemState: {} } as GameItem);

/**
 * `render` gets a thumbnail key: a plain item id, or `outfit:ID`, `shoes:ID`, `hair:ID`, `acc:ID`, `tent:PATTERN`.
 */
export function ThumbBaker({ render }: { render: (key: string, item: GameItem) => React.ReactNode }) {
  const gl = useThree(s => s.gl);
  const [current, setCurrent] = useState<string | null>(null);
  const frames = useRef(0);
  const holder = useRef<THREE.Group>(null);
  const scene = useMemo(() => {
    const sc = new THREE.Scene();
    sc.add(new THREE.AmbientLight('#ffffff', 1.4));
    const sun = new THREE.DirectionalLight('#fff6e8', 1.6); sun.position.set(3, 6, 5); sc.add(sun);
    const fill = new THREE.DirectionalLight('#dfefff', 0.6); fill.position.set(-4, 2, -2); sc.add(fill);
    return sc;
  }, []);
  const camera = useMemo(() => new THREE.PerspectiveCamera(28, 1, 0.05, 200), []);
  const target = useMemo(() => { const rt = new THREE.WebGLRenderTarget(SIZE, SIZE, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace; return rt; }, []);
  const pixels = useMemo(() => new Uint8Array(SIZE * SIZE * 4), []);
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = SIZE; c.height = SIZE; return c; }, []);
  useEffect(() => () => target.dispose(), [target]);

  // Pick the next queued item whenever the queue changes.
  useEffect(() => {
    const next = () => setCurrent(cur => cur ?? queue.shift() ?? null);
    window.addEventListener(EVT, next);
    next();
    return () => window.removeEventListener(EVT, next);
  }, []);

  useFrame(() => {
    if (!current || !holder.current) return;
    frames.current += 1;
    if (frames.current < 3) return; // let the model mount and settle
    const box = new THREE.Box3().setFromObject(holder.current);
    // Close-ups: shoes show the feet, hairstyles the head.
    if (!box.isEmpty()) {
      const h = box.max.y - box.min.y;
      if (current.startsWith('shoes:')) box.max.y = box.min.y + h * 0.24;
      else if (current.startsWith('hair:') || current.startsWith('acc:')) box.min.y = box.max.y - h * 0.55;
    }
    if (box.isEmpty() || !isFinite(box.min.x)) {
      failed.add(current);
    } else {
      const center = box.getCenter(new THREE.Vector3());
      const radius = Math.max(0.2, box.getSize(new THREE.Vector3()).length() / 2);
      const dist = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.02;
      camera.position.copy(center).add(new THREE.Vector3(0.55, 0.5, 1).normalize().multiplyScalar(dist));
      camera.lookAt(center);
      camera.near = dist / 50; camera.far = dist * 4; camera.updateProjectionMatrix();
      const prevTarget = gl.getRenderTarget();
      const prevColor = gl.getClearColor(new THREE.Color()); const prevAlpha = gl.getClearAlpha();
      const prevShadow = gl.shadowMap.autoUpdate;
      gl.shadowMap.autoUpdate = false;
      gl.setRenderTarget(target);
      gl.setClearColor(0x000000, 0);
      gl.clear();
      gl.render(scene, camera);
      gl.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, pixels);
      gl.setRenderTarget(prevTarget);
      gl.setClearColor(prevColor, prevAlpha);
      gl.shadowMap.autoUpdate = prevShadow;
      const ctx = canvas.getContext('2d')!;
      const img = ctx.createImageData(SIZE, SIZE);
      for (let y = 0; y < SIZE; y++) img.data.set(pixels.subarray((SIZE - 1 - y) * SIZE * 4, (SIZE - y) * SIZE * 4), y * SIZE * 4);
      ctx.putImageData(img, 0, 0);
      let opaque = 0; for (let i = 3; i < pixels.length; i += 16) if (pixels[i] > 10) opaque++;
      if (opaque > 20) thumbs.set(current, canvas.toDataURL('image/png')); else failed.add(current);
    }
    frames.current = 0;
    const done = current;
    setCurrent(queue.shift() ?? null);
    window.dispatchEvent(new CustomEvent(EVT, { detail: done }));
  });

  return current ? createPortal(<group ref={holder} key={current}>{render(current, fakeItem(current))}</group>, scene) : null;
}
