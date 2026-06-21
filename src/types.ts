/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WishStyle = 'sweet' | 'funny' | 'emotional' | 'classy' | 'cute';

export interface WishMessage {
  style: WishStyle;
  quote: string;
  message: string;
  author: string;
  tagline: string;
}

export interface PresetWish {
  id: string;
  text: string;
  tag: 'Success' | 'Joy' | 'Dream' | 'Growth' | 'Inspiration';
}

export interface FloatingElement {
  id: number;
  type: 'balloon' | 'star' | 'heart' | 'sparkle';
  left: number; // percentage (0 - 100)
  color: string;
  size: number; // in pixels
  delay: number; // in seconds
  duration: number; // in seconds
  yOffset: number; // random start offset
}

export interface ConfettiParticle {
  id: number;
  x: number; // percentage
  y: number; // percentage
  color: string;
  size: number;
  angle: number;
  speed: number;
  shape: 'circle' | 'square' | 'triangle' | 'star';
}
