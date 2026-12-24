import { BASE_ACHIEVEMENTS, EVOLUTION_STAGES, type StageMeta } from '../data/catalog';
import type {
  Achievement,
  Activity,
  AppData,
  Challenge,
  DailyActivityRecord,
  EvolutionStage,
  ExpressionType,
  Reward,
} from '../types/models';
import { addDaysISO, diffDaysISO, getTodayISO, getWeekday, isSameMonth } from '../utils/date';

/**
 * Progressive XP curve matching spec:
 * Level 1: 0 XP
 * Level 2: 100 XP  (+100)
 * Level 3: 250 XP  (+150)
 * Level 4: 450 XP  (+200)
 * Level 5: 700 XP  (+250)
 * Step grows by +50 per level.
 */
export function getXPThresholdForLevel(level: number): number {
  if (level <= 1) return 0;
  let total = 0;
  for (let lv = 2; lv <= level; lv++) {
    total += 100 + (lv - 2) * 50;
  }
  return total;
}

export function getLevelFromXP(totalXP: number): {
  level: number;
  currentLevelStartXP: number;
  nextLevelXP: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
} {
  const safeXP = Math.max(0, Math.floor(totalXP));
  let level = 1;
  while (getXPThresholdForLevel(level + 1) <= safeXP && level < 100) {
    level++;
  }
  const currentLevelStartXP = getXPThresholdForLevel(level);
  const nextLevelXP = getXPThresholdForLevel(level + 1);
  const xpIntoLevel = safeXP - currentLevelStartXP;
  const xpNeededForNext = Math.max(1, nextLevelXP - currentLevelStartXP);
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / xpNeededForNext) * 100));
  return {
    level,
    currentLevelStartXP,
    nextLevelXP,
    xpIntoLevel,
    xpNeededForNext,
    progressPercent,
  };
}

export function getEvolutionStage(level: number): StageMeta {
  if (level >= 31) return EVOLUTION_STAGES[3];
  if (level >= 16) return EVOLUTION_STAGES[2];
  if (level >= 6) return EVOLUTION_STAGES[1];
  return EVOLUTION_STAGES[0];
}

export function getEvolutionStageId(level: number): EvolutionStage {
  return getEvolutionStage(level).id;
}

export function isActivityScheduledOnDate(
  activity: Activity,
  challenge: Challenge,
  dateISO: string
): boolean {
  if (!activity.isActive) return false;
  if (challenge.status === 'paused' || challenge.status === 'archived') return false;
  if (dateISO < challenge.startDate || dateISO > challenge.endDate) return false;

  if (activity.frequencyType === 'daily') return true;
  if (activity.frequencyType === 'weekdays') {
    const day = getWeekday(dateISO);
    return (activity.weekdays || []).includes(day);
  }
  if (activity.frequencyType === 'weekly_target') {
    // Allow flexible completion on any day within the challenge window
    return true;
  }
  return true;
}

export function getScheduledActivitiesForDate(
  data: AppData,
  dateISO: string
): { activity: Activity; challenge: Challenge; record?: DailyActivityRecord }[] {
  const challengeMap = new Map(data.challenges.map((c) => [c.id, c]));
  const recordMap = new Map(
    data.records.filter((r) => r.scheduledDate === dateISO).map((r) => [r.activityId, r])
  );

  // Also include historical records even if the activity was later disabled or deleted
  const includedActivityIds = new Set<string>();
  const items: { activity: Activity; challenge: Challenge; record?: DailyActivityRecord }[] = [];

  for (const activity of data.activities) {
    const challenge = challengeMap.get(activity.challengeId);
    if (!challenge) continue;
    const existingRecord = recordMap.get(activity.id);

    if (existingRecord && existingRecord.locked) {
      includedActivityIds.add(activity.id);
      items.push({ activity, challenge, record: existingRecord });
      continue;
    }

    if (isActivityScheduledOnDate(activity, challenge, dateISO)) {
      includedActivityIds.add(activity.id);
      items.push({ activity, challenge, record: existingRecord });
    }
  }

  return items;
}

