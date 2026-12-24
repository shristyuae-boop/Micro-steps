import type {
  Achievement,
  AttributeKey,
  CreatureId,
  EvolutionStage,
  RewardCategory,
} from '../types/models';

export interface CreatureMeta {
  id: CreatureId;
  species: string;
  defaultName: string;
  element: string;
  tagline: string;
  specialty: AttributeKey;
  accentHex: string;
  softBgClass: string;
  textClass: string;
  imagePath: string;
}

export const CHEST_IMAGE_PATH = '/src/assets/images/reward_treasure_chest_1798023298441.jpg';

export const CREATURES: CreatureMeta[] = [
  {
    id: 'moss',
    species: 'Sproutle',
    defaultName: 'Clover',
    element: 'Forest',
    tagline: 'Calm, steady, and thrives on daily consistency.',
    specialty: 'discipline',
    accentHex: '#3D7A52',
    softBgClass: 'bg-sage-soft',
    textClass: 'text-sage',
    imagePath: '/src/assets/images/creature_moss_baby_1798023297434.jpg',
  },
  {
    id: 'ripple',
    species: 'Dewdrop',
    defaultName: 'Pebble',
    element: 'Water',
    tagline: 'Curious, gentle, and loves learning new things.',
    specialty: 'intelligence',
    accentHex: '#3A6C99',
    softBgClass: 'bg-ocean-soft',
    textClass: 'text-ocean',
    imagePath: '/src/assets/images/creature_ripple_baby_1798023297252.jpg',
  },
  {
    id: 'spark',
    species: 'Sunpuff',
    defaultName: 'Biscuit',
    element: 'Sunbeam',
    tagline: 'Bright, upbeat, and cheers on every small win.',
    specialty: 'happiness',
    accentHex: '#B37B16',
    softBgClass: 'bg-honey-soft',
    textClass: 'text-honey',
    imagePath: '/src/assets/images/creature_spark_baby_1798023298964.jpg',
  },
  {
    id: 'luma',
    species: 'Mothluma',
    defaultName: 'Mochi',
    element: 'Starlight',
    tagline: 'Thoughtful, focused, and drawn to deep habits.',
    specialty: 'intelligence',
    accentHex: '#61509B',
    softBgClass: 'bg-lavender-soft',
    textClass: 'text-lavender',
    imagePath: '/src/assets/images/creature_luma_baby_1798023298662.jpg',
  },
  {
    id: 'ember',
    species: 'Cinderkin',
    defaultName: 'Pip',
    element: 'Lantern',
    tagline: 'Warm, determined, and powered by movement.',
    specialty: 'strength',
    accentHex: '#B84F47',
    softBgClass: 'bg-coral-soft',
    textClass: 'text-coral',
    imagePath: '/src/assets/images/creature_ember_baby_1798023298749.jpg',
  },
];

export const CREATURE_MAP: Record<CreatureId, CreatureMeta> = CREATURES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CreatureId, CreatureMeta>
);

export interface StageMeta {
  id: EvolutionStage;
  label: string;
  minLevel: number;
  maxLevel: number | null;
  description: string;
}

export const EVOLUTION_STAGES: StageMeta[] = [
  {
    id: 'baby',
    label: 'Baby',
    minLevel: 1,
    maxLevel: 5,
    description: 'Tiny, curious, and ready to build habits alongside you.',
  },
  {
    id: 'growing',
    label: 'Growing',
    minLevel: 6,
    maxLevel: 15,
    description: 'Stronger spirit with new sparkle and budding accessories.',
  },
  {
    id: 'evolved',
    label: 'Evolved',
    minLevel: 16,
    maxLevel: 30,
    description: 'A confident companion glowing with hard-earned discipline.',
  },
  {
    id: 'legendary',
    label: 'Legendary',
    minLevel: 31,
    maxLevel: null,
    description: 'Master form radiating calm aura and golden crest.',
  },
];

export interface CustomizationItem {
  id: string;
  name: string;
  slot: 'hat' | 'accessory' | 'background';
  unlockLevel: number;
  unlockLabel: string;
  previewClass?: string;
  darkPreviewClass?: string;
  swatchHex?: string;
}

