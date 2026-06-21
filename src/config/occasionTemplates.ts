/**
 * Occasion Templates — Single source of truth for all occasion-specific configuration.
 *
 * Adding a new occasion requires only:
 *   1. One new entry in this file
 *   2. (Optionally) one new centerpiece component if no existing visual fits
 *   3. Adding the new key to the DB check constraint in a migration
 *
 * No chapter restructuring, no schema changes beyond the constraint.
 */

export type OccasionKey = 'birthday' | 'anniversary' | 'mothers_day' | 'fathers_day' | 'custom';

export type CenterpieceType = 'cake3d' | 'hearts' | 'flowers' | 'badge' | 'confetti';

export interface OccasionExtraField {
  key: string;
  label: string;
  type: 'text' | 'number';
}

export interface OccasionCopy {
  reveal: (name: string, meta?: Record<string, any>) => string;
  centerpieceHeadline: (nameOrMeta: any, meta?: Record<string, any>) => string;
  centerpieceSubtext: string;
  letterSignoffLabel: string;
}

export interface OccasionTheme {
  primaryColor: string;
  accentColor: string;
  mood: string;
}

export interface OccasionTemplate {
  label: string;
  icon: string;
  theme: OccasionTheme;
  centerpiece: CenterpieceType;
  copy: OccasionCopy;
  messageStarter: string;
  extraField?: OccasionExtraField;
}

export const occasionTemplates: Record<OccasionKey, OccasionTemplate> = {
  birthday: {
    label: 'Birthday',
    icon: '🎂',
    theme: { primaryColor: '#FF6B9D', accentColor: '#FFD93D', mood: 'playful' },
    centerpiece: 'cake3d',
    copy: {
      reveal: (name) => `Happy Birthday, ${name}!`,
      centerpieceHeadline: (name) => `Make a wish, ${name}! 🎂`,
      centerpieceSubtext: 'Tap the candle to blow it out',
      letterSignoffLabel: 'With love,',
    },
    messageStarter: 'Wishing you a year ahead filled with...',
  },
  anniversary: {
    label: 'Wedding Anniversary',
    icon: '💍',
    theme: { primaryColor: '#C9A66B', accentColor: '#7A2E2E', mood: 'romantic' },
    centerpiece: 'hearts',
    extraField: { key: 'yearsTogether', label: 'Years together', type: 'number' },
    copy: {
      reveal: (name) => `Happy Anniversary, ${name}!`,
      centerpieceHeadline: (_name, meta) =>
        `Celebrating ${meta?.yearsTogether || ''} years of love`,
      centerpieceSubtext: 'Tap to relive the moment',
      letterSignoffLabel: 'Forever yours,',
    },
    messageStarter: 'Every year with you keeps getting better...',
  },
  mothers_day: {
    label: "Mother's Day",
    icon: '🌸',
    theme: { primaryColor: '#E8A0BF', accentColor: '#7A9E7E', mood: 'soft' },
    centerpiece: 'flowers',
    copy: {
      reveal: (name) => `Happy Mother's Day, ${name}!`,
      centerpieceHeadline: () => `With all our love`,
      centerpieceSubtext: 'Tap to watch it bloom',
      letterSignoffLabel: 'With love and gratitude,',
    },
    messageStarter: 'Thank you for everything you do...',
  },
  fathers_day: {
    label: "Father's Day",
    icon: '🏆',
    theme: { primaryColor: '#2E4057', accentColor: '#D08C60', mood: 'warm' },
    centerpiece: 'badge',
    copy: {
      reveal: (name) => `Happy Father's Day, ${name}!`,
      centerpieceHeadline: () => `You earned this`,
      centerpieceSubtext: 'Tap to unwrap',
      letterSignoffLabel: 'With respect and love,',
    },
    messageStarter: 'Thank you for always being there...',
  },
  custom: {
    label: 'Custom Celebration',
    icon: '🎉',
    theme: { primaryColor: '#7C5CFF', accentColor: '#FF9F6B', mood: 'vibrant' },
    centerpiece: 'confetti',
    extraField: { key: 'customLabel', label: 'What are you celebrating?', type: 'text' },
    copy: {
      reveal: (name, meta) =>
        `${meta?.customLabel || 'Congratulations'}, ${name}!`,
      centerpieceHeadline: (_name, meta) =>
        meta?.customLabel || 'A moment worth celebrating',
      centerpieceSubtext: 'Tap to celebrate',
      letterSignoffLabel: 'With love,',
    },
    messageStarter: 'This moment deserves to be celebrated...',
  },
};

/**
 * Safely retrieve an occasion template.
 * Falls back to 'custom' for unknown occasion keys (never to 'birthday').
 */
export function getOccasionTemplate(occasion: string | undefined | null): OccasionTemplate {
  if (occasion && occasion in occasionTemplates) {
    return occasionTemplates[occasion as OccasionKey];
  }
  return occasionTemplates.custom;
}

/** All available occasion keys for iteration (e.g. occasion picker UI). */
export const occasionKeys: OccasionKey[] = [
  'birthday',
  'anniversary',
  'mothers_day',
  'fathers_day',
  'custom',
];