export function getDayStats(data: AppData, dateISO: string): {
  date: string;
  scheduled: number;
  completed: number;
  completionPercentage: number;
  xpEarned: number;
  reviewSubmitted: boolean;
  status: 'complete' | 'partial' | 'missed' | 'future' | 'empty';
} {
  const today = getTodayISO();
  const summary = data.summaries.find((s) => s.date === dateISO);
  const xpEarned = data.transactions
    .filter((t) => t.date === dateISO)
    .reduce((sum, t) => sum + t.amount, 0);

  if (summary && summary.reviewSubmitted) {
    const status =
      summary.totalScheduled === 0
        ? 'empty'
        : summary.totalCompleted === summary.totalScheduled
        ? 'complete'
        : summary.totalCompleted > 0
        ? 'partial'
        : 'missed';
    return {
      date: dateISO,
      scheduled: summary.totalScheduled,
      completed: summary.totalCompleted,
      completionPercentage: summary.completionPercentage,
      xpEarned: Math.max(xpEarned, summary.xpEarned),
      reviewSubmitted: true,
      status,
    };
  }

  const items = getScheduledActivitiesForDate(data, dateISO);
  const scheduled = items.length;
  const completed = items.filter((i) => i.record?.isCompleted).length;
  const completionPercentage = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;

  let status: 'complete' | 'partial' | 'missed' | 'future' | 'empty';
  if (scheduled === 0) status = 'empty';
  else if (completed === scheduled) status = 'complete';
  else if (dateISO > today) status = 'future';
  else if (completed > 0) status = 'partial';
  else if (dateISO === today) status = 'future';
  else status = 'missed';

  return {
    date: dateISO,
    scheduled,
    completed,
    completionPercentage,
    xpEarned,
    reviewSubmitted: false,
    status,
  };
}

export function getChallengeProgress(data: AppData, challenge: Challenge, referenceDateISO = getTodayISO()) {
  const totalDays = Math.max(1, challenge.duration);
  const rawElapsed = diffDaysISO(challenge.startDate, referenceDateISO) + 1;
  const currentDay = Math.max(1, Math.min(totalDays, rawElapsed));
  const remainingDays = Math.max(0, totalDays - currentDay);
  const hasEnded = referenceDateISO > challenge.endDate;

  const challengeActivities = data.activities.filter((a) => a.challengeId === challenge.id && a.isActive);

  // Calculate scheduled & completed up to min(referenceDate, endDate)
  let totalScheduledSoFar = 0;
  let totalCompletedSoFar = 0;
  let totalScheduledFull = 0;
  let completedDaysCount = 0;

  for (let i = 0; i < totalDays; i++) {
    const d = addDaysISO(challenge.startDate, i);
    const dayActs = challengeActivities.filter((a) => isActivityScheduledOnDate(a, challenge, d));
    const scheduledCount = dayActs.length;
    totalScheduledFull += scheduledCount;

    if (d <= referenceDateISO) {
      totalScheduledSoFar += scheduledCount;
      let dayDone = 0;
      for (const act of dayActs) {
        const rec = data.records.find(
          (r) => r.activityId === act.id && r.scheduledDate === d && r.isCompleted
        );
        if (rec) {
          dayDone++;
          totalCompletedSoFar++;
        }
      }
      if (scheduledCount > 0 && dayDone === scheduledCount) {
        completedDaysCount++;
      }
    }
  }

  const todayActs = challengeActivities.filter((a) =>
    isActivityScheduledOnDate(a, challenge, referenceDateISO)
  );
  const todayCompleted = todayActs.filter((a) =>
    data.records.some(
      (r) => r.activityId === a.id && r.scheduledDate === referenceDateISO && r.isCompleted
    )
  ).length;

  const completionPercentage =
    totalScheduledSoFar > 0 ? Math.round((totalCompletedSoFar / totalScheduledSoFar) * 100) : 0;

  const overallDayProgress = Math.min(100, Math.round((currentDay / totalDays) * 100));
  const xpEarnedInChallenge = data.transactions
    .filter((t) => t.challengeId === challenge.id)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalCompletedAllTime = data.records.filter(
    (r) => r.challengeId === challenge.id && r.isCompleted
  ).length;

  const isFullyCompleted =
    (challenge.status === 'completed') ||
    (completedDaysCount >= totalDays) ||
    (totalScheduledFull > 0 && totalCompletedAllTime >= totalScheduledFull);

  return {
    currentDay,
    totalDays,
    remainingDays,
    todayScheduled: todayActs.length,
    todayCompleted,
    totalScheduledSoFar,
    totalCompletedSoFar,
    totalScheduledFull,
    totalCompletedAllTime,
    completedDaysCount,
    completionPercentage,
    overallDayProgress,
    xpEarnedInChallenge,
    hasEnded,
    isFullyCompleted,
  };
}

