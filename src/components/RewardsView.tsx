import React, { useState } from 'react';
import { CHEST_IMAGE_PATH, CURRENCIES, REWARD_CATEGORIES } from '../data/catalog';
import { evaluateRewardEligibility } from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import type { RewardCategory, RewardStatus, RewardUnlockCondition } from '../types/models';
import { formatShortDate } from '../utils/date';
import { formatMoney } from '../utils/sound';
import { CheckCircle2, Gift, Lock, Plus, Trash2, X } from 'lucide-react';

export const RewardsView: React.FC = () => {
  const { data, todayISO, createReward, deleteReward, openRewardCelebration } = useEvolveStore();
  const [tab, setTab] = useState<RewardStatus>('unlocked');
  const [showAdd, setShowAdd] = useState(false);

  // Add reward draft
  const [challengeId, setChallengeId] = useState(data.challenges[0]?.id || '');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<RewardCategory>('Food & Treats');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [unlockCondition, setUnlockCondition] = useState<RewardUnlockCondition>('milestone_day');
  const [milestoneDay, setMilestoneDay] = useState(7);
  const [xpTarget, setXpTarget] = useState(500);
  const [promiseText, setPromiseText] = useState('');

  const unlockedRewards = data.rewards.filter((r) => r.status === 'unlocked');
  const lockedRewards = data.rewards.filter((r) => r.status === 'locked');
  const claimedRewards = data.rewards.filter((r) => r.status === 'claimed');

  const activeList =
    tab === 'unlocked' ? unlockedRewards : tab === 'locked' ? lockedRewards : claimedRewards;

  const totalEstimatedValue = data.rewards.reduce(
    (sum, r) => sum + (r.estimatedCost || 0),
    0
  );
  const primaryCurrency = data.rewards[0]?.currency || 'USD';

  const categoryCounts = REWARD_CATEGORIES.map((cat) => ({
    cat,
    count: data.rewards.filter((r) => r.category === cat).length,
  })).filter((item) => item.count > 0);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !challengeId) return;
    createReward({
      challengeId,
      name: name.trim(),
      description: description.trim(),
      category,
      estimatedCost: estimatedCost ? Number(estimatedCost) : undefined,
      currency,
      unlockCondition,
      milestoneDay: unlockCondition === 'milestone_day' ? milestoneDay : undefined,
      xpTarget: unlockCondition === 'xp_target' ? xpTarget : undefined,
      promiseText: promiseText.trim(),
    });
    setName('');
    setDescription('');
    setEstimatedCost('');
    setPromiseText('');
    setShowAdd(false);
    setTab('locked');
  };

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Rewards
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Work for what you want. Keep your promises. Earn your real-world rewards.
          </p>
        </div>
        <button
          onClick={() => {
            if (!challengeId && data.challenges[0]) setChallengeId(data.challenges[0].id);
            setShowAdd(true);
          }}
          disabled={data.challenges.length === 0}
          className="min-h-[46px] px-5 rounded-xl bg-honey text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 shrink-0"
        >
          <Plus className="h-4 w-4" />
          Set a reward
        </button>
      </div>

      {/* Reward Statistics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-surface border border-line p-5">
          <p className="text-xs text-muted">Total unlocked</p>
          <p className="font-display text-2xl font-bold text-honey tabular-nums mt-1">
            {unlockedRewards.length + claimedRewards.length}
          </p>
        </div>
        <div className="rounded-2xl bg-surface border border-line p-5">
          <p className="text-xs text-muted">Total claimed</p>
          <p className="font-display text-2xl font-bold text-sage tabular-nums mt-1">
            {claimedRewards.length}
          </p>
        </div>
        <div className="rounded-2xl bg-surface border border-line p-5">
          <p className="text-xs text-muted">Estimated value</p>
          <p className="font-display text-2xl font-bold text-ink tabular-nums mt-1">
            {formatMoney(totalEstimatedValue, primaryCurrency) || '$0'}
          </p>
        </div>
        <div className="rounded-2xl bg-surface border border-line p-5">
          <p className="text-xs text-muted">Top category</p>
          <p className="font-display text-lg font-bold text-ink mt-1 truncate">
            {categoryCounts[0]?.cat || 'None yet'}
          </p>
        </div>
      </section>

      {/* Tabs: Unlocked / Locked / Claimed */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-muted w-fit">
        {([
          ['unlocked', `Unlocked (${unlockedRewards.length})`],
          ['locked', `Locked (${lockedRewards.length})`],
          ['claimed', `Claimed (${claimedRewards.length})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              tab === key ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Reward List */}
      {activeList.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-line p-10 text-center flex flex-col items-center">
          <div className="w-24 h-24 rounded-3xl bg-[#F6F2E9] dark:bg-[#EAE4D6] border border-line flex items-center justify-center mb-4">
            <img
              src={CHEST_IMAGE_PATH}
              alt="Treasure chest"
              referrerPolicy="no-referrer"
              className="w-20 h-20 object-contain pixelated mix-blend-multiply opacity-85"
            />
          </div>
          <p className="text-sm font-semibold text-ink">
            {tab === 'unlocked'
              ? 'No unclaimed rewards ready right now'
              : tab === 'locked'
              ? 'No locked rewards yet'
              : 'No claimed rewards yet'}
          </p>
          <p className="text-xs text-muted mt-1 max-w-xs">
            {tab === 'unlocked'
              ? 'Keep completing your daily quests to unlock your promised rewards.'
              : 'Set a meaningful reward tied to any active challenge to stay motivated.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeList.map((rew) => {
            const ch = data.challenges.find((c) => c.id === rew.challengeId);
            const eligibility = evaluateRewardEligibility(data, rew, todayISO);
            return (
              <div
                key={rew.id}
                className="rounded-3xl bg-surface border border-line p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 shrink-0 rounded-2xl bg-[#F6F2E9] dark:bg-[#EAE4D6] border border-line flex items-center justify-center overflow-hidden">
                    {rew.imageUrl ? (
                      <img
                        src={rew.imageUrl}
                        alt={rew.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : rew.status === 'claimed' ? (
                      <CheckCircle2 className="h-7 w-7 text-sage" />
                    ) : rew.status === 'unlocked' ? (
                      <img
                        src={CHEST_IMAGE_PATH}
                        alt="Unlocked treasure chest"
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 object-contain pixelated mix-blend-multiply"
                      />
                    ) : (
                      <Lock className="h-6 w-6 text-[#5C626B]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-ink leading-snug">
                        {rew.name}
                      </h3>
                      <button
                        onClick={() => deleteReward(rew.id)}
                        aria-label="Delete reward"
                        className="text-muted hover:text-coral p-1 -mr-1 -mt-1 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-muted mt-0.5">
                      {rew.category}
                      {rew.estimatedCost ? ` · ${formatMoney(rew.estimatedCost, rew.currency)}` : ''}
                      {ch ? ` · ${ch.name}` : ''}
                    </p>
                    {rew.promiseText && (
                      <p className="text-xs text-ink mt-2.5 italic leading-relaxed">
                        “{rew.promiseText}”
                      </p>
                    )}
                  </div>
                </div>

                {rew.status === 'locked' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-muted tabular-nums">
                      <span>{eligibility.progressLabel}</span>
                      <span className="font-mono font-medium text-ink">
                        {eligibility.progressPercent}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-honey transition-all duration-300"
                        style={{ width: `${Math.max(4, eligibility.progressPercent)}%` }}
                      />
                    </div>
                  </div>
                )}

                {rew.status === 'unlocked' && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted">
                      Unlocked {rew.unlockedAt ? formatShortDate(rew.unlockedAt.slice(0, 10)) : 'today'}
                    </span>
                    <button
                      onClick={() => openRewardCelebration(rew)}
                      className="min-h-[42px] px-4 rounded-xl bg-honey text-white text-xs font-semibold flex items-center gap-1.5 hover:opacity-90"
                    >
                      <Gift className="h-4 w-4" />
                      Open chest & claim
                    </button>
                  </div>
                )}

                {rew.status === 'claimed' && (
                  <p className="text-xs text-sage font-medium">
                    Claimed {rew.claimedAt ? formatShortDate(rew.claimedAt.slice(0, 10)) : ''}
                    {rew.unlockedAt ? ` · Unlocked ${formatShortDate(rew.unlockedAt.slice(0, 10))}` : ''}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Set Your Reward Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4">
          <form
            onSubmit={handleAddSubmit}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-surface border border-line p-6 space-y-4 shadow-2xl animate-modal-in"
          >
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <h2 className="font-display text-xl font-bold text-ink">Set your reward</h2>
              <p className="text-xs text-muted mt-0.5">
                Tie a real-life treat or purchase to a real challenge milestone.
              </p>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-ink">Challenge</span>
              <select
                value={challengeId}
                onChange={(e) => setChallengeId(e.target.value)}
                required
                className="mt-1 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink"
              >
                {data.challenges.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-ink">Reward name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Weekend trip or new sneakers"
                className="mt-1 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3.5 text-sm text-ink"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-sm font-medium text-ink">Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RewardCategory)}
                  className="mt-1 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink"
                >
                  {REWARD_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-3 gap-2">
                <label className="col-span-2 block">
                  <span className="text-sm font-medium text-ink">Est. cost</span>
                  <input
                    type="number"
                    min={0}
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    placeholder="Optional"
                    className="mt-1 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-ink">Curr.</span>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="mt-1 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-2 text-xs text-ink"
                  >
                    {CURRENCIES.map((cur) => (
                      <option key={cur} value={cur}>{cur}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-ink">Unlock condition</span>
              <select
                value={unlockCondition}
                onChange={(e) => setUnlockCondition(e.target.value as RewardUnlockCondition)}
                className="mt-1 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink"
              >
                <option value="milestone_day">Complete a specified number of full days</option>
                <option value="full_challenge">Complete the entire challenge</option>
                <option value="completion_80">Achieve at least 80% completion</option>
                <option value="xp_target">Reach an XP target in this challenge</option>
              </select>
            </label>

            {unlockCondition === 'milestone_day' && (
              <label className="block">
                <span className="text-xs text-muted">Full days needed</span>
                <input
                  type="number"
                  min={1}
                  value={milestoneDay}
                  onChange={(e) => setMilestoneDay(Number(e.target.value) || 7)}
                  className="mt-1 w-28 min-h-[40px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink tabular-nums"
                />
              </label>
            )}

            {unlockCondition === 'xp_target' && (
              <label className="block">
                <span className="text-xs text-muted">XP target in challenge</span>
                <input
                  type="number"
                  min={50}
                  step={50}
                  value={xpTarget}
                  onChange={(e) => setXpTarget(Number(e.target.value) || 500)}
                  className="mt-1 w-32 min-h-[40px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink tabular-nums"
                />
              </label>
            )}

            <label className="block">
              <span className="text-sm font-medium text-ink">
                What promise are you making to yourself?
              </span>
              <textarea
                rows={2}
                value={promiseText}
                onChange={(e) => setPromiseText(e.target.value)}
                placeholder="I promise myself this reward once I earn it."
                className="mt-1 w-full rounded-xl bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink resize-none"
              />
            </label>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-xl bg-honey text-white text-sm font-semibold hover:opacity-90"
              >
                Save promise
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
