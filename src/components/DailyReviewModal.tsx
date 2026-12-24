import React, { useState } from 'react';
import { getDayStats, getScheduledActivitiesForDate } from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import { formatFullDate } from '../utils/date';
import { CreatureStage } from './CreatureStage';
import { Check, Lock, X } from 'lucide-react';

interface DailyReviewModalProps {
  dateISO: string;
  onClose: () => void;
}

export const DailyReviewModal: React.FC<DailyReviewModalProps> = ({ dateISO, onClose }) => {
  const { data, submitDailyReview } = useEvolveStore();
  const [note, setNote] = useState('');
  const stats = getDayStats(data, dateISO);
  const items = getScheduledActivitiesForDate(data, dateISO);
  const completedItems = items.filter((i) => i.record?.isCompleted);
  const missedItems = items.filter((i) => !i.record?.isCompleted);

  const reaction =
    stats.scheduled > 0 && stats.completed === stats.scheduled
      ? 'celebrating'
      : stats.completionPercentage >= 50
      ? 'happy'
      : stats.completed > 0
      ? 'neutral'
      : 'sleepy';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm sm:p-4">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-surface border border-line p-6 shadow-2xl animate-modal-in">
        <div className="w-10 h-1 rounded-full bg-line mx-auto mb-4 sm:hidden" />
        <button
          onClick={onClose}
          aria-label="Close daily review"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-muted hover:bg-surface-muted hover:text-ink transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs text-muted">{formatFullDate(dateISO)}</p>
        <h2 className="font-display text-2xl font-bold text-ink mt-1">
          End-of-day review
        </h2>
        <p className="text-sm text-muted mt-1">
          Another day, another step forward.
        </p>

        <div className="mt-5 flex items-center gap-4 rounded-2xl bg-surface-muted p-4">
          <CreatureStage
            creatureId={data.profile.selectedCharacter}
            level={data.profile.level}
            expression={reaction}
            equippedHat={data.profile.equippedHat}
            equippedAccessory={data.profile.equippedAccessory}
            size="sm"
          />
          <div className="flex-1 grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="font-display text-xl font-bold text-ink tabular-nums">
                {stats.completionPercentage}%
              </p>
              <p className="text-xs text-muted">Complete</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-sage tabular-nums">
                {stats.completed}/{stats.scheduled}
              </p>
              <p className="text-xs text-muted">Quests</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-honey tabular-nums">
                +{stats.xpEarned}
              </p>
              <p className="text-xs text-muted">XP earned</p>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {completedItems.length > 0 && (
            <div>
              <p className="text-xs font-medium text-sage mb-2">
                Completed ({completedItems.length})
              </p>
              <ul className="space-y-1.5">
                {completedItems.map((i) => (
                  <li key={i.activity.id} className="flex items-center gap-2 text-sm text-ink">
                    <Check className="h-4 w-4 text-sage shrink-0" />
                    <span className="truncate">{i.activity.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {missedItems.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted mb-2">
                Missed ({missedItems.length}) — no guilt, tomorrow is a fresh start
              </p>
              <ul className="space-y-1.5">
                {missedItems.map((i) => (
                  <li key={i.activity.id} className="text-sm text-muted pl-6 truncate">
                    {i.activity.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <label className="block">
            <span className="text-sm font-medium text-ink">Reflection note (optional)</span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="What went well today?"
              className="mt-1.5 w-full rounded-xl bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-sage resize-none"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={() => {
              submitDailyReview(dateISO, note);
              onClose();
            }}
            className="w-full min-h-[48px] rounded-xl bg-sage text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all"
          >
            <Lock className="h-4 w-4" />
            Submit & lock today’s summary
          </button>
          <button
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl text-sm font-medium text-muted hover:bg-surface-muted hover:text-ink transition-colors"
          >
            Keep working on today
          </button>
        </div>
      </div>
    </div>
  );
};