export function getStreaks(data: AppData, todayISO = getTodayISO()): {
  currentStreak: number;
  longestStreak: number;
} {
  // Build map of dates with completed >= 1 activity and >= 50% (or all) scheduled
  let earliest = todayISO;
  for (const c of data.challenges) {
    if (c.startDate < earliest) earliest = c.startDate;
  }
  for (const r of data.records) {
    if (r.scheduledDate < earliest) earliest = r.scheduledDate;
  }

  let currentStreak = 0;
  let longestStreak = 0;
  let running = 0;

  const daysTotal = Math.max(0, diffDaysISO(earliest, todayISO));
  for (let i = 0; i <= daysTotal; i++) {
    const d = addDaysISO(earliest, i);
    const stats = getDayStats(data, d);
    const isSuccessful = stats.scheduled > 0 && stats.completed === stats.scheduled;
    if (isSuccessful) {
      running++;
      if (running > longestStreak) longestStreak = running;
    } else if (d < todayISO) {
      // Only break streak on past days where scheduled tasks weren't completed
      if (stats.scheduled > 0) {
        running = 0;
      }
    }
  }

  // Current streak counts back from today (if today complete) or yesterday (grace period during the day)
  const todayStats = getDayStats(data, todayISO);
  let cursor =
    todayStats.scheduled > 0 && todayStats.completed === todayStats.scheduled
      ? todayISO
      : addDaysISO(todayISO, -1);

  for (let guard = 0; guard < 400; guard++) {
    if (cursor < earliest) break;
    const stats = getDayStats(data, cursor);
    if (stats.scheduled > 0 && stats.completed === stats.scheduled) {
      currentStreak++;
      cursor = addDaysISO(cursor, -1);
    } else if (stats.scheduled === 0) {
      cursor = addDaysISO(cursor, -1);
    } else {
      break;
    }
  }

  return { currentStreak, longestStreak };
}

export function getCharacterExpression(
  data: AppData,
  todayISO = getTodayISO(),
  justCompleted = false
): ExpressionType {
  const stats = getDayStats(data, todayISO);
  if (stats.scheduled > 0 && stats.completed === stats.scheduled) return 'celebrating';
  if (justCompleted) return 'excited';
  if (stats.scheduled > 0 && stats.completionPercentage >= 60) return 'very_happy';
  if (stats.completed > 0) return 'happy';

  const yesterdayStats = getDayStats(data, addDaysISO(todayISO, -1));
  if (yesterdayStats.scheduled > 0 && yesterdayStats.completed === 0) {
    return 'sleepy';
  }
  if (data.profile.happiness < 40) return 'sleepy';
  return 'neutral';
}

