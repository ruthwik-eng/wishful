/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Simple synthesizer for custom music box "Happy Birthday" using Web Audio API

// Note frequencies (Key of F Major works beautifully for chime registers)
export interface SongNote {
  freq: number;
  duration: number; // in beats
  name: string;
}

const TEMPO = 135; // Beats per minute
const BEAT_DURATION = 60 / TEMPO; // Duration of 1 beat in seconds

export const BIRTHDAY_SONG: SongNote[] = [
  // Phrase 1: Happy birthday to you
  { name: 'C4', freq: 261.63, duration: 0.75 },
  { name: 'C4', freq: 261.63, duration: 0.25 },
  { name: 'D4', freq: 293.66, duration: 1.0 },
  { name: 'C4', freq: 261.63, duration: 1.0 },
  { name: 'F4', freq: 349.23, duration: 1.0 },
  { name: 'E4', freq: 329.63, duration: 2.0 },

  // Phrase 2: Happy birthday to you
  { name: 'C4', freq: 261.63, duration: 0.75 },
  { name: 'C4', freq: 261.63, duration: 0.25 },
  { name: 'D4', freq: 293.66, duration: 1.0 },
  { name: 'C4', freq: 261.63, duration: 1.0 },
  { name: 'G4', freq: 392.00, duration: 1.0 },
  { name: 'F4', freq: 349.23, duration: 2.0 },

  // Phrase 3: Happy birthday dear [Name]
  { name: 'C4', freq: 261.63, duration: 0.75 },
  { name: 'C4', freq: 261.63, duration: 0.25 },
  { name: 'C5', freq: 523.25, duration: 1.0 },
  { name: 'A4', freq: 440.00, duration: 1.0 },
  { name: 'F4', freq: 349.23, duration: 1.0 },
  { name: 'E4', freq: 329.63, duration: 1.0 },
  { name: 'D4', freq: 293.66, duration: 2.0 },

  // Phrase 4: Happy birthday to you
  { name: 'A4#', freq: 466.16, duration: 0.75 },
  { name: 'A4#', freq: 466.16, duration: 0.25 },
  { name: 'A4', freq: 440.00, duration: 1.0 },
  { name: 'F4', freq: 349.23, duration: 1.0 },
  { name: 'G4', freq: 392.00, duration: 1.0 },
  { name: 'F4', freq: 349.23, duration: 3.0 }
];

export const AMBIENT_CHIMES: SongNote[] = [
  { name: 'F4', freq: 349.23, duration: 2.0 },
  { name: 'A4', freq: 440.00, duration: 2.0 },
  { name: 'C5', freq: 523.25, duration: 2.0 },
  { name: 'F5', freq: 698.46, duration: 3.0 },
  { name: 'C5', freq: 523.25, duration: 2.0 },
  { name: 'A4', freq: 440.00, duration: 2.0 },
  { name: 'G4', freq: 392.00, duration: 2.0 },
  { name: 'F4', freq: 349.23, duration: 4.0 }
];

let audioCtx: AudioContext | null = null;
let activeNodes: { osc: OscillatorNode; subOsc?: OscillatorNode; gain: GainNode }[] = [];
let noteTimeoutIds: ReturnType<typeof setTimeout>[] = [];
let songEndTimeoutId: ReturnType<typeof setTimeout> | null = null;

// Initialize Web Audio context safely
function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Play a single pristine chimes-sound note
function playChime(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  durationInSeconds: number,
  outputNode: AudioNode
) {
  const osc = ctx.createOscillator();
  const overtoneOsc = ctx.createOscillator(); // Celestial overtone for chime effect
  const gainNode = ctx.createGain();

  // Pure chime synthesis (sweet triangle fundamental + sparkling sine overtone)
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(frequency, startTime);

  overtoneOsc.type = 'sine';
  overtoneOsc.frequency.setValueAtTime(frequency * 2, startTime); // One octave higher

  // Envelope shaping
  gainNode.gain.setValueAtTime(0, startTime);
  // Extremely quick attack for a gentle hammer strike
  gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
  // Sweet ringing decay
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + durationInSeconds - 0.05);

  osc.connect(gainNode);
  overtoneOsc.connect(gainNode);
  gainNode.connect(outputNode);

  osc.start(startTime);
  overtoneOsc.start(startTime);

  osc.stop(startTime + durationInSeconds);
  overtoneOsc.stop(startTime + durationInSeconds);

  activeNodes.push({ osc, subOsc: overtoneOsc, gain: gainNode });
}