export const CUSTOMIZATION_ITEMS: CustomizationItem[] = [
  { id: 'hat_none', name: 'Natural', slot: 'hat', unlockLevel: 1, unlockLabel: 'Unlocked' },
  { id: 'hat_sprout', name: 'Leaf Cap', slot: 'hat', unlockLevel: 2, unlockLabel: 'Level 2' },
  { id: 'hat_ribbon', name: 'Sun Ribbon', slot: 'hat', unlockLevel: 4, unlockLabel: 'Level 4' },
  { id: 'hat_wizard', name: 'Study Hat', slot: 'hat', unlockLevel: 6, unlockLabel: 'Level 6' },
  { id: 'hat_crown', name: 'Promise Crown', slot: 'hat', unlockLevel: 16, unlockLabel: 'Level 16' },

  { id: 'acc_none', name: 'None', slot: 'accessory', unlockLevel: 1, unlockLabel: 'Unlocked' },
  { id: 'acc_scarf', name: 'Cozy Scarf', slot: 'accessory', unlockLevel: 3, unlockLabel: 'Level 3' },
  { id: 'acc_glasses', name: 'Scholar Specs', slot: 'accessory', unlockLevel: 5, unlockLabel: 'Level 5' },
  { id: 'acc_star', name: 'Star Charm', slot: 'accessory', unlockLevel: 8, unlockLabel: 'Level 8' },
  { id: 'acc_aura', name: 'Golden Aura', slot: 'accessory', unlockLevel: 31, unlockLabel: 'Level 31' },

  {
    id: 'bg_meadow',
    name: 'Warm Cream',
    slot: 'background',
    unlockLevel: 1,
    unlockLabel: 'Unlocked',
    previewClass: 'from-[#F6F2E9] to-[#EAE3D2]',
    darkPreviewClass: 'dark:from-[#EAE4D5] dark:to-[#DDD5C1]',
    swatchHex: '#EFE8D8',
  },
  {
    id: 'bg_forest',
    name: 'Pastel Grove',
    slot: 'background',
    unlockLevel: 2,
    unlockLabel: 'Level 2',
    previewClass: 'from-[#E4F2E8] to-[#CBE5D3]',
    darkPreviewClass: 'dark:from-[#DCEEE1] dark:to-[#C1DECA]',
    swatchHex: '#D5EBD9',
  },
  {
    id: 'bg_sky',
    name: 'Soft Tide',
    slot: 'background',
    unlockLevel: 4,
    unlockLabel: 'Level 4',
    previewClass: 'from-[#E1EEF8] to-[#C8DFF2]',
    darkPreviewClass: 'dark:from-[#DAEAF6] dark:to-[#BDD6EC]',
    swatchHex: '#CFE4F4',
  },
  {
    id: 'bg_twilight',
    name: 'Lavender Dusk',
    slot: 'background',
    unlockLevel: 6,
    unlockLabel: 'Level 6',
    previewClass: 'from-[#ECE7F8] to-[#D6CCEF]',
    darkPreviewClass: 'dark:from-[#E5DFF5] dark:to-[#CEC3EA]',
    swatchHex: '#DFD7F4',
  },
  {
    id: 'bg_sunrise',
    name: 'Honey Dawn',
    slot: 'background',
    unlockLevel: 10,
    unlockLabel: 'Level 10',
    previewClass: 'from-[#FCF1D6] to-[#F4DBA8]',
    darkPreviewClass: 'dark:from-[#F6E9C8] dark:to-[#ECD199]',
    swatchHex: '#F7E5B8',
  },
];

export const INTEREST_OPTIONS = [
  'Fitness',
  'Reading',
  'Learning',
  'Productivity',
  'Communication',
  'Mental wellness',
  'Financial discipline',
  'Personal development',
];

export const DURATION_PRESETS = [7, 14, 21, 30, 45, 60, 75, 90];

export const XP_TIERS = [
  { label: 'Easy', xp: 10 },
  { label: 'Medium', xp: 20 },
  { label: 'Hard', xp: 30 },
  { label: 'Very hard', xp: 50 },
];

export const ACTIVITY_CATEGORIES = [
  'Fitness',
  'Reading',
  'Learning',
  'Speaking',
  'Mindfulness',
  'Productivity',
  'Finance',
  'Hydration',
  'Sleep',
  'Creative',
];

export const REWARD_CATEGORIES: RewardCategory[] = [
  'Shopping',
  'Food & Treats',
  'Travel & Experiences',
  'Entertainment',
  'Personal Care',
  'Custom',
];

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'INR', 'JPY', 'CAD', 'AUD'];

export interface ChallengeTemplate {
  id: string;
  name: string;
  description: string;
  duration: number;
  category: string;
  iconKey: string;
  activities: {
    title: string;
    description: string;
    xpReward: number;
    category: string;
    attributes: AttributeKey[];
    reminderTime: string;
  }[];
  suggestedReward: {
    name: string;
    category: RewardCategory;
    estimatedCost: number;
    promiseText: string;
  };
}

