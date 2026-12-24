import React, { useState } from 'react';
import {
  getChallengeProgress,
  getCharacterExpression,
  getCharacterMessage,
  getDayStats,
  getLevelFromXP,
  getScheduledActivitiesForDate,
  getStreaks,
} from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import type { NavTab } from '../types/models';
import { playTap } from '../utils/sound';
import { CreatureStage } from './CreatureStage';
import { DailyReviewModal } from './DailyReviewModal';
import { ParticleBurst } from './ParticleBurst';
import { Check, ChevronRight, Gift, Lock, Plus, ShieldCheck } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (tab: NavTab) => void;
  onOpenChallenge: (challengeId: string) => void;
  onOpenCreateChallenge: () => void;
}

const PET_LINES = [
  'Hehe, that feels nice!',
  'Ready whenever you are.',
  'You’re doing better than you think.',
  'Let’s keep one promise today.',
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onOpenChallenge,
  onOpenCreateChallenge,
}) => {
  const {
    data,
    todayISO,
    justCompletedPulse,
    floatingXPs,
    toggleActivityCompletion,
    openRewardCelebration,
  } = useEvolveStore();

  const [reviewOpen, setReviewOpen] = useState(false);
  const [burstMap, setBurstMap] = useState<Record<string, number>>({});
  const [petNote, setPetNote] = useState<string | null>(null);

  const levelInfo = getLevelFromXP(data.profile.totalXP);
  const dayStats = getDayStats(data, todayISO);
  const { currentStreak } = getStreaks(data, todayISO);
  const expression = getCharacterExpression(data, todayISO, justCompletedPulse);
  const message = petNote || getCharacterMessage(data, todayISO);
  const scheduledToday = getScheduledActivitiesForDate(data, todayISO);
  const activeChallenges = data.challenges.filter((c) => c.status === 'active');
  const unclaimedRewards = data.rewards.filter((r) => r.status === 'unlocked');

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (dayStats.completionPercentage / 100) * circumference;

  const handlePet = () => {
    const nextLine = PET_LINES[Math.floor(Math.random() * PET_LINES.length)];
    setPetNote(nextLine);
    window.setTimeout(() => {
      setPetNote((current) => (current === nextLine ? null : current));
    }, 2600);
  };

  const handleToggleQuest = (activityId: string, currentlyDone: boolean) => {
    if (!currentlyDone) {
      setBurstMap((prev) => ({ ...prev, [activityId]: (prev[activityId] || 0) + 1 }));
    }
    toggleActivityCompletion(activityId, todayISO);
  };

  return (
    <div className="space-y-6">
      {/* Unclaimed Reward Banner */}
      {unclaimedRewards.length > 0 && (
        <button
          onClick={() => {
            playTap(data.profile.soundEnabled);
            openRewardCelebration(unclaimedRewards[0]);
          }}
          className="w-full text-left rounded-[1.5rem] bg-honey-soft soft-card px-5 py-4 flex items-center justify-between gap-4 hover:scale-[1.005] active:scale-[0.99] transition-transform animate-panel-in"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 shrink-0 rounded-2xl bg-honey text-white flex items-center justify-center animate-gentle-pulse">
              <Gift className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink truncate">
                Reward unlocked: {unclaimedRewards[0].name}
              </p>
              <p className="text-xs text-muted">Tap to open your chest</p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-honey shrink-0" />
        </button>
      )}

      {/* Calm, spacious 2-column sanctuary layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Companion Sanctuary */}
        <section className="lg:col-span-5 rounded-[2rem] bg-surface soft-card p-6 sm:p-7 flex flex-col items-center text-center animate-panel-in">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            {data.profile.characterName}
          </h1>
          <p className="text-xs text-muted mt-0.5 tabular-nums">
            Level {levelInfo.level} · {currentStreak}-day streak
          </p>

          <div className="my-6 flex justify-center">
            <CreatureStage
              creatureId={data.profile.selectedCharacter}
              level={levelInfo.level}
              expression={expression}
              equippedHat={data.profile.equippedHat}
              equippedAccessory={data.profile.equippedAccessory}
              equippedBackground={data.profile.equippedBackground}
              size="lg"
              floatingXPs={floatingXPs}
              interactive
              soundEnabled={data.profile.soundEnabled}
              hapticsEnabled={data.profile.hapticsEnabled}
              onPet={handlePet}
            />
          </div>

          <p className="text-sm text-ink/90 max-w-xs leading-relaxed min-h-[40px] flex items-center justify-center">
            “{message}”
          </p>

          {/* Clean XP Bar */}
          <div className="mt-5 w-full">
            <div className="flex items-center justify-between text-xs text-muted mb-1.5 tabular-nums">
              <span>{data.profile.totalXP} XP</span>
              <span>{levelInfo.xpIntoLevel} / {levelInfo.xpNeededForNext} to Lv {levelInfo.level + 1}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-sage transition-all duration-500 ease-out"
                style={{ width: `${Math.max(4, levelInfo.progressPercent)}%` }}
              />
            </div>
          </div>

          {/* Simple 4-stat row (no clutter bars) */}
          <div className="mt-6 pt-5 border-t border-line/70 w-full grid grid-cols-4 gap-2">
            {[
              { label: 'Joy', value: `${data.profile.happiness}%`, color: 'text-honey' },
              { label: 'STR', value: String(data.profile.strength), color: 'text-sage' },
              { label: 'INT', value: String(data.profile.intelligence), color: 'text-ocean' },
              { label: 'DSC', value: String(data.profile.discipline), color: 'text-lavender' },
            ].map((s) => (
              <div key={s.label}>
                <p className={`font-display text-lg font-bold tabular-nums ${s.color}`}>
                  {s.value}
                </p>
                <p className="text-[11px] text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT: Effortless Daily Quests & Active Challenges */}
        <div className="lg:col-span-7 space-y-6">
          {/* Today Summary Header */}
          <section className="rounded-[2rem] bg-surface soft-card px-6 py-5 flex items-center justify-between gap-4 animate-panel-in stagger-1">
            <div className="flex items-center gap-4">
              <div className="relative h-[74px] w-[74px] shrink-0 flex items-center justify-center">
                <svg className="h-[74px] w-[74px] -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    className="text-surface-muted"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                    className="text-sage transition-all duration-500 ease-out"
                  />
                </svg>
                <span className="absolute font-display text-base font-bold text-ink tabular-nums">
                  {dayStats.completionPercentage}%
                </span>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  Today
                </h2>
                <p className="text-xs text-muted mt-0.5 tabular-nums">
                  {dayStats.completed} of {dayStats.scheduled} done · +{dayStats.xpEarned} XP
                </p>
              </div>
            </div>

            {dayStats.reviewSubmitted ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sage whitespace-nowrap">
                <ShieldCheck className="h-4 w-4" />
                Saved
              </span>
            ) : (
              <button
                onClick={() => {
                  playTap(data.profile.soundEnabled);
                  setReviewOpen(true);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-surface-muted text-xs font-semibold text-ink hover:opacity-85 active:scale-[0.96] transition-all whitespace-nowrap"
              >
                Finish day
              </button>
            )}
          </section>

          {/* Calm Quest Checklist */}
          <section className="rounded-[2rem] bg-surface soft-card overflow-hidden animate-panel-in stagger-2">
            {scheduledToday.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-ink">No quests today</p>
                <button
                  onClick={onOpenCreateChallenge}
                  className="mt-4 min-h-[44px] px-5 rounded-xl bg-sage text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-90 active:scale-[0.96] transition-all"
                >
                  <Plus className="h-4 w-4" />
                  New challenge
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-line/60">
                {scheduledToday.map(({ activity, record }) => {
                  const done = Boolean(record?.isCompleted);
                  const locked = dayStats.reviewSubmitted || Boolean(record?.locked);
                  const burstKey = burstMap[activity.id] || 0;

                  return (
                    <li key={activity.id}>
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => handleToggleQuest(activity.id, done)}
                        className={`w-full min-h-[62px] px-6 py-3.5 text-left flex items-center gap-4 transition-all ${
                          locked
                            ? 'opacity-80 cursor-default'
                            : 'hover:bg-surface-muted/45 active:scale-[0.99]'
                        }`}
                      >
                        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center">
                          <ParticleBurst triggerKey={burstKey} count={8} spread={30} />
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                              done
                                ? 'bg-sage border-sage text-white animate-check-pop'
                                : 'bg-transparent border-line text-transparent'
                            }`}
                          >
                            <Check className="h-4 w-4 stroke-[2.8]" />
                          </span>
                        </span>

                        <span
                          className={`flex-1 min-w-0 text-[15px] font-medium truncate transition-colors ${
                            done ? 'line-through text-muted' : 'text-ink'
                          }`}
                        >
                          {activity.title}
                        </span>

                        <span
                          className={`font-mono text-xs font-medium tabular-nums shrink-0 flex items-center gap-1.5 ${
                            done ? 'text-sage' : 'text-muted'
                          }`}
                        >
                          +{activity.xpReward} XP
                          {locked && <Lock className="h-3 w-3" />}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Compact Active Challenges Strip */}
          {activeChallenges.length > 0 && (
            <section className="space-y-3 animate-panel-in stagger-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="font-display text-base font-bold text-ink">
                  Challenges
                </h2>
                <button
                  onClick={() => {
                    playTap(data.profile.soundEnabled);
                    onNavigate('rewards');
                  }}
                  className="text-xs font-medium text-muted hover:text-ink transition-colors"
                >
                  View rewards →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeChallenges.map((ch) => {
                  const p = getChallengeProgress(data, ch, todayISO);
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        playTap(data.profile.soundEnabled);
                        onOpenChallenge(ch.id);
                      }}
                      className="text-left rounded-[1.5rem] bg-surface soft-card p-5 hover:scale-[1.01] active:scale-[0.98] transition-transform"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-ink truncate">
                          {ch.name}
                        </span>
                        <span className="font-mono text-xs text-muted tabular-nums shrink-0">
                          {p.currentDay}/{p.totalDays}
                        </span>
                      </div>
                      <div className="mt-3 h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-sage transition-all duration-500"
                          style={{ width: `${Math.max(4, p.completionPercentage)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {reviewOpen && (
        <DailyReviewModal dateISO={todayISO} onClose={() => setReviewOpen(false)} />
      )}
    </div>
  );
};
