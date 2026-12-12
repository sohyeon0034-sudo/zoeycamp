import React from 'react';
import { SmoothPalm } from './SmoothNature';

/** Coconut palm in the smooth clay-toy style (see SmoothNature.tsx). */
export default function PalmTree(props: { height?: number; lean?: number; seed?: number }) {
  return <SmoothPalm {...props} />;
}
