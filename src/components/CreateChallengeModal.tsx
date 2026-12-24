import React, { useState } from 'react';
import {
  ACTIVITY_CATEGORIES,
  CHALLENGE_TEMPLATES,
  CURRENCIES,
  DURATION_PRESETS,
  INTEREST_OPTIONS,
  REWARD_CATEGORIES,
  XP_TIERS,
  type ChallengeTemplate,
} from '../data/catalog';
import { useEvolveStore } from '../store/useEvolveStore';
import type {
  AttributeKey,
  FrequencyType,
  RewardCategory,
  RewardUnlockCondition,
} from '../types/models';
import { addDaysISO, formatShortDate } from '../utils/date';
import { Gift, Plus, Trash2, X } from 'lucide-react';

interface DraftActivity {
  title: string;
  description: string;
  xpReward: number;
  category: string;
  attributes: AttributeKey[];
  frequencyType: FrequencyType;
  weekdays: number[];
  timesPerWeek: number;
  reminderTime: string;
}

interface DraftReward {
  name: string;
  description: string;
  category: RewardCategory;
  estimatedCost: string;
  currency: string;
  unlockCondition: RewardUnlockCondition;
  milestoneDay: number;
  xpTarget: number;
  promiseText: string;
  imageUrl: string;
}

interface CreateChallengeModalProps {
  initialTemplate?: ChallengeTemplate | null;
  onClose: () => void;
}

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const ALL_ATTRS: { key: AttributeKey; label: string }[] = [
  { key: 'strength', label: 'Strength' },
  { key: 'intelligence', label: 'Intelligence' },
  { key: 'happiness', label: 'Happiness' },
  { key: 'discipline', label: 'Discipline' },
];