export const CHALLENGE_TEMPLATES: ChallengeTemplate[] = [
  {
    id: 'tpl_21_self',
    name: '21-Day Self Improvement',
    description: 'Build balanced daily habits across body, mind, learning, and focus.',
    duration: 21,
    category: 'Personal development',
    iconKey: 'sprout',
    activities: [
      { title: 'Read 10 pages', description: 'Non-fiction or a book that stretches your thinking.', xpReward: 20, category: 'Reading', attributes: ['intelligence'], reminderTime: '20:30' },
      { title: 'Exercise for 30 minutes', description: 'Walk, strength train, run, or stretch intentionally.', xpReward: 30, category: 'Fitness', attributes: ['strength', 'happiness'], reminderTime: '07:30' },
      { title: 'Learn something new', description: 'Study a skill, article, or lesson for 20 minutes.', xpReward: 20, category: 'Learning', attributes: ['intelligence'], reminderTime: '18:00' },
      { title: 'Practise speaking', description: 'Read aloud, journal by voice, or record a 2-minute reflection.', xpReward: 20, category: 'Speaking', attributes: ['discipline', 'intelligence'], reminderTime: '19:00' },
      { title: 'Avoid unnecessary social media', description: 'Keep scrolling purposeful and brief today.', xpReward: 20, category: 'Productivity', attributes: ['discipline'], reminderTime: '21:00' },
      { title: 'Drink sufficient water', description: 'Aim for at least 8 full glasses throughout the day.', xpReward: 10, category: 'Hydration', attributes: ['happiness', 'strength'], reminderTime: '12:00' },
    ],
    suggestedReward: {
      name: 'New hardcover book',
      category: 'Shopping',
      estimatedCost: 28,
      promiseText: 'I promise myself a new book from my wishlist when I complete 21 days.',
    },
  },
  {
    id: 'tpl_75_fitness',
    name: '75-Day Fitness Challenge',
    description: 'Build strength, stamina, and steady recovery over 75 focused days.',
    duration: 75,
    category: 'Fitness',
    iconKey: 'dumbbell',
    activities: [
      { title: 'Strength or cardio workout', description: 'Complete 45 minutes of deliberate movement.', xpReward: 30, category: 'Fitness', attributes: ['strength', 'discipline'], reminderTime: '07:00' },
      { title: 'Outdoor brisk walk', description: 'Get outside for 25 minutes of fresh air and daylight.', xpReward: 20, category: 'Fitness', attributes: ['strength', 'happiness'], reminderTime: '17:30' },
      { title: 'Mobility & stretching', description: 'Ten quiet minutes keeping joints loose and pain-free.', xpReward: 10, category: 'Mindfulness', attributes: ['strength', 'happiness'], reminderTime: '21:00' },
      { title: 'Protein & water check-in', description: 'Stay hydrated and fuel your meals well.', xpReward: 10, category: 'Hydration', attributes: ['discipline'], reminderTime: '13:00' },
    ],
    suggestedReward: {
      name: 'New running sneakers',
      category: 'Shopping',
      estimatedCost: 130,
      promiseText: 'I promise myself new sneakers when I finish my 75-day fitness journey.',
    },
  },
  {
    id: 'tpl_30_reading',
    name: '30-Day Reading Challenge',
    description: 'Replace late-night scrolling with a calm daily reading ritual.',
    duration: 30,
    category: 'Reading',
    iconKey: 'book',
    activities: [
      { title: 'Read 20 pages', description: 'Stay present without checking notifications.', xpReward: 20, category: 'Reading', attributes: ['intelligence', 'happiness'], reminderTime: '21:15' },
      { title: 'Write 1 takeaway', description: 'Summarize one idea in your own words.', xpReward: 10, category: 'Learning', attributes: ['intelligence', 'discipline'], reminderTime: '21:45' },
      { title: 'Screen-free wind-down', description: 'Put your phone away 30 minutes before sleep.', xpReward: 20, category: 'Sleep', attributes: ['discipline', 'happiness'], reminderTime: '22:00' },
    ],
    suggestedReward: {
      name: 'Cozy café afternoon & bookstore trip',
      category: 'Food & Treats',
      estimatedCost: 35,
      promiseText: 'I promise myself a slow afternoon at my favorite café when I finish 30 days of reading.',
    },
  },
  {
    id: 'tpl_7_productivity',
    name: '7-Day Productivity Sprint',
    description: 'A quick one-week reset to clear friction and regain momentum.',
    duration: 7,
    category: 'Productivity',
    iconKey: 'target',
    activities: [
      { title: 'Plan top 3 priorities', description: 'Write down your three non-negotiables before 9 AM.', xpReward: 10, category: 'Productivity', attributes: ['discipline'], reminderTime: '08:30' },
      { title: '90-minute deep work block', description: 'Single-task with notifications silenced.', xpReward: 30, category: 'Productivity', attributes: ['discipline', 'intelligence'], reminderTime: '10:00' },
      { title: 'Tidy workspace', description: 'Reset your desk so tomorrow starts clean.', xpReward: 10, category: 'Productivity', attributes: ['happiness'], reminderTime: '18:30' },
    ],
    suggestedReward: {
      name: 'Favorite artisanal ice cream',
      category: 'Food & Treats',
      estimatedCost: 12,
      promiseText: 'I promise myself a celebratory scoop of ice cream after 7 focused days.',
    },
  },
  {
    id: 'tpl_30_nospend',
    name: '30-Day No-Spend Challenge',
    description: 'Pause impulse buying and build calm awareness around money.',
    duration: 30,
    category: 'Financial discipline',
    iconKey: 'wallet',
    activities: [
      { title: 'Zero impulse purchases', description: 'Stick to planned essentials only today.', xpReward: 30, category: 'Finance', attributes: ['discipline'], reminderTime: '20:00' },
      { title: 'Log daily expenses', description: 'Record everything spent in under 3 minutes.', xpReward: 10, category: 'Finance', attributes: ['discipline', 'intelligence'], reminderTime: '20:30' },
      { title: 'Cook or pack meals', description: 'Choose home-prepared food over delivery.', xpReward: 20, category: 'Finance', attributes: ['discipline', 'strength'], reminderTime: '12:30' },
    ],
    suggestedReward: {
      name: 'Weekend day-trip experience',
      category: 'Travel & Experiences',
      estimatedCost: 90,
      promiseText: 'I promise myself a guilt-free day trip funded by what I saved over 30 days.',
    },
  },
  {
    id: 'tpl_21_learning',
    name: '21-Day Learning Challenge',
    description: 'Practice a new language, instrument, or technical skill every day.',
    duration: 21,
    category: 'Learning',
    iconKey: 'graduation',
    activities: [
      { title: '25 minutes deliberate practice', description: 'Work on the hardest part of the skill first.', xpReward: 30, category: 'Learning', attributes: ['intelligence', 'discipline'], reminderTime: '19:00' },
      { title: 'Review yesterday’s notes', description: 'Use quick recall before opening the textbook.', xpReward: 10, category: 'Learning', attributes: ['intelligence'], reminderTime: '09:00' },
      { title: 'Share or explain one concept', description: 'Teach it briefly to solidify understanding.', xpReward: 20, category: 'Speaking', attributes: ['intelligence', 'happiness'], reminderTime: '20:00' },
    ],
    suggestedReward: {
      name: 'Movie night & takeout',
      category: 'Entertainment',
      estimatedCost: 30,
      promiseText: 'I promise myself a relaxed movie night once I complete 21 days of learning.',
    },
  },
];