export function getCharacterMessage(data: AppData, todayISO = getTodayISO()): string {
  const stats = getDayStats(data, todayISO);
  const remaining = Math.max(0, stats.scheduled - stats.completed);

  if (stats.scheduled === 0) {
    return 'A quiet day ahead! Create a challenge whenever you feel ready.';
  }
  if (remaining === 0) {
    return "Every promise kept today! I'm proud of you.";
  }
  if (remaining === 1) {
    return 'Just one quest left today. Let’s finish strong together!';
  }
  if (remaining === 2) {
    return 'Only two tasks left! You’re getting stronger every day.';
  }
  if (stats.completed > 0) {
    return 'Nice momentum. Small steps make big changes.';
  }

  const yesterdayStats = getDayStats(data, addDaysISO(todayISO, -1));
  if (yesterdayStats.scheduled > 0 && yesterdayStats.completed === 0) {
    return 'Fresh start today! No guilt about yesterday—one small quest wakes me right up.';
  }

  return 'Let’s complete today’s quests together!';
}

export function evaluateRewardEligibility(
  data: AppData,
  reward: Reward,
  todayISO = getTodayISO()
): { eligible: boolean; progressLabel: string; progressPercent: number } {
  const challenge = data.challenges.find((c) => c.id === reward.challengeId);
  if (!challenge) {
    return { eligible: false, progressLabel: 'Challenge unavailable', progressPercent: 0 };
  }

  const p = getChallengeProgress(data, challenge, todayISO);

  if (reward.unlockCondition === 'full_challenge') {
    const pct = p.totalScheduledFull > 0
      ? Math.min(100, Math.round((p.totalCompletedAllTime / p.totalScheduledFull) * 100))
      : p.overallDayProgress;
    return {
      eligible: p.isFullyCompleted,
      progressLabel: `${p.completedDaysCount} / ${p.totalDays} full days`,
      progressPercent: p.isFullyCompleted ? 100 : pct,
    };
  }

  if (reward.unlockCondition === 'completion_80') {
    const pct = p.totalScheduledFull > 0
      ? Math.min(100, Math.round((p.totalCompletedAllTime / p.totalScheduledFull) * 100))
      : 0;
    const eligible = pct >= 80 && p.currentDay >= Math.ceil(p.totalDays * 0.8);
    return {
      eligible,
      progressLabel: `${pct}% of challenge (80% needed)`,
      progressPercent: Math.min(100, Math.round((pct / 80) * 100)),
    };
  }

  if (reward.unlockCondition === 'milestone_day') {
    const targetDay = Math.max(1, reward.milestoneDay || 7);
    const eligible = p.completedDaysCount >= targetDay;
    return {
      eligible,
      progressLabel: `${p.completedDaysCount} / ${targetDay} completed days`,
      progressPercent: Math.min(100, Math.round((p.completedDaysCount / targetDay) * 100)),
    };
  }

  if (reward.unlockCondition === 'xp_target') {
    const targetXP = Math.max(50, reward.xpTarget || 500);
    const currentXP = Math.max(0, p.xpEarnedInChallenge);
    return {
      eligible: currentXP >= targetXP,
      progressLabel: `${currentXP} / ${targetXP} XP in challenge`,
      progressPercent: Math.min(100, Math.round((currentXP / targetXP) * 100)),
    };
  }

  return { eligible: false, progressLabel: 'In progress', progressPercent: 0 };
}

export function computeAchievements(data: AppData): Achievement[] {
  const totalCompletedActivities = data.records.filter((r) => r.isCompleted).length;
  const { longestStreak } = getStreaks(data);
  const completedChallenges = data.challenges.filter((c) => {
    const p = getChallengeProgress(data, c);
    return p.isFullyCompleted || c.status === 'completed';
  });
  const longestCompletedChallenge = completedChallenges.reduce(
    (max, c) => Math.max(max, c.duration),
    0
  );

  const existingMap = new Map(data.achievements.map((a) => [a.id, a]));
  const nowISO = new Date().toISOString();

  return BASE_ACHIEVEMENTS.map((base) => {
    const prev = existingMap.get(base.id);
    let progress = 0;

    switch (base.id) {
      case 'ach_first_quest':
        progress = totalCompletedActivities;
        break;
      case 'ach_streak_5':
        progress = longestStreak;
        break;
      case 'ach_streak_7':
        progress = longestStreak;
        break;
      case 'ach_100_activities':
        progress = totalCompletedActivities;
        break;
      case 'ach_1000_xp':
        progress = data.profile.totalXP;
        break;
      case 'ach_first_evo':
        progress = data.profile.level;
        break;
      case 'ach_first_challenge':
        progress = completedChallenges.length;
        break;
      case 'ach_21_day':
      case 'ach_30_day':
      case 'ach_75_day':
        progress = longestCompletedChallenge;
        break;
    }

    const achieved = progress >= base.target;
    return {
      ...base,
      progress: Math.min(base.target, progress),
      unlockedAt: prev?.unlockedAt || (achieved ? nowISO : undefined),
    };
  });
}

