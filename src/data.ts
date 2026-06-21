/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WishMessage, PresetWish } from './types';

// Warm, personalized messages based on selected mood/style
export const wishStylesData: Record<string, WishMessage> = {
  sweet: {
    style: 'sweet',
    quote: "“A day made just for you, filled with sweet moments and beautiful surprises.”",
    message: "Wishing you the absolute happiest of birthdays! May your day be as bright, warm, and sweet as you are to everyone around you. You deserve all the cupcakes, hugs, and beautiful smiles that today has in store. Keep shining your light, and let the universe spoil you today!",
    author: "With love & sweet thoughts",
    tagline: "Celebrate big, smile wide"
  },
  funny: {
    style: 'funny',
    quote: "“May your heart be full and your cake be bigger than your problems! 🍰”",
    message: "Happy Birthday! I wanted to give you the most amazing, spectacular, and mind-blowing gift in the world... but then I remembered you already have me as a friend. Cheers to another year of surviving my jokes, laughing at things we shouldn't, and making bad decisions look fabulous!",
    author: "Your favorite instigator",
    tagline: "Aging like fine cheese (smelly but classy)"
  },
  emotional: {
    style: 'emotional',
    quote: "“You are deeply loved, and the world is a far more beautiful place with you in it.”",
    message: "On this special day, I want you to remember how incredibly rare and special you are. Your kindness heals, your presence calms, and your laugh brings warmth into every room you enter. Thank you for simply being you. May this year usher in healing, profound peace, and a love that knows no bounds.",
    author: "From the bottom of my heart",
    tagline: "You’re truly special"
  },
  classy: {
    style: 'classy',
    quote: "“To a life well-lived, a heart well-loved, and another brilliant year of endless elegance.”",
    message: "Wishing a truly extraordinary birthday to an exceptional individual. May this new chapter of your journey be decorated with notable triumphs, exquisite memories, and standard-setting joy. Here’s to celebrating your unique legacy, elegance, and beautiful spirit today.",
    author: "Sincerely & with distinguished regard",
    tagline: "May your year shine brightly"
  },
  cute: {
    style: 'cute',
    quote: "“Sprinkles, sunshine, fuzzy socks, and warm wishes meant to make your nose wiggle!”",
    message: "YAY! Today is all about YOU! Wishing you a super-duper-happy birthday filled with little pockets of sunshine, delicious treats, and giant warm hugs. I hope your day is overflowing with puppy-level excitement and magical sparkle moments. Happy, happy birthday, cutie!",
    author: "Hugs & high fives",
    tagline: "Wishing you happiness today and always"
  }
};

// Preset lists of wishes to cycle through
export const wishesPoolList: PresetWish[][] = [
  [
    { id: 'w1', text: "May your year ahead be filled with success, laughter, and pure happiness.", tag: "Success" },
    { id: 'w2', text: "May every beautiful dream you carry in your heart turn into something real.", tag: "Dream" },
    { id: 'w3', text: "You deserve all the joy in the world today, tomorrow, and always.", tag: "Joy" },
    { id: 'w4', text: "May this brand new year bring new opportunities, endless growth, and high spirits.", tag: "Growth" }
  ],
  [
    { id: 'w5', text: "Keep being the brilliant spark of energy that lights up every room.", tag: "Inspiration" },
    { id: 'w6', text: "May your journey ahead be blessed with good health, deep peace, and pure cozy vibes.", tag: "Joy" },
    { id: 'w7', text: "Wishing you countless laughter-filled coffee chats, grand adventures, and peaceful nights.", tag: "Growth" },
    { id: 'w8', text: "May your goals feel closer, your smiles feel wider, and your heart feel lighter.", tag: "Success" }
  ],
  [
    { id: 'w9', text: "Surround yourself with cake, friends, and family who adore you for exactly who you are.", tag: "Joy" },
    { id: 'w10', text: "May you find magic in the ordinary days and strength during the extraordinary ones.", tag: "Inspiration" },
    { id: 'w11', text: "Sending your way a massive bubble of positive energy, love, and warm fortune.", tag: "Dream" },
    { id: 'w12', text: "Cheers to all the wonderful stories you are going to write in this next circle around the sun!", tag: "Growth" }
  ]
];

// Aesthetic balloon color palettes
export const balloonColors = [
  'radial-gradient(circle at 30% 30%, #ec4899, #be185d)', // pink
  'radial-gradient(circle at 30% 30%, #a855f7, #6b21a8)', // purple
  'radial-gradient(circle at 30% 30%, #f43f5e, #be123c)', // rose
  'radial-gradient(circle at 30% 30%, #eab308, #a16207)', // gold/yellow
  'radial-gradient(circle at 30% 30%, #f97316, #c2410c)', // orange
  'radial-gradient(circle at 30% 30%, #06b6d4, #0891b2)', // cyan
  'radial-gradient(circle at 30% 30%, #10b981, #047857)', // emerald
];
