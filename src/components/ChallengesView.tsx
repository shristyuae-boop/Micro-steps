import React, { useState } from 'react';
import {
  ACTIVITY_CATEGORIES,
  CHALLENGE_TEMPLATES,
  XP_TIERS,
  type ChallengeTemplate,
} from '../data/catalog';
import { evaluateRewardEligibility, getChallengeProgress } from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import type { ChallengeStatus } from '../types/models';
import { formatShortDate } from '../utils/date';
import { formatMoney } from '../utils/sound';
import {
  Archive,
  ArrowLeft,
  Check,
  ChevronRight,
  Gift,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';

interface ChallengesViewProps {
  selectedChallengeId: string | null;
  onSelectChallenge: (id: string | null) => void;
  onOpenCreate: (tpl?: ChallengeTemplate | null) => void;
}

export const ChallengesView: React.FC<ChallengesViewProps> = ({
  selectedChallengeId,
  onSelectChallenge,
  onOpenCreate,
}) => {
  const {
    data,
    todayISO,
    updateChallengeStatus,
    deleteChallenge,
    addActivityToChallenge,
    updateActivity,
    deleteActivity,
    toggleActivityCompletion,
    openRewardCelebration,
  } = useEvolveStore();

  const [filter, setFilter] = useState<'all' | ChallengeStatus>('all');
  const [newActTitle, setNewActTitle] = useState('');
  const [newActXP, setNewActXP] = useState(20);
  const [newActCat, setNewActCat] = useState('Fitness');
  const [editingActId, setEditingActId] = useState<string | null>(null);
  const [editingActTitle, setEditingActTitle] = useState('');
  const [editingActXP, setEditingActXP] = useState(20);

  const selectedChallenge = selectedChallengeId
    ? data.challenges.find((c) => c.id === selectedChallengeId) || null
    : null;

  // Detail View for a selected challenge
  if (selectedChallenge) {
    const p = getChallengeProgress(data, selectedChallenge, todayISO);
    const challengeActs = data.activities.filter(
      (a) => a.challengeId === selectedChallenge.id && a.isActive
    );
    const challengeRewards = data.rewards.filter(
      (r) => r.challengeId === selectedChallenge.id
    );
    const missedTotal = Math.max(0, p.totalScheduledSoFar - p.totalCompletedSoFar);

    return (
      <div className="space-y-6 animate-panel-in">
        <button
          onClick={() => onSelectChallenge(null)}
          className="min-h-[40px] px-3 -ml-2 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-surface-muted inline-flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          All challenges
        </button>

        {/* Challenge header & completion report summary */}
        <section className="rounded-3xl bg-surface border border-line p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs text-muted capitalize">
                {selectedChallenge.status} · {selectedChallenge.category} · {formatShortDate(selectedChallenge.startDate)} – {formatShortDate(selectedChallenge.endDate)}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">
                {selectedChallenge.name}
              </h1>
              {selectedChallenge.description && (
                <p className="text-sm text-muted mt-2 max-w-2xl leading-relaxed">
                  {selectedChallenge.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {selectedChallenge.status === 'active' && (
                <button
                  onClick={() => updateChallengeStatus(selectedChallenge.id, 'paused')}
                  className="min-h-[40px] px-3.5 rounded-xl border border-line bg-canvas text-xs font-medium text-ink flex items-center gap-1.5 hover:bg-surface-muted"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </button>
              )}
              {selectedChallenge.status === 'paused' && (
                <button
                  onClick={() => updateChallengeStatus(selectedChallenge.id, 'active')}
                  className="min-h-[40px] px-3.5 rounded-xl bg-sage text-white text-xs font-semibold flex items-center gap-1.5 hover:opacity-90"
                >
                  <Play className="h-3.5 w-3.5" />
                  Resume
                </button>
              )}
              {selectedChallenge.status !== 'archived' && (
                <button
                  onClick={() => updateChallengeStatus(selectedChallenge.id, 'archived')}
                  className="min-h-[40px] px-3.5 rounded-xl border border-line bg-canvas text-xs font-medium text-muted flex items-center gap-1.5 hover:text-ink"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archive
                </button>
              )}
              <button
                onClick={() => {
                  deleteChallenge(selectedChallenge.id);
                  onSelectChallenge(null);
                }}
                className="min-h-[40px] px-3 rounded-xl border border-line bg-canvas text-xs font-medium text-coral flex items-center gap-1.5 hover:bg-coral-soft"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>

          {/* Progress bar + report KPIs */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs text-muted mb-1.5 tabular-nums">
              <span>Day {String(p.currentDay).padStart(2, '0')} / {p.totalDays} ({p.remainingDays} days remaining)</span>
              <span className="font-mono font-medium text-ink">{p.completionPercentage}% completion</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-surface-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: `${Math.max(4, p.completionPercentage)}%` }}
              />
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-line grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted">Completed</p>
              <p className="font-display text-2xl font-bold text-ink tabular-nums mt-0.5">
                {p.totalCompletedSoFar}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Missed so far</p>
              <p className="font-display text-2xl font-bold text-ink tabular-nums mt-0.5">
                {missedTotal}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">XP earned</p>
              <p className="font-display text-2xl font-bold text-honey tabular-nums mt-0.5">
                +{p.xpEarnedInChallenge}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Full days won</p>
              <p className="font-display text-2xl font-bold text-sage tabular-nums mt-0.5">
                {p.completedDaysCount} / {p.totalDays}
              </p>
            </div>
          </div>
        </section>

        {/* Activities management */}
        <section className="rounded-3xl bg-surface border border-line overflow-hidden">
          <div className="px-6 py-4 border-b border-line">
            <h2 className="font-display text-lg font-bold text-ink">
              Daily activities ({challengeActs.length})
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Changes only apply going forward and never rewrite locked historical days.
            </p>
          </div>

          <ul className="divide-y divide-line">
            {challengeActs.map((act) => {
              const recToday = data.records.find(
                (r) => r.activityId === act.id && r.scheduledDate === todayISO
              );
              const doneToday = Boolean(recToday?.isCompleted);
              const isEditing = editingActId === act.id;

              return (
                <li key={act.id} className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                  {isEditing ? (
                    <div className="flex-1 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editingActTitle}
                        onChange={(e) => setEditingActTitle(e.target.value)}
                        className="flex-1 min-w-[180px] min-h-[40px] rounded-xl bg-canvas border border-line px-3 text-sm text-ink"
                      />
                      <select
                        value={editingActXP}
                        onChange={(e) => setEditingActXP(Number(e.target.value))}
                        className="min-h-[40px] rounded-xl bg-canvas border border-line px-3 text-xs font-mono text-ink"
                      >
                        {XP_TIERS.map((t) => (
                          <option key={t.xp} value={t.xp}>{t.xp} XP</option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          if (editingActTitle.trim()) {
                            updateActivity(act.id, { title: editingActTitle.trim(), xpReward: editingActXP });
                          }
                          setEditingActId(null);
                        }}
                        className="min-h-[40px] px-4 rounded-xl bg-sage text-white text-xs font-semibold"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingActId(null)}
                        className="min-h-[40px] px-3 rounded-xl text-xs text-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => toggleActivityCompletion(act.id, todayISO)}
                        className="flex-1 flex items-center gap-3 text-left min-w-0"
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                            doneToday ? 'bg-sage border-sage text-white' : 'bg-canvas border-line text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        </span>
                        <div className="min-w-0">
                          <p className={`text-sm font-medium truncate ${doneToday ? 'line-through text-muted' : 'text-ink'}`}>
                            {act.title}
                          </p>
                          <p className="text-xs text-muted">
                            {act.category} · +{act.xpReward} XP · {act.attributes.join(', ')}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-2 shrink-0 pl-9 sm:pl-0">
                        <button
                          onClick={() => {
                            setEditingActId(act.id);
                            setEditingActTitle(act.title);
                            setEditingActXP(act.xpReward);
                          }}
                          className="min-h-[34px] px-3 rounded-lg border border-line bg-canvas text-xs font-medium text-ink hover:bg-surface-muted"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteActivity(act.id)}
                          aria-label="Remove activity"
                          className="min-h-[34px] w-[34px] flex items-center justify-center rounded-lg text-muted hover:text-coral hover:bg-coral-soft"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Add new activity row */}
          {challengeActs.length < 10 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newActTitle.trim()) return;
                addActivityToChallenge(selectedChallenge.id, {
                  title: newActTitle.trim(),
                  description: '',
                  xpReward: newActXP,
                  category: newActCat,
                  attributes: ['discipline'],
                  frequencyType: 'daily',
                  reminderTime: '18:00',
                });
                setNewActTitle('');
              }}
              className="px-6 py-4 bg-canvas/50 border-t border-line flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={newActTitle}
                onChange={(e) => setNewActTitle(e.target.value)}
                placeholder="Add a new daily activity…"
                className="flex-1 min-h-[42px] rounded-xl bg-surface border border-line px-3.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-sage"
              />
              <select
                value={newActCat}
                onChange={(e) => setNewActCat(e.target.value)}
                className="min-h-[42px] rounded-xl bg-surface border border-line px-3 text-xs text-ink"
              >
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={newActXP}
                onChange={(e) => setNewActXP(Number(e.target.value))}
                className="min-h-[42px] rounded-xl bg-surface border border-line px-3 text-xs font-mono text-ink"
              >
                {XP_TIERS.map((t) => (
                  <option key={t.xp} value={t.xp}>{t.xp} XP</option>
                ))}
              </select>
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl bg-sage text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>
          )}
        </section>

        {/* Linked Rewards */}
        {challengeRewards.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display text-lg font-bold text-ink px-1">
              Promised rewards
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {challengeRewards.map((rew) => {
                const eligibility = evaluateRewardEligibility(data, rew, todayISO);
                return (
                  <div
                    key={rew.id}
                    className="rounded-2xl bg-surface border border-line p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-ink">
                          {rew.name}
                        </h3>
                        <span className="text-xs font-medium text-muted capitalize">
                          {rew.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-0.5">
                        {rew.category}
                        {rew.estimatedCost ? ` · ${formatMoney(rew.estimatedCost, rew.currency)}` : ''}
                        {' · '}{eligibility.progressLabel}
                      </p>
                      {rew.promiseText && (
                        <p className="text-xs text-ink mt-2.5 italic leading-relaxed">
                          “{rew.promiseText}”
                        </p>
                      )}
                    </div>

                    {rew.status === 'unlocked' ? (
                      <button
                        onClick={() => openRewardCelebration(rew)}
                        className="w-full min-h-[40px] rounded-xl bg-honey text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Gift className="h-3.5 w-3.5" />
                        Open treasure chest
                      </button>
                    ) : (
                      <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full ${rew.status === 'claimed' ? 'bg-sage' : 'bg-honey'}`}
                          style={{ width: `${rew.status === 'claimed' ? 100 : Math.max(4, eligibility.progressPercent)}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    );
  }

  // Main Challenges List View
  const filtered = data.challenges.filter((c) => (filter === 'all' ? true : c.status === filter));

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Challenges
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Run multiple simultaneous challenges and adjust them without losing past records.
          </p>
        </div>
        <button
          onClick={() => onOpenCreate(null)}
          className="min-h-[46px] px-5 rounded-xl bg-sage text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 shrink-0"
        >
          <Plus className="h-4 w-4" />
          New challenge
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-muted w-fit overflow-x-auto max-w-full">
        {(['all', 'active', 'paused', 'completed', 'archived'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap ${
              filter === tab
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Challenge Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-surface border border-line p-10 text-center">
          <p className="text-sm font-medium text-ink">No challenges in this view yet</p>
          <p className="text-xs text-muted mt-1">
            Create a custom challenge or customize one of the templates below.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((ch) => {
            const p = getChallengeProgress(data, ch, todayISO);
            return (
              <button
                key={ch.id}
                onClick={() => onSelectChallenge(ch.id)}
                className="text-left rounded-3xl bg-surface border border-line p-6 hover:border-sage/50 transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted capitalize">
                        {ch.status} · {ch.category} · {ch.duration} days
                      </p>
                      <h2 className="font-display text-lg font-bold text-ink mt-1">
                        {ch.name}
                      </h2>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted shrink-0 mt-1" />
                  </div>
                  {ch.description && (
                    <p className="text-xs text-muted mt-2 line-clamp-2 leading-relaxed">
                      {ch.description}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-muted">
                      Day {String(p.currentDay).padStart(2, '0')} / {p.totalDays} · {p.todayCompleted}/{p.todayScheduled} today
                    </span>
                    <span className="font-mono font-medium text-ink">{p.completionPercentage}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sage transition-all duration-300"
                      style={{ width: `${Math.max(4, p.completionPercentage)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Ready-Made Templates */}
      <section className="pt-4 space-y-3">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            Ready-made templates
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Customize activities, XP values, and rewards before starting.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CHALLENGE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => onOpenCreate(tpl)}
              className="text-left rounded-2xl bg-surface border border-line p-5 hover:border-sage/50 transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <p className="text-xs text-muted tabular-nums">
                  {tpl.duration} days · {tpl.activities.length} activities
                </p>
                <h3 className="font-display text-base font-bold text-ink mt-1">
                  {tpl.name}
                </h3>
                <p className="text-xs text-muted mt-1.5 leading-relaxed">
                  {tpl.description}
                </p>
              </div>
              <span className="text-xs font-semibold text-sage">
                Customize & start →
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
