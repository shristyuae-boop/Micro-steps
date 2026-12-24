export type CreatureId = 'moss' | 'ripple' | 'spark' | 'luma' | 'ember';

export type EvolutionStage = 'baby' | 'growing' | 'evolved' | 'legendary';

export type AttributeKey = 'strength' | 'intelligence' | 'happiness' | 'discipline';

export type ExpressionType =
  | 'very_happy'
  | 'happy'
  | 'neutral'
  | 'sleepy'
  | 'excited'
  | 'celebrating';

export type ChallengeStatus = 'active' | 'paused' | 'completed' | 'archived';

export type FrequencyType = 'daily' | 'weekdays' | 'weekly_target';

export type RewardCategory =
  | 'Shopping'
  | 'Food & Treats'
  | 'Travel & Experiences'
  | 'Entertainment'
  | 'Personal Care'
  | 'Custom';

export type RewardUnlockCondition =
  | 'full_challenge'
  | 'completion_80'
  | 'milestone_day'
  | 'xp_target';

export type RewardStatus = 'locked' | 'unlocked' | 'claimed';

export type XPTransactionType =
  | 'activity'
  | 'reversal'
  | 'daily_bonus'
  | 'streak_bonus'
  | 'challenge_bonus'
  | 'evolution_bonus';

export type NavTab = 'home' | 'challenges' | 'calendar' | 'reports' | 'profile' | 'rewards';

export interface UserProfile {
  id: string;
  name: string;
  selectedCharacter: CreatureId;
  characterName: string;
  totalXP: number;
  level: number;
  happiness: number; // 0..100
  strength: number;
  intelligence: number;
  discipline: number;
  interests: string[];
  themeMode: 'light' | 'dark';
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  endOfDayReminderTime: string;
  milestoneNotifications: boolean;
  rewardNotifications: boolean;
  evolutionNotifications: boolean;
  equippedHat: string | null;
  equippedAccessory: string | null;
  equippedBackground: string;
  onboardingComplete: boolean;
  createdAt: string;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  duration: number;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  category: string;
  iconKey: string;
  status: ChallengeStatus;
  reminderTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  challengeId: string;
  title: string;
  description: string;
  xpReward: number;
  category: string;
  attributes: AttributeKey[];
  frequencyType: FrequencyType;
  weekdays?: number[]; // 0 = Sun ... 6 = Sat
  timesPerWeek?: number;
  reminderTime: string;
  isActive: boolean;
  createdAt: string;
}

export interface DailyActivityRecord {
  id: string; // `${activityId}__${scheduledDate}`
  activityId: string;
  challengeId: string;
  scheduledDate: string; // YYYY-MM-DD
  activityTitleSnapshot: string;
  activityCategorySnapshot: string;
  xpValueSnapshot: number;
  attributesSnapshot: AttributeKey[];
  isCompleted: boolean;
  completedAt: string | null;
  xpAwarded: number;
  locked: boolean;
}

export interface DailySummary {
  id: string; // YYYY-MM-DD
  date: string; // YYYY-MM-DD
  totalScheduled: number;
  totalCompleted: number;
  completionPercentage: number;
  xpEarned: number;
  reviewSubmitted: boolean;
  submittedAt?: string;
  note?: string;
  moodReaction?: ExpressionType;
}

export interface XPTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  activityId?: string;
  challengeId?: string;
  amount: number;
  transactionType: XPTransactionType;
  description: string;
  createdAt: string;
}

export interface Reward {
  id: string;
  challengeId: string;
  name: string;
  description: string;
  imageUrl?: string;
  category: RewardCategory;
  estimatedCost?: number;
  currency: string;
  unlockCondition: RewardUnlockCondition;
  milestoneDay?: number;
  xpTarget?: number;
  status: RewardStatus;
  promiseText: string;
  createdAt: string;
  unlockedAt?: string;
  claimedAt?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  unlockedAt?: string;
  target: number;
  progress: number;
}

export interface ReminderItem {
  id: string;
  title: string;
  message: string;
  type: 'daily' | 'milestone' | 'reward' | 'evolution';
  createdAt: string;
  read: boolean;
}

export interface AppData {
  profile: UserProfile;
  challenges: Challenge[];
  activities: Activity[];
  records: DailyActivityRecord[];
  summaries: DailySummary[];
  transactions: XPTransaction[];
  rewards: Reward[];
  achievements: Achievement[];
  notifications: ReminderItem[];
}
