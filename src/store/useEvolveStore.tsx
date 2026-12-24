import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  computeAchievements,
  evaluateRewardEligibility,
  getChallengeProgress,
  getDayStats,
  getEvolutionStage,
  getLevelFromXP,
  getScheduledActivitiesForDate,
  getStreaks,
} from '../engine/gameEngine';
import { createStarterData } from '../engine/seed';
import type {
  Activity,
  AppData,
  Challenge,
  ChallengeStatus,
  CreatureId,
  EvolutionStage,
  Reward,
  UserProfile,
} from '../types/models';
import { getTodayISO } from '../utils/date';
import {
  playAllComplete,
  playChestOpen,
  playLevelUp,
  playQuestComplete,
  playQuestUndo,
  triggerHaptic,
} from '../utils/sound';

const STORAGE_KEY = 'project_evolve_state_v1';

export interface FloatingXP {
  id: number;
  amount: number;
  label?: string;
}

export interface CelebrationState {
  levelUp?: { newLevel: number; evolvedFrom?: EvolutionStage; evolvedTo?: EvolutionStage };
  unlockedReward?: Reward;
  allDoneBanner?: boolean;
}

interface EvolveContextValue {
  data: AppData;
  todayISO: string;
  justCompletedPulse: boolean;
  floatingXPs: FloatingXP[];
  celebration: CelebrationState;
  toast: string | null;
  dismissToast: () => void;
  clearLevelUp: () => void;
  openRewardCelebration: (reward: Reward) => void;
  clearRewardCelebration: () => void;
  completeOnboarding: (payload: {
    name: string;
    selectedCharacter: CreatureId;
    characterName: string;
    interests: string[];
    themeMode: 'light' | 'dark';
    notificationsEnabled: boolean;
    includeStarterChallenge: boolean;
  }) => void;
  skipOnboarding: () => void;
  toggleActivityCompletion: (activityId: string, dateISO?: string) => void;
  submitDailyReview: (dateISO: string, note: string) => void;
  createChallenge: (
    challenge: Omit<Challenge, 'id' | 'createdAt' | 'updatedAt' | 'status'>,
    activities: Omit<Activity, 'id' | 'challengeId' | 'createdAt' | 'isActive'>[],
    rewards: Omit<Reward, 'id' | 'challengeId' | 'createdAt' | 'status'>[]
  ) => Challenge;
  updateChallengeStatus: (challengeId: string, status: ChallengeStatus) => void;
  updateChallengeDetails: (
    challengeId: string,
    patch: Partial<Pick<Challenge, 'name' | 'description' | 'category' | 'reminderTime'>>
  ) => void;
  deleteChallenge: (challengeId: string) => void;
  addActivityToChallenge: (
    challengeId: string,
    activity: Omit<Activity, 'id' | 'challengeId' | 'createdAt' | 'isActive'>
  ) => void;
  updateActivity: (activityId: string, patch: Partial<Omit<Activity, 'id' | 'challengeId' | 'createdAt'>>) => void;
  deleteActivity: (activityId: string) => void;
  createReward: (reward: Omit<Reward, 'id' | 'createdAt' | 'status'>) => void;
  claimReward: (rewardId: string) => void;
  deleteReward: (rewardId: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  toggleTheme: () => void;
  markNotificationsRead: () => void;
  sendTestNotification: () => void;
  resetAllData: () => void;
}

const EvolveContext = createContext<EvolveContextValue | null>(null);

function loadInitialData(): AppData {
  if (typeof window === 'undefined') return createStarterData({ onboardingComplete: false });
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createStarterData({ onboardingComplete: false });
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed || !parsed.profile || !Array.isArray(parsed.challenges)) {
      return createStarterData({ onboardingComplete: false });
    }
    return parsed;
  } catch {
    return createStarterData({ onboardingComplete: false });
  }
}