export const CreateChallengeModal: React.FC<CreateChallengeModalProps> = ({
  initialTemplate = null,
  onClose,
}) => {
  const { createChallenge, todayISO } = useEvolveStore();

  const [step, setStep] = useState<'details' | 'activities' | 'rewards'>('details');
  const [name, setName] = useState(initialTemplate?.name || '');
  const [description, setDescription] = useState(initialTemplate?.description || '');
  const [duration, setDuration] = useState(initialTemplate?.duration || 21);
  const [customDuration, setCustomDuration] = useState('');
  const [startDate, setStartDate] = useState(todayISO);
  const [category, setCategory] = useState(initialTemplate?.category || 'Personal development');
  const [reminderTime, setReminderTime] = useState('08:30');
  const [error, setError] = useState<string | null>(null);

  const [activities, setActivities] = useState<DraftActivity[]>(() =>
    initialTemplate
      ? initialTemplate.activities.map((a) => ({
          title: a.title,
          description: a.description,
          xpReward: a.xpReward,
          category: a.category,
          attributes: a.attributes,
          frequencyType: 'daily',
          weekdays: [1, 2, 3, 4, 5],
          timesPerWeek: 3,
          reminderTime: a.reminderTime,
        }))
      : [
          {
            title: '',
            description: '',
            xpReward: 20,
            category: 'Fitness',
            attributes: ['discipline'],
            frequencyType: 'daily',
            weekdays: [1, 2, 3, 4, 5],
            timesPerWeek: 3,
            reminderTime: '08:30',
          },
        ]
  );

  const [rewards, setRewards] = useState<DraftReward[]>(() =>
    initialTemplate
      ? [
          {
            name: initialTemplate.suggestedReward.name,
            description: '',
            category: initialTemplate.suggestedReward.category,
            estimatedCost: String(initialTemplate.suggestedReward.estimatedCost),
            currency: 'USD',
            unlockCondition: 'full_challenge',
            milestoneDay: Math.min(7, initialTemplate.duration),
            xpTarget: 500,
            promiseText: initialTemplate.suggestedReward.promiseText,
            imageUrl: '',
          },
        ]
      : []
  );

  const effectiveDuration = Math.max(1, Math.min(365, Number(customDuration) || duration));
  const endDate = addDaysISO(startDate, effectiveDuration - 1);

  const applyTemplate = (tpl: ChallengeTemplate) => {
    setName(tpl.name);
    setDescription(tpl.description);
    setDuration(tpl.duration);
    setCustomDuration('');
    setCategory(tpl.category);
    setActivities(
      tpl.activities.map((a) => ({
        title: a.title,
        description: a.description,
        xpReward: a.xpReward,
        category: a.category,
        attributes: a.attributes,
        frequencyType: 'daily',
        weekdays: [1, 2, 3, 4, 5],
        timesPerWeek: 3,
        reminderTime: a.reminderTime,
      }))
    );
    setRewards([
      {
        name: tpl.suggestedReward.name,
        description: '',
        category: tpl.suggestedReward.category,
        estimatedCost: String(tpl.suggestedReward.estimatedCost),
        currency: 'USD',
        unlockCondition: 'full_challenge',
        milestoneDay: Math.min(7, tpl.duration),
        xpTarget: 500,
        promiseText: tpl.suggestedReward.promiseText,
        imageUrl: '',
      },
    ]);
    setError(null);
  };

  const addActivityRow = () => {
    if (activities.length >= 10) return;
    setActivities((prev) => [
      ...prev,
      {
        title: '',
        description: '',
        xpReward: 20,
        category: 'Productivity',
        attributes: ['discipline'],
        frequencyType: 'daily',
        weekdays: [1, 2, 3, 4, 5],
        timesPerWeek: 3,
        reminderTime: '18:00',
      },
    ]);
  };

  const updateActivityField = <K extends keyof DraftActivity>(
    index: number,
    key: K,
    value: DraftActivity[K]
  ) => {
    setActivities((prev) => prev.map((a, i) => (i === index ? { ...a, [key]: value } : a)));
  };

  const toggleActivityAttr = (index: number, attr: AttributeKey) => {
    setActivities((prev) =>
      prev.map((a, i) => {
        if (i !== index) return a;
        const exists = a.attributes.includes(attr);
        const nextAttrs = exists
          ? a.attributes.filter((x) => x !== attr)
          : [...a.attributes, attr];
        return { ...a, attributes: nextAttrs.length > 0 ? nextAttrs : [attr] };
      })
    );
  };

  const toggleWeekday = (index: number, dayNum: number) => {
    setActivities((prev) =>
      prev.map((a, i) => {
        if (i !== index) return a;
        const exists = a.weekdays.includes(dayNum);
        const nextDays = exists
          ? a.weekdays.filter((d) => d !== dayNum)
          : [...a.weekdays, dayNum].sort();
        return { ...a, weekdays: nextDays.length > 0 ? nextDays : [dayNum] };
      })
    );
  };

  const addRewardRow = () => {
    setRewards((prev) => [
      ...prev,
      {
        name: '',
        description: '',
        category: 'Food & Treats',
        estimatedCost: '',
        currency: 'USD',
        unlockCondition: prev.length === 0 ? 'full_challenge' : 'milestone_day',
        milestoneDay: Math.min(7, effectiveDuration),
        xpTarget: 500,
        promiseText: '',
        imageUrl: '',
      },
    ]);
  };

  const updateRewardField = <K extends keyof DraftReward>(
    index: number,
    key: K,
    value: DraftReward[K]
  ) => {
    setRewards((prev) => prev.map((r, i) => (i === index ? { ...r, [key]: value } : r)));
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      setError('Please enter a challenge name.');
      setStep('details');
      return;
    }
    const validActivities = activities.filter((a) => a.title.trim().length > 0);
    if (validActivities.length === 0) {
      setError('Add at least one daily activity.');
      setStep('activities');
      return;
    }

    const validRewards = rewards
      .filter((r) => r.name.trim().length > 0)
      .map((r) => ({
        name: r.name.trim(),
        description: r.description.trim(),
        category: r.category,
        estimatedCost: r.estimatedCost ? Number(r.estimatedCost) : undefined,
        currency: r.currency,
        unlockCondition: r.unlockCondition,
        milestoneDay: r.unlockCondition === 'milestone_day' ? r.milestoneDay : undefined,
        xpTarget: r.unlockCondition === 'xp_target' ? r.xpTarget : undefined,
        promiseText: r.promiseText.trim(),
        imageUrl: r.imageUrl.trim() || undefined,
      }));

    createChallenge(
      {
        name: name.trim(),
        description: description.trim(),
        duration: effectiveDuration,
        startDate,
        endDate,
        category,
        iconKey: initialTemplate?.iconKey || 'sprout',
        reminderTime,
      },
      validActivities.map((a) => ({
        title: a.title.trim(),
        description: a.description.trim(),
        xpReward: Math.max(5, Math.min(200, Number(a.xpReward) || 10)),
        category: a.category,
        attributes: a.attributes,
        frequencyType: a.frequencyType,
        weekdays: a.frequencyType === 'weekdays' ? a.weekdays : undefined,
        timesPerWeek: a.frequencyType === 'weekly_target' ? a.timesPerWeek : undefined,
        reminderTime: a.reminderTime,
      })),
      validRewards
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4">
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-surface border border-line shadow-2xl animate-modal-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-line flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              Create challenge
            </h2>
            <p className="text-xs text-muted mt-0.5 tabular-nums">
              {effectiveDuration} days · {formatShortDate(startDate)} – {formatShortDate(endDate)}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-ink transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step tabs */}
        <div className="px-6 pt-3 flex items-center gap-1 border-b border-line shrink-0">
          {([
            ['details', '1. Details'],
            ['activities', `2. Activities (${activities.length})`],
            ['rewards', `3. Set your reward (${rewards.length})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setError(null);
                setStep(key);
              }}
              className={`px-3 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                step === key
                  ? 'border-sage text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="rounded-xl bg-coral-soft text-coral px-4 py-2.5 text-sm font-medium">
              {error}
            </div>
          )}

          {step === 'details' && (
            <>
              <div>
                <p className="text-xs font-medium text-muted mb-2">Quick-fill from template</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {CHALLENGE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="min-h-[38px] px-3.5 rounded-xl border border-line bg-canvas text-xs font-medium text-ink hover:border-sage transition-colors whitespace-nowrap shrink-0"
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block">
                <span className="text-sm font-medium text-ink">Challenge name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 21-Day Self Improvement"
                  className="mt-1.5 w-full min-h-[46px] rounded-xl bg-canvas border border-line px-4 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-sage"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-ink">Description</span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Why does this challenge matter to you?"
                  className="mt-1.5 w-full rounded-xl bg-canvas border border-line px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-sage resize-none"
                />
              </label>

              <div>
                <p className="text-sm font-medium text-ink mb-2">Duration</p>
                <div className="flex flex-wrap gap-2">
                  {DURATION_PRESETS.map((d) => {
                    const active = !customDuration && duration === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setDuration(d);
                          setCustomDuration('');
                        }}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-medium tabular-nums transition-colors ${
                          active
                            ? 'bg-sage text-white border-sage'
                            : 'bg-canvas text-ink border-line hover:bg-surface-muted'
                        }`}
                      >
                        {d} days
                      </button>
                    );
                  })}
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={customDuration}
                    onChange={(e) => setCustomDuration(e.target.value)}
                    placeholder="Custom"
                    className="w-24 min-h-[40px] rounded-xl bg-canvas border border-line px-3 text-xs text-ink tabular-nums placeholder:text-muted/70 focus:outline-none focus:border-sage"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-sm font-medium text-ink">Start date</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink tabular-nums focus:outline-none focus:border-sage"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-ink">Category</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink focus:outline-none focus:border-sage"
                  >
                    {INTEREST_OPTIONS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-ink">Daily reminder</span>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink tabular-nums focus:outline-none focus:border-sage"
                  />
                </label>
              </div>
            </>
          )}

          {step === 'activities' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">
                  Add between 1 and 10 daily activities for this challenge.
                </p>
                {activities.length < 10 && (
                  <button
                    type="button"
                    onClick={addActivityRow}
                    className="min-h-[38px] px-3 rounded-xl bg-sage-soft text-sage text-xs font-semibold flex items-center gap-1 hover:opacity-90 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add activity
                  </button>
                )}
              </div>

              {activities.map((act, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-canvas border border-line p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <input
                      type="text"
                      value={act.title}
                      onChange={(e) => updateActivityField(idx, 'title', e.target.value)}
                      placeholder="e.g. Read 10 pages"
                      className="flex-1 min-h-[42px] rounded-xl bg-surface border border-line px-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-sage"
                    />
                    {activities.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setActivities((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove activity"
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:text-coral hover:bg-coral-soft transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-xs text-muted">Category</span>
                      <select
                        value={act.category}
                        onChange={(e) => updateActivityField(idx, 'category', e.target.value)}
                        className="mt-1 w-full min-h-[38px] rounded-lg bg-surface border border-line px-2.5 text-xs text-ink"
                      >
                        {ACTIVITY_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span className="text-xs text-muted">XP reward</span>
                      <div className="mt-1 flex items-center gap-1">
                        {XP_TIERS.map((t) => (
                          <button
                            key={t.xp}
                            type="button"
                            onClick={() => updateActivityField(idx, 'xpReward', t.xp)}
                            className={`flex-1 min-h-[38px] rounded-lg text-xs font-mono tabular-nums border transition-colors ${
                              act.xpReward === t.xp
                                ? 'bg-honey text-white border-honey'
                                : 'bg-surface text-muted border-line hover:text-ink'
                            }`}
                          >
                            {t.xp}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-muted">Reminder</span>
                      <input
                        type="time"
                        value={act.reminderTime}
                        onChange={(e) => updateActivityField(idx, 'reminderTime', e.target.value)}
                        className="mt-1 w-full min-h-[38px] rounded-lg bg-surface border border-line px-2.5 text-xs text-ink tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-muted mr-1">Boosts:</span>
                      {ALL_ATTRS.map((attr) => {
                        const active = act.attributes.includes(attr.key);
                        return (
                          <button
                            key={attr.key}
                            type="button"
                            onClick={() => toggleActivityAttr(idx, attr.key)}
                            className={`min-h-[30px] px-2.5 rounded-lg text-xs font-medium border transition-colors ${
                              active
                                ? 'bg-sage-soft text-sage border-sage/30'
                                : 'bg-surface text-muted border-line'
                            }`}
                          >
                            {attr.label}
                          </button>
                        );
                      })}
                    </div>

                    <select
                      value={act.frequencyType}
                      onChange={(e) =>
                        updateActivityField(idx, 'frequencyType', e.target.value as FrequencyType)
                      }
                      className="min-h-[32px] rounded-lg bg-surface border border-line px-2.5 text-xs text-ink"
                    >
                      <option value="daily">Every day</option>
                      <option value="weekdays">Selected weekdays</option>
                      <option value="weekly_target">Times per week</option>
                    </select>
                  </div>

                  {act.frequencyType === 'weekdays' && (
                    <div className="flex items-center gap-1.5 pt-1">
                      {WEEKDAY_LABELS.map((lbl, dayNum) => {
                        const active = act.weekdays.includes(dayNum);
                        return (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => toggleWeekday(idx, dayNum)}
                            className={`h-8 w-8 rounded-lg text-xs font-medium border transition-colors ${
                              active
                                ? 'bg-ocean text-white border-ocean'
                                : 'bg-surface text-muted border-line'
                            }`}
                          >
                            {lbl}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {act.frequencyType === 'weekly_target' && (
                    <div className="flex items-center gap-2 text-xs text-muted pt-1">
                      <span>Goal:</span>
                      <input
                        type="number"
                        min={1}
                        max={7}
                        value={act.timesPerWeek}
                        onChange={(e) =>
                          updateActivityField(idx, 'timesPerWeek', Math.max(1, Math.min(7, Number(e.target.value) || 3)))
                        }
                        className="w-16 h-8 rounded-lg bg-surface border border-line px-2 text-xs text-ink tabular-nums"
                      />
                      <span>times per week</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {step === 'rewards' && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-bold text-ink flex items-center gap-2">
                    <Gift className="h-4 w-4 text-honey" />
                    Set your reward
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    Work for what you want. Keep your promises. Rewards are optional and can include milestones.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addRewardRow}
                  className="min-h-[38px] px-3 rounded-xl bg-honey-soft text-honey text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add reward
                </button>
              </div>

              {rewards.length === 0 ? (
                <div className="rounded-2xl bg-canvas border border-dashed border-line p-8 text-center">
                  <p className="text-sm font-medium text-ink">No reward promised yet</p>
                  <p className="text-xs text-muted mt-1">
                    Add a milestone treat (like Day 7 ice cream) or a final challenge reward.
                  </p>
                  <button
                    type="button"
                    onClick={addRewardRow}
                    className="mt-4 min-h-[40px] px-4 rounded-xl bg-honey text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Promise a reward
                  </button>
                </div>
              ) : (
                rewards.map((rew, idx) => (
                  <div key={idx} className="rounded-2xl bg-canvas border border-line p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={rew.name}
                        onChange={(e) => updateRewardField(idx, 'name', e.target.value)}
                        placeholder="e.g. New running sneakers"
                        className="flex-1 min-h-[42px] rounded-xl bg-surface border border-line px-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-honey"
                      />
                      <button
                        type="button"
                        onClick={() => setRewards((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove reward"
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-muted hover:text-coral hover:bg-coral-soft transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <select
                        value={rew.category}
                        onChange={(e) => updateRewardField(idx, 'category', e.target.value as RewardCategory)}
                        className="min-h-[40px] rounded-xl bg-surface border border-line px-3 text-xs text-ink"
                      >
                        {REWARD_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>

                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          min={0}
                          value={rew.estimatedCost}
                          onChange={(e) => updateRewardField(idx, 'estimatedCost', e.target.value)}
                          placeholder="Est. cost"
                          className="w-full min-h-[40px] rounded-xl bg-surface border border-line px-3 text-xs text-ink tabular-nums"
                        />
                        <select
                          value={rew.currency}
                          onChange={(e) => updateRewardField(idx, 'currency', e.target.value)}
                          className="w-20 min-h-[40px] rounded-xl bg-surface border border-line px-2 text-xs text-ink"
                        >
                          {CURRENCIES.map((cur) => (
                            <option key={cur} value={cur}>{cur}</option>
                          ))}
                        </select>
                      </div>

                      <select
                        value={rew.unlockCondition}
                        onChange={(e) =>
                          updateRewardField(idx, 'unlockCondition', e.target.value as RewardUnlockCondition)
                        }
                        className="min-h-[40px] rounded-xl bg-surface border border-line px-3 text-xs text-ink"
                      >
                        <option value="full_challenge">Complete full challenge</option>
                        <option value="completion_80">At least 80% completion</option>
                        <option value="milestone_day">Milestone day reached</option>
                        <option value="xp_target">Reach XP target</option>
                      </select>
                    </div>

                    {rew.unlockCondition === 'milestone_day' && (
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <span>Unlock after completing</span>
                        <input
                          type="number"
                          min={1}
                          max={effectiveDuration}
                          value={rew.milestoneDay}
                          onChange={(e) => updateRewardField(idx, 'milestoneDay', Number(e.target.value) || 7)}
                          className="w-16 h-8 rounded-lg bg-surface border border-line px-2 text-xs text-ink tabular-nums"
                        />
                        <span>full days</span>
                      </div>
                    )}

                    {rew.unlockCondition === 'xp_target' && (
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <span>Unlock after earning</span>
                        <input
                          type="number"
                          min={50}
                          step={50}
                          value={rew.xpTarget}
                          onChange={(e) => updateRewardField(idx, 'xpTarget', Number(e.target.value) || 500)}
                          className="w-24 h-8 rounded-lg bg-surface border border-line px-2 text-xs text-ink tabular-nums"
                        />
                        <span>XP in this challenge</span>
                      </div>
                    )}

                    <label className="block">
                      <span className="text-xs font-medium text-ink">
                        What promise are you making to yourself?
                      </span>
                      <textarea
                        rows={2}
                        value={rew.promiseText}
                        onChange={(e) => updateRewardField(idx, 'promiseText', e.target.value)}
                        placeholder="I promise myself that I will buy these shoes when I complete my 21-day challenge."
                        className="mt-1 w-full rounded-xl bg-surface border border-line px-3 py-2 text-xs text-ink placeholder:text-muted/70 focus:outline-none focus:border-honey resize-none"
                      />
                    </label>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-line flex items-center justify-between gap-3 shrink-0">
          {step === 'details' ? (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl text-sm font-medium text-muted hover:text-ink"
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(step === 'rewards' ? 'activities' : 'details')}
              className="min-h-[44px] px-4 rounded-xl border border-line bg-canvas text-sm font-medium text-ink hover:bg-surface-muted"
            >
              Back
            </button>
          )}

          {step !== 'rewards' ? (
            <button
              type="button"
              onClick={() => setStep(step === 'details' ? 'activities' : 'rewards')}
              className="min-h-[44px] px-6 rounded-xl bg-sage text-white text-sm font-semibold hover:opacity-90"
            >
              Next step
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="min-h-[44px] px-6 rounded-xl bg-sage text-white text-sm font-semibold hover:opacity-90"
            >
              Start challenge
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