export const BASE_ACHIEVEMENTS: Achievement[] = [
  { id: 'ach_first_quest', title: 'First Promise Kept', description: 'Complete your very first daily activity.', iconKey: 'check', target: 1, progress: 0 },
  { id: 'ach_streak_5', title: 'Steady Rhythm', description: 'Complete five consecutive successful days.', iconKey: 'flame', target: 5, progress: 0 },
  { id: 'ach_streak_7', title: 'Seven-Day Spark', description: 'Keep a seven-day consistency streak.', iconKey: 'calendar', target: 7, progress: 0 },
  { id: 'ach_100_activities', title: 'Century Keeper', description: 'Complete 100 daily activities across all challenges.', iconKey: 'layers', target: 100, progress: 0 },
  { id: 'ach_1000_xp', title: 'Rising Energy', description: 'Earn 1,000 total XP from kept promises.', iconKey: 'zap', target: 1000, progress: 0 },
  { id: 'ach_first_evo', title: 'First Evolution', description: 'Reach Level 6 and evolve your companion.', iconKey: 'award', target: 6, progress: 0 },
  { id: 'ach_first_challenge', title: 'Challenge Finisher', description: 'Complete your first full personal challenge.', iconKey: 'trophy', target: 1, progress: 0 },
  { id: 'ach_21_day', title: '21-Day Builder', description: 'Complete a challenge of 21 days or longer.', iconKey: 'sprout', target: 21, progress: 0 },
  { id: 'ach_30_day', title: '30-Day Anchor', description: 'Complete a challenge of 30 days or longer.', iconKey: 'shield', target: 30, progress: 0 },
  { id: 'ach_75_day', title: '75-Day Legend', description: 'Complete a challenge of 75 days or longer.', iconKey: 'crown', target: 75, progress: 0 },
];