export const EvolveProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(loadInitialData);
  const [justCompletedPulse, setJustCompletedPulse] = useState(false);
  const [floatingXPs, setFloatingXPs] = useState<FloatingXP[]>([]);
  const [celebration, setCelebration] = useState<CelebrationState>({});
  const [toast, setToast] = useState<string | null>(null);
  const todayISO = getTodayISO();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [data]);

  useEffect(() => {
    const root = document.documentElement;
    if (data.profile.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', data.profile.themeMode === 'dark' ? '#16191F' : '#F6F2E9');
    }
  }, [data.profile.themeMode]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const pushFloatingXP = useCallback((amount: number, label?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setFloatingXPs((prev) => [...prev, { id, amount, label }]);
    window.setTimeout(() => {
      setFloatingXPs((prev) => prev.filter((item) => item.id !== id));
    }, 1500);
  }, []);

  const applyPostProgressChecks = useCallback(
    (
      next: AppData,
      prevLevel: number,
      prevStageId: EvolutionStage,
      today: string,
      notifyEnabled: boolean,
      soundEnabled: boolean
    ): {
      updated: AppData;
      leveledUp?: { newLevel: number; evolvedFrom?: EvolutionStage; evolvedTo?: EvolutionStage };
      newlyUnlockedReward?: Reward;
    } => {
      let leveledUp:
        | { newLevel: number; evolvedFrom?: EvolutionStage; evolvedTo?: EvolutionStage }
        | undefined;
      let newlyUnlockedReward: Reward | undefined;
      const nowISO = new Date().toISOString();

      // Evaluate challenges for auto-completion & 200 XP bonus
      next.challenges = next.challenges.map((ch) => {
        if (ch.status !== 'active') return ch;
        const p = getChallengeProgress(next, ch, today);
        if (p.isFullyCompleted) {
          const alreadyAwarded = next.transactions.some(
            (tx) => tx.challengeId === ch.id && tx.transactionType === 'challenge_bonus'
          );
          if (!alreadyAwarded) {
            next.profile.totalXP += 200;
            next.transactions.push({
              id: `tx_ch_bonus_${ch.id}`,
              date: today,
              challengeId: ch.id,
              amount: 200,
              transactionType: 'challenge_bonus',
              description: `Completed challenge: ${ch.name}`,
              createdAt: nowISO,
            });
            if (notifyEnabled && next.profile.milestoneNotifications) {
              next.notifications.unshift({
                id: `notif_ch_${Date.now()}`,
                title: 'Challenge complete!',
                message: `You finished "${ch.name}" and earned 200 bonus XP.`,
                type: 'milestone',
                createdAt: nowISO,
                read: false,
              });
            }
          }
          return { ...ch, status: 'completed', updatedAt: nowISO };
        }
        return ch;
      });

      // Evaluate 7-day streak bonus (once per streak milestone week)
      const { currentStreak } = getStreaks(next, today);
      if (currentStreak > 0 && currentStreak % 7 === 0) {
        const key = `tx_streak_${currentStreak}_${today}`;
        const alreadyStreak = next.transactions.some(
          (tx) => tx.transactionType === 'streak_bonus' && tx.description.includes(`${currentStreak}-day`)
        );
        if (!alreadyStreak) {
          next.profile.totalXP += 50;
          next.transactions.push({
            id: key,
            date: today,
            amount: 50,
            transactionType: 'streak_bonus',
            description: `${currentStreak}-day consistency streak bonus`,
            createdAt: nowISO,
          });
          if (notifyEnabled && next.profile.milestoneNotifications) {
            next.notifications.unshift({
              id: `notif_streak_${Date.now()}`,
              title: `${currentStreak}-day streak!`,
              message: `You completed ${currentStreak} days in a row. ${next.profile.characterName} is getting stronger!`,
              type: 'milestone',
              createdAt: nowISO,
              read: false,
            });
          }
        }
      }

      // Evaluate level & evolution
      const levelInfo = getLevelFromXP(next.profile.totalXP);
      next.profile.level = levelInfo.level;
      const newStage = getEvolutionStage(levelInfo.level);

      if (levelInfo.level > prevLevel) {
        const evolved = newStage.id !== prevStageId;
        leveledUp = {
          newLevel: levelInfo.level,
          evolvedFrom: evolved ? prevStageId : undefined,
          evolvedTo: evolved ? newStage.id : undefined,
        };
        if (evolved) {
          next.profile.totalXP += 50;
          next.transactions.push({
            id: `tx_evo_${newStage.id}`,
            date: today,
            amount: 50,
            transactionType: 'evolution_bonus',
            description: `Evolution milestone: reached ${newStage.label} stage`,
            createdAt: nowISO,
          });
          const recalc = getLevelFromXP(next.profile.totalXP);
          next.profile.level = recalc.level;
          if (notifyEnabled && next.profile.evolutionNotifications) {
            next.notifications.unshift({
              id: `notif_evo_${Date.now()}`,
              title: `${next.profile.characterName} evolved!`,
              message: `Your companion reached the ${newStage.label} stage at Level ${levelInfo.level}.`,
              type: 'evolution',
              createdAt: nowISO,
              read: false,
            });
          }
        }
        playLevelUp(soundEnabled);
      }

      // Evaluate reward eligibility from real saved records
      next.rewards = next.rewards.map((rew) => {
        if (rew.status !== 'locked') return rew;
        const { eligible } = evaluateRewardEligibility(next, rew, today);
        if (eligible) {
          const unlocked: Reward = { ...rew, status: 'unlocked', unlockedAt: nowISO };
          if (!newlyUnlockedReward) newlyUnlockedReward = unlocked;
          if (notifyEnabled && next.profile.rewardNotifications) {
            next.notifications.unshift({
              id: `notif_rew_${Date.now()}_${rew.id}`,
              title: 'Reward unlocked!',
              message: `You earned "${rew.name}". Open your treasure chest to celebrate!`,
              type: 'reward',
              createdAt: nowISO,
              read: false,
            });
          }
          return unlocked;
        }
        return rew;
      });

      if (newlyUnlockedReward) {
        playChestOpen(soundEnabled);
      }

      // Recompute achievements
      next.achievements = computeAchievements(next);
      return { updated: next, leveledUp, newlyUnlockedReward };
    },
    []
  );

  const completeOnboarding = useCallback<EvolveContextValue['completeOnboarding']>(
    (payload) => {
      const fresh = createStarterData({
        userName: payload.name,
        creatureId: payload.selectedCharacter,
        characterName: payload.characterName,
        interests: payload.interests,
        themeMode: payload.themeMode,
        notificationsEnabled: payload.notificationsEnabled,
        includeStarterChallenge: payload.includeStarterChallenge,
        onboardingComplete: true,
      });
      setData(fresh);
      showToast(`Welcome, ${fresh.profile.name}! ${fresh.profile.characterName} is ready.`);
    },
    [showToast]
  );

  const skipOnboarding = useCallback(() => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, onboardingComplete: true },
    }));
  }, []);

  const toggleActivityCompletion = useCallback(
    (activityId: string, dateISO = todayISO) => {
      setData((prev) => {
        const summary = prev.summaries.find((s) => s.date === dateISO);
        if (summary?.reviewSubmitted) {
          showToast('This day has been submitted and locked.');
          return prev;
        }

        const activity = prev.activities.find((a) => a.id === activityId);
        if (!activity) return prev;

        const recId = `${activityId}__${dateISO}`;
        const existing = prev.records.find((r) => r.id === recId);
        const nowISO = new Date().toISOString();
        const prevLevel = prev.profile.level;
        const prevStageId = getEvolutionStage(prevLevel).id;

        const next: AppData = {
          ...prev,
          profile: { ...prev.profile },
          challenges: [...prev.challenges],
          activities: [...prev.activities],
          records: [...prev.records],
          summaries: [...prev.summaries],
          transactions: [...prev.transactions],
          rewards: [...prev.rewards],
          achievements: [...prev.achievements],
          notifications: [...prev.notifications],
        };

        if (existing?.isCompleted) {
          if (existing.locked) {
            showToast('Historical record is locked.');
            return prev;
          }
          // Reverse completion & exact XP transaction
          const xpToReverse = existing.xpAwarded || 0;
          const idx = next.records.findIndex((r) => r.id === recId);
          next.records[idx] = {
            ...existing,
            isCompleted: false,
            completedAt: null,
            xpAwarded: 0,
          };

          if (xpToReverse > 0) {
            next.profile.totalXP = Math.max(0, next.profile.totalXP - xpToReverse);
            next.transactions.push({
              id: `tx_rev_${Date.now()}_${activityId}`,
              date: dateISO,
              activityId,
              challengeId: activity.challengeId,
              amount: -xpToReverse,
              transactionType: 'reversal',
              description: `Undid: ${existing.activityTitleSnapshot}`,
              createdAt: nowISO,
            });
            for (const attr of existing.attributesSnapshot) {
              if (attr === 'strength') next.profile.strength = Math.max(0, next.profile.strength - 1);
              if (attr === 'intelligence') next.profile.intelligence = Math.max(0, next.profile.intelligence - 1);
              if (attr === 'discipline') next.profile.discipline = Math.max(0, next.profile.discipline - 1);
              if (attr === 'happiness') next.profile.happiness = Math.max(10, next.profile.happiness - 3);
            }
          }

          // Reverse daily all-complete bonus if day is no longer 100%
          const dailyBonusTx = next.transactions.find(
            (t) => t.date === dateISO && t.transactionType === 'daily_bonus'
          );
          if (dailyBonusTx) {
            const afterStats = getDayStats(next, dateISO);
            if (afterStats.completed < afterStats.scheduled) {
              next.profile.totalXP = Math.max(0, next.profile.totalXP - dailyBonusTx.amount);
              next.transactions = next.transactions.filter((t) => t.id !== dailyBonusTx.id);
              next.profile.happiness = Math.max(10, next.profile.happiness - 6);
            }
          }

          const recalc = getLevelFromXP(next.profile.totalXP);
          next.profile.level = recalc.level;
          next.achievements = computeAchievements(next);

          playQuestUndo(prev.profile.soundEnabled);
          triggerHaptic(prev.profile.hapticsEnabled, 10);
          return next;
        }

        // Complete activity (XP awarded strictly once per scheduled date)
        const xpAward = activity.xpReward;
        const newRecord = {
          id: recId,
          activityId,
          challengeId: activity.challengeId,
          scheduledDate: dateISO,
          activityTitleSnapshot: activity.title,
          activityCategorySnapshot: activity.category,
          xpValueSnapshot: activity.xpReward,
          attributesSnapshot: [...activity.attributes],
          isCompleted: true,
          completedAt: nowISO,
          xpAwarded: xpAward,
          locked: false,
        };

        if (existing) {
          const idx = next.records.findIndex((r) => r.id === recId);
          next.records[idx] = newRecord;
        } else {
          next.records.push(newRecord);
        }

        next.profile.totalXP += xpAward;
        next.transactions.push({
          id: `tx_act_${Date.now()}_${activityId}`,
          date: dateISO,
          activityId,
          challengeId: activity.challengeId,
          amount: xpAward,
          transactionType: 'activity',
          description: `Completed: ${activity.title}`,
          createdAt: nowISO,
        });

        for (const attr of activity.attributes) {
          if (attr === 'strength') next.profile.strength += 1;
          if (attr === 'intelligence') next.profile.intelligence += 1;
          if (attr === 'discipline') next.profile.discipline += 1;
          if (attr === 'happiness') next.profile.happiness = Math.min(100, next.profile.happiness + 4);
        }
        next.profile.happiness = Math.min(100, next.profile.happiness + 2);

        // Check daily all-activities-completed bonus (+25 XP, strictly once per date)
        const dayStatsAfter = getDayStats(next, dateISO);
        const alreadyBonus = next.transactions.some(
          (t) => t.date === dateISO && t.transactionType === 'daily_bonus'
        );
        let awardedAllBonus = false;
        if (dayStatsAfter.scheduled > 0 && dayStatsAfter.completed === dayStatsAfter.scheduled && !alreadyBonus) {
          awardedAllBonus = true;
          next.profile.totalXP += 25;
          next.profile.happiness = Math.min(100, next.profile.happiness + 8);
          next.transactions.push({
            id: `tx_daily_bonus_${dateISO}`,
            date: dateISO,
            amount: 25,
            transactionType: 'daily_bonus',
            description: 'All daily activities completed bonus',
            createdAt: nowISO,
          });
        }

        const { updated, leveledUp, newlyUnlockedReward } = applyPostProgressChecks(
          next,
          prevLevel,
          prevStageId,
          dateISO,
          prev.profile.notificationsEnabled,
          prev.profile.soundEnabled
        );

        pushFloatingXP(xpAward + (awardedAllBonus ? 25 : 0), awardedAllBonus ? 'All done!' : undefined);
        setJustCompletedPulse(true);
        window.setTimeout(() => setJustCompletedPulse(false), 1200);

        if (awardedAllBonus) {
          playAllComplete(prev.profile.soundEnabled);
          triggerHaptic(prev.profile.hapticsEnabled, [16, 40, 24]);
          showToast(`All quests completed! +${xpAward + 25} XP earned.`);
        } else {
          playQuestComplete(prev.profile.soundEnabled);
          triggerHaptic(prev.profile.hapticsEnabled, 16);
        }

        if (leveledUp || newlyUnlockedReward) {
          setCelebration((c) => ({
            ...c,
            levelUp: leveledUp || c.levelUp,
            unlockedReward: newlyUnlockedReward || c.unlockedReward,
          }));
        }

        return updated;
      });
    },
    [applyPostProgressChecks, pushFloatingXP, showToast, todayISO]
  );

  const submitDailyReview = useCallback(
    (dateISO: string, note: string) => {
      setData((prev) => {
        const stats = getDayStats(prev, dateISO);
        const nowISO = new Date().toISOString();
        const items = getScheduledActivitiesForDate(prev, dateISO);
        const nextRecords = [...prev.records];

        for (const item of items) {
          const recId = `${item.activity.id}__${dateISO}`;
          const existingIdx = nextRecords.findIndex((r) => r.id === recId);
          if (existingIdx >= 0) {
            nextRecords[existingIdx] = { ...nextRecords[existingIdx], locked: true };
          } else {
            nextRecords.push({
              id: recId,
              activityId: item.activity.id,
              challengeId: item.challenge.id,
              scheduledDate: dateISO,
              activityTitleSnapshot: item.activity.title,
              activityCategorySnapshot: item.activity.category,
              xpValueSnapshot: item.activity.xpReward,
              attributesSnapshot: [...item.activity.attributes],
              isCompleted: false,
              completedAt: null,
              xpAwarded: 0,
              locked: true,
            });
          }
        }

        const moodReaction =
          stats.scheduled > 0 && stats.completed === stats.scheduled
            ? 'celebrating'
            : stats.completionPercentage >= 50
            ? 'happy'
            : stats.completed > 0
            ? 'neutral'
            : 'sleepy';

        const summary = {
          id: dateISO,
          date: dateISO,
          totalScheduled: stats.scheduled,
          totalCompleted: stats.completed,
          completionPercentage: stats.completionPercentage,
          xpEarned: stats.xpEarned,
          reviewSubmitted: true,
          submittedAt: nowISO,
          note: note.trim() || undefined,
          moodReaction,
        } as const;

        const nextSummaries = prev.summaries.filter((s) => s.date !== dateISO);
        nextSummaries.push(summary);

        playAllComplete(prev.profile.soundEnabled);
        triggerHaptic(prev.profile.hapticsEnabled, 20);
        showToast('Daily review saved. Another day, another step forward.');

        return {
          ...prev,
          records: nextRecords,
          summaries: nextSummaries,
        };
      });
    },
    [showToast]
  );

  const createChallenge = useCallback<EvolveContextValue['createChallenge']>(
    (challengeInput, activitiesInput, rewardsInput) => {
      const nowISO = new Date().toISOString();
      const id = `chal_${Date.now()}`;
      const newChallenge: Challenge = {
        ...challengeInput,
        id,
        status: 'active',
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      const newActivities: Activity[] = activitiesInput.map((a, idx) => ({
        ...a,
        id: `act_${Date.now()}_${idx}`,
        challengeId: id,
        isActive: true,
        createdAt: nowISO,
      }));
      const newRewards: Reward[] = rewardsInput.map((r, idx) => ({
        ...r,
        id: `rew_${Date.now()}_${idx}`,
        challengeId: id,
        status: 'locked',
        createdAt: nowISO,
      }));

      setData((prev) => ({
        ...prev,
        challenges: [newChallenge, ...prev.challenges],
        activities: [...prev.activities, ...newActivities],
        rewards: [...prev.rewards, ...newRewards],
      }));
      showToast(`Started "${newChallenge.name}"!`);
      return newChallenge;
    },
    [showToast]
  );

  const updateChallengeStatus = useCallback(
    (challengeId: string, status: ChallengeStatus) => {
      setData((prev) => ({
        ...prev,
        challenges: prev.challenges.map((c) =>
          c.id === challengeId ? { ...c, status, updatedAt: new Date().toISOString() } : c
        ),
      }));
      const label =
        status === 'paused'
          ? 'Challenge paused.'
          : status === 'active'
          ? 'Challenge resumed.'
          : status === 'archived'
          ? 'Challenge archived.'
          : 'Challenge marked complete.';
      showToast(label);
    },
    [showToast]
  );

  const updateChallengeDetails = useCallback(
    (
      challengeId: string,
      patch: Partial<Pick<Challenge, 'name' | 'description' | 'category' | 'reminderTime'>>
    ) => {
      setData((prev) => ({
        ...prev,
        challenges: prev.challenges.map((c) =>
          c.id === challengeId ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
        ),
      }));
      showToast('Challenge updated.');
    },
    [showToast]
  );

  const deleteChallenge = useCallback(
    (challengeId: string) => {
      setData((prev) => ({
        ...prev,
        challenges: prev.challenges.filter((c) => c.id !== challengeId),
        activities: prev.activities.filter((a) => a.challengeId !== challengeId),
        // Preserve historical records & transactions so XP/analytics remain consistent
        rewards: prev.rewards.filter((r) => r.challengeId !== challengeId || r.status === 'claimed'),
      }));
      showToast('Challenge removed.');
    },
    [showToast]
  );

  const addActivityToChallenge = useCallback(
    (
      challengeId: string,
      activityInput: Omit<Activity, 'id' | 'challengeId' | 'createdAt' | 'isActive'>
    ) => {
      const nowISO = new Date().toISOString();
      const act: Activity = {
        ...activityInput,
        id: `act_${Date.now()}`,
        challengeId,
        isActive: true,
        createdAt: nowISO,
      };
      setData((prev) => ({ ...prev, activities: [...prev.activities, act] }));
      showToast(`Added "${act.title}".`);
    },
    [showToast]
  );

  const updateActivity = useCallback(
    (activityId: string, patch: Partial<Omit<Activity, 'id' | 'challengeId' | 'createdAt'>>) => {
      setData((prev) => ({
        ...prev,
        activities: prev.activities.map((a) => (a.id === activityId ? { ...a, ...patch } : a)),
      }));
      showToast('Activity updated (past locked days preserved).');
    },
    [showToast]
  );

  const deleteActivity = useCallback(
    (activityId: string) => {
      // Soft-deactivate so historical records remain intact
      setData((prev) => ({
        ...prev,
        activities: prev.activities.map((a) => (a.id === activityId ? { ...a, isActive: false } : a)),
      }));
      showToast('Activity removed from future days.');
    },
    [showToast]
  );

  const createReward = useCallback(
    (rewardInput: Omit<Reward, 'id' | 'createdAt' | 'status'>) => {
      const nowISO = new Date().toISOString();
      const reward: Reward = {
        ...rewardInput,
        id: `rew_${Date.now()}`,
        status: 'locked',
        createdAt: nowISO,
      };
      setData((prev) => {
        const next = { ...prev, rewards: [reward, ...prev.rewards] };
        const { eligible } = evaluateRewardEligibility(next, reward, todayISO);
        if (eligible) {
          reward.status = 'unlocked';
          reward.unlockedAt = nowISO;
          setCelebration((c) => ({ ...c, unlockedReward: reward }));
          playChestOpen(prev.profile.soundEnabled);
        }
        return next;
      });
      showToast(`Promise saved: "${reward.name}".`);
    },
    [showToast, todayISO]
  );

  const claimReward = useCallback(
    (rewardId: string) => {
      setData((prev) => {
        playAllComplete(prev.profile.soundEnabled);
        triggerHaptic(prev.profile.hapticsEnabled, [18, 30, 18]);
        return {
          ...prev,
          rewards: prev.rewards.map((r) =>
            r.id === rewardId ? { ...r, status: 'claimed', claimedAt: new Date().toISOString() } : r
          ),
        };
      });
      showToast('Reward claimed! You earned every bit of it.');
    },
    [showToast]
  );

  const deleteReward = useCallback(
    (rewardId: string) => {
      setData((prev) => ({
        ...prev,
        rewards: prev.rewards.filter((r) => r.id !== rewardId),
      }));
      showToast('Reward removed.');
    },
    [showToast]
  );

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const toggleTheme = useCallback(() => {
    setData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        themeMode: prev.profile.themeMode === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const sendTestNotification = useCallback(() => {
    const nowISO = new Date().toISOString();
    const message = `${data.profile.characterName} is waiting for today's quests!`;
    setData((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif_test_${Date.now()}`,
          title: 'Daily Quest Reminder',
          message,
          type: 'daily',
          createdAt: nowISO,
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showToast(message);
    playQuestComplete(data.profile.soundEnabled);
  }, [data.profile.characterName, data.profile.soundEnabled, showToast]);

  const resetAllData = useCallback(() => {
    const fresh = createStarterData({
      userName: data.profile.name,
      creatureId: data.profile.selectedCharacter,
      characterName: data.profile.characterName,
      interests: data.profile.interests,
      themeMode: data.profile.themeMode,
      includeStarterChallenge: false,
      onboardingComplete: true,
    });
    setData(fresh);
    showToast('Progress reset to Level 1.');
  }, [data.profile, showToast]);

  return (
    <EvolveContext.Provider
      value={{
        data,
        todayISO,
        justCompletedPulse,
        floatingXPs,
        celebration,
        toast,
        dismissToast: () => setToast(null),
        clearLevelUp: () => setCelebration((c) => ({ ...c, levelUp: undefined })),
        openRewardCelebration: (reward) => setCelebration((c) => ({ ...c, unlockedReward: reward })),
        clearRewardCelebration: () => setCelebration((c) => ({ ...c, unlockedReward: undefined })),
        completeOnboarding,
        skipOnboarding,
        toggleActivityCompletion,
        submitDailyReview,
        createChallenge,
        updateChallengeStatus,
        updateChallengeDetails,
        deleteChallenge,
        addActivityToChallenge,
        updateActivity,
        deleteActivity,
        createReward,
        claimReward,
        deleteReward,
        updateProfile,
        toggleTheme,
        markNotificationsRead,
        sendTestNotification,
        resetAllData,
      }}
    >
      {children}
    </EvolveContext.Provider>
  );
};

export function useEvolveStore(): EvolveContextValue {
  const ctx = useContext(EvolveContext);
  if (!ctx) throw new Error('useEvolveStore must be used inside EvolveProvider');
  return ctx;
}
