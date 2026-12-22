'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

let registered = false;

/**
 * Registers every GSAP plugin the motion system uses exactly once (client only)
 * and returns the shared gsap instance.
 */
export function ensureGsap(): typeof gsap {
  if (!registered && typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
    registered = true;
  }
  return gsap;
}

export { gsap, ScrollTrigger, SplitText };

/** Shared glyph set for the "decoding" scramble effect on technical labels. */
export const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_+';