export interface PeriodReport {
  totalScheduled: number;
  totalCompleted: number;
  completionRate: number;
  xpEarned: number;
  successfulDays: number;
  bestActivity: { title: string; count: number; rate: number } | null;
  leastActivity: { title: string; count: number; rate: number } | null;
  rewardsUnlocked: number;
  dailyPoints: { date: string; label: string; scheduled: number; completed: number; pct: number; xp: number }[];
}

export function buildPeriodReport(data: AppData, dates: string[]): PeriodReport {
  let totalScheduled = 0;
  let totalCompleted = 0;
  let xpEarned = 0;
  let successfulDays = 0;

  const activityStats = new Map<string, { title: string; scheduled: number; completed: number }>();

  const dailyPoints = dates.map((d) => {
    const dayStats = getDayStats(data, d);
    totalScheduled += dayStats.scheduled;
    totalCompleted += dayStats.completed;
    xpEarned += dayStats.xpEarned;
    if (dayStats.scheduled > 0 && dayStats.completed === dayStats.scheduled) {
      successfulDays++;
    }

    const dayItems = getScheduledActivitiesForDate(data, d);
    for (const item of dayItems) {
      const entry = activityStats.get(item.activity.title) || {
        title: item.activity.title,
        scheduled: 0,
        completed: 0,
      };
      entry.scheduled++;
      if (item.record?.isCompleted) entry.completed++;
      activityStats.set(item.activity.title, entry);
    }

    return {
      date: d,
      label: d.slice(8),
      scheduled: dayStats.scheduled,
      completed: dayStats.completed,
      pct: dayStats.completionPercentage,
      xp: dayStats.xpEarned,
    };
  });

  const ranked = Array.from(activityStats.values())
    .filter((a) => a.scheduled > 0)
    .map((a) => ({
      title: a.title,
      count: a.completed,
      rate: Math.round((a.completed / a.scheduled) * 100),
    }))
    .sort((a, b) => b.rate - a.rate || b.count - a.count);

  const dateSet = new Set(dates);
  const rewardsUnlocked = data.rewards.filter(
    (r) => r.unlockedAt && dateSet.has(r.unlockedAt.slice(0, 10))
  ).length;

  return {
    totalScheduled,
    totalCompleted,
    completionRate: totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0,
    xpEarned,
    successfulDays,
    bestActivity: ranked.length > 0 ? ranked[0] : null,
    leastActivity: ranked.length > 1 ? ranked[ranked.length - 1] : null,
    rewardsUnlocked,
    dailyPoints,
  };
}

export function getMonthDates(year: number, monthIndex: number): string[] {
  const days: string[] = [];
  const cursor = new Date(year, monthIndex, 1, 12, 0, 0);
  while (cursor.getMonth() === monthIndex) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    days.push(`${y}-${m}-${d}`);
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function getCompletedChallengesInMonth(data: AppData, year: number, monthIndex: number): number {
  return data.challenges.filter((c) => {
    const p = getChallengeProgress(data, c);
    return (c.status === 'completed' || p.isFullyCompleted) && isSameMonth(c.endDate, year, monthIndex);
  }).length;
}

export function getClaimedRewardsInMonth(data: AppData, year: number, monthIndex: number): number {
  return data.rewards.filter(
    (r) => r.status === 'claimed' && r.claimedAt && isSameMonth(r.claimedAt.slice(0, 10), year, monthIndex)
  ).length;
}