export function playBirthdaySong(
  onNoteChange: (noteName: string, active: boolean) => void,
  onFinished: () => void
): boolean {
  try {
    const ctx = getAudioContext();
    stopAllAudio(); // Stop any currently playing instances

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.65, ctx.currentTime);
    masterGain.connect(ctx.destination);

    let nextStartTime = ctx.currentTime + 0.1;

    BIRTHDAY_SONG.forEach((note, index) => {
      const noteSec = note.duration * BEAT_DURATION;
      const cachedStartTime = nextStartTime;

      // schedule chime
      playChime(ctx, note.freq, cachedStartTime, noteSec, masterGain);

      // Trigger UI callback synchronized with audio play timing
      const triggerDelay = (cachedStartTime - ctx.currentTime) * 1000;
      const activeTimeoutId = setTimeout(() => {
        onNoteChange(note.name, true);
      }, triggerDelay);

      const releaseDelay = (cachedStartTime + noteSec - ctx.currentTime) * 1000 - 50;
      const releaseTimeoutId = setTimeout(() => {
        onNoteChange(note.name, false);
      }, releaseDelay);

      noteTimeoutIds.push(activeTimeoutId, releaseTimeoutId);

      nextStartTime += noteSec;
    });

    // Handle completed playback
    const totalDurationMs = (nextStartTime - ctx.currentTime) * 1000;
    songEndTimeoutId = setTimeout(() => {
      onFinished();
    }, totalDurationMs);

    return true;
  } catch (error) {
    console.error("Failed to play synthesized song:", error);
    return false;
  }
}

export function playAmbientChimes(
  onNoteChange: (noteName: string, active: boolean) => void,
  onFinished: () => void
): boolean {
  try {
    const ctx = getAudioContext();
    stopAllAudio(); // Stop any currently playing instances

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.5, ctx.currentTime); // slightly softer
    masterGain.connect(ctx.destination);

    let nextStartTime = ctx.currentTime + 0.1;

    AMBIENT_CHIMES.forEach((note) => {
      const noteSec = note.duration * BEAT_DURATION;
      const cachedStartTime = nextStartTime;

      // schedule chime
      playChime(ctx, note.freq, cachedStartTime, noteSec, masterGain);

      // Trigger UI callback
      const triggerDelay = (cachedStartTime - ctx.currentTime) * 1000;
      const activeTimeoutId = setTimeout(() => {
        onNoteChange(note.name, true);
      }, triggerDelay);

      const releaseDelay = (cachedStartTime + noteSec - ctx.currentTime) * 1000 - 50;
      const releaseTimeoutId = setTimeout(() => {
        onNoteChange(note.name, false);
      }, releaseDelay);

      noteTimeoutIds.push(activeTimeoutId, releaseTimeoutId);

      nextStartTime += noteSec;
    });

    // Handle completed playback
    const totalDurationMs = (nextStartTime - ctx.currentTime) * 1000;
    songEndTimeoutId = setTimeout(() => {
      onFinished();
    }, totalDurationMs);

    return true;
  } catch (error) {
    console.error("Failed to play ambient chimes:", error);
    return false;
  }
}

export function stopAllAudio() {
  // Clear any scheduled timeouts for UI
  noteTimeoutIds.forEach((id) => clearTimeout(id));
  noteTimeoutIds = [];

  if (songEndTimeoutId) {
    clearTimeout(songEndTimeoutId);
    songEndTimeoutId = null;
  }

  // Stop Web Audio nodes safely
  activeNodes.forEach((node) => {
    try {
      node.osc.stop();
      if (node.subOsc) {
        node.subOsc.stop();
      }
    } catch (e) {
      // already stopped or not started
    }
    try {
      node.gain.disconnect();
    } catch (e) {}
  });

  activeNodes = [];
}

export function stopBirthdaySong() {
  stopAllAudio();
}

export function stopAmbientChimes() {
  stopAllAudio();
}
