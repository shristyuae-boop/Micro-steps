import { CHALLENGE_TEMPLATES, CREATURE_MAP } from '../data/catalog';
import type {
  Activity,
  AppData,
  Challenge,
  CreatureId,
  DailyActivityRecord,
  DailySummary,
  Reward,
  XPTransaction,
} from '../types/models';
import { addDaysISO, getTodayISO } from '../utils/date';
import { computeAchievements, getLevelFromXP } from './gameEngine';

export function createStarterData(options?: {
  userName?: string;
  creatureId?: CreatureId;
  characterName?: string;
  interests?: string[];
  themeMode?: 'light' | 'dark';
  notificationsEnabled?: boolean;
  includeStarterChallenge?: boolean;
  onboardingComplete?: boolean;
}): AppData {
  const today = getTodayISO();
  const creatureId: CreatureId = options?.creatureId || 'moss';
  const creatureMeta = CREATURE_MAP[creatureId];
  const includeStarter = options?.includeStarterChallenge !== false;
  const nowISO = new Date().toISOString();

  const challenges: Challenge[] = [];
  const activities: Activity[] = [];
  const records: DailyActivityRecord[] = [];
  const summaries: DailySummary[] = [];
  const transactions: XPTransaction[] = [];
  const rewards: Reward[] = [];

  let totalXP = 0;
  let strength = 2;
  let intelligence = 3;
  let discipline = 3;
  let happiness = 72;

  if (includeStarter) {
    const tpl = CHALLENGE_TEMPLATES[0]; // 21-Day Self Improvement
    const startDate = addDaysISO(today, -3);
    const endDate = addDaysISO(startDate, tpl.duration - 1);
    const challengeId = 'chal_starter_21';

    challenges.push({
      id: challengeId,
      name: tpl.name,
      description: tpl.description,
      duration: tpl.duration,
      startDate,
      endDate,
      category: tpl.category,
      iconKey: tpl.iconKey,
      status: 'active',
      reminderTime: '08:30',
      createdAt: addDaysISO(today, -3) + 'T08:00:00.000Z',
      updatedAt: nowISO,
    });

    tpl.activities.forEach((a, idx) => {
      activities.push({
        id: `act_starter_${idx + 1}`,
        challengeId,
        title: a.title,
        description: a.description,
        xpReward: a.xpReward,
        category: a.category,
        attributes: a.attributes,
        frequencyType: 'daily',
        reminderTime: a.reminderTime,
        isActive: true,
        createdAt: addDaysISO(today, -3) + 'T08:00:00.000Z',
      });
    });

    // Seed 3 previous days so Calendar & Reports show real activity right away while Today is fresh
    const pastPatterns: number[][] = [
      [0, 1, 2, 3, 4, 5], // Day 1: 6/6 complete
      [0, 1, 2, 4, 5],    // Day 2: 5/6 partial
      [0, 1, 2, 3, 4, 5], // Day 3: 6/6 complete
    ];

    pastPatterns.forEach((completedIndices, dayOffset) => {
      const d = addDaysISO(startDate, dayOffset);
      let dayXP = 0;

      activities.forEach((act, idx) => {
        const done = completedIndices.includes(idx);
        const recId = `${act.id}__${d}`;
        records.push({
          id: recId,
          activityId: act.id,
          challengeId,
          scheduledDate: d,
          activityTitleSnapshot: act.title,
          activityCategorySnapshot: act.category,
          xpValueSnapshot: act.xpReward,
          attributesSnapshot: act.attributes,
          isCompleted: done,
          completedAt: done ? `${d}T19:00:00.000Z` : null,
          xpAwarded: done ? act.xpReward : 0,
          locked: true,
        });

        if (done) {
          dayXP += act.xpReward;
          totalXP += act.xpReward;
          if (act.attributes.includes('strength')) strength += 1;
          if (act.attributes.includes('intelligence')) intelligence += 1;
          if (act.attributes.includes('discipline')) discipline += 1;
          if (act.attributes.includes('happiness')) happiness = Math.min(100, happiness + 2);

          transactions.push({
            id: `tx_seed_${d}_${idx}`,
            date: d,
            activityId: act.id,
            challengeId,
            amount: act.xpReward,
            transactionType: 'activity',
            description: `Completed: ${act.title}`,
            createdAt: `${d}T19:00:00.000Z`,
          });
        }
      });

      if (completedIndices.length === activities.length) {
        dayXP += 25;
        totalXP += 25;
        transactions.push({
          id: `tx_seed_bonus_${d}`,
          date: d,
          challengeId,
          amount: 25,
          transactionType: 'daily_bonus',
          description: 'All daily activities completed bonus',
          createdAt: `${d}T21:00:00.000Z`,
        });
      }

      summaries.push({
        id: d,
        date: d,
        totalScheduled: activities.length,
        totalCompleted: completedIndices.length,
        completionPercentage: Math.round((completedIndices.length / activities.length) * 100),
        xpEarned: dayXP,
        reviewSubmitted: true,
        submittedAt: `${d}T21:30:00.000Z`,
        note: completedIndices.length === activities.length ? 'Kept every promise today.' : 'Solid progress.',
        moodReaction: completedIndices.length === activities.length ? 'celebrating' : 'happy',
      });
    });

    // Two real-world rewards tied to this challenge
    rewards.push(
      {
        id: 'rew_starter_milestone',
        challengeId,
        name: 'Artisanal Gelato Treat',
        description: 'Celebrate your first full week of keeping promises.',
        category: 'Food & Treats',
        estimatedCost: 12,
        currency: 'USD',
        unlockCondition: 'milestone_day',
        milestoneDay: 7,
        status: 'locked',
        promiseText: 'I promise myself a favorite scoop of gelato once I complete 7 full days.',
        createdAt: nowISO,
      },
      {
        id: 'rew_starter_final',
        challengeId,
        name: 'New Hardcover Book',
        description: 'Pick up the book at the top of my reading wishlist.',
        category: 'Shopping',
        estimatedCost: 28,
        currency: 'USD',
        unlockCondition: 'full_challenge',
        status: 'locked',
        promiseText: 'I promise myself a new book when I complete my 21-day self improvement challenge.',
        createdAt: nowISO,
      }
    );
  }

  const levelInfo = getLevelFromXP(totalXP);

  const data: AppData = {
    profile: {
      id: 'user_local',
      name: options?.userName?.trim() || 'Explorer',
      selectedCharacter: creatureId,
      characterName: options?.characterName?.trim() || creatureMeta.defaultName,
      totalXP,
      level: levelInfo.level,
      happiness,
      strength,
      intelligence,
      discipline,
      interests: options?.interests || ['Fitness', 'Reading', 'Personal development'],
      themeMode: options?.themeMode || 'light',
      soundEnabled: true,
      hapticsEnabled: true,
      notificationsEnabled: options?.notificationsEnabled ?? true,
      dailyReminderTime: '08:30',
      endOfDayReminderTime: '21:00',
      milestoneNotifications: true,
      rewardNotifications: true,
      evolutionNotifications: true,
      equippedHat: 'hat_none',
      equippedAccessory: 'acc_none',
      equippedBackground: 'bg_meadow',
      onboardingComplete: options?.onboardingComplete ?? false,
      createdAt: nowISO,
    },
    challenges,
    activities,
    records,
    summaries,
    transactions,
    rewards,
    achievements: [],
    notifications: [
      {
        id: 'notif_welcome',
        title: 'Welcome to Project Evolve',
        message: 'Every promise you keep to yourself makes your companion stronger.',
        type: 'daily',
        createdAt: nowISO,
        read: false,
      },
    ],
  };

  data.achievements = computeAchievements(data);
  return data;
}
