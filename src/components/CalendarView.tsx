import React, { useState } from 'react';
import { getDayStats, getScheduledActivitiesForDate } from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import {
  formatFullDate,
  formatMonthYear,
  getDaysInMonth,
  getStartWeekdayOfMonth,
  toLocalISO,
} from '../utils/date';
import { DailyReviewModal } from './DailyReviewModal';
import { Check, ChevronLeft, ChevronRight, Lock, Minus, X } from 'lucide-react';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarView: React.FC = () => {
  const { data, todayISO, toggleActivityCompletion } = useEvolveStore();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [reviewOpen, setReviewOpen] = useState(false);

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const startWeekday = getStartWeekdayOfMonth(viewYear, viewMonth);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1, 12, 0, 0);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectedStats = getDayStats(data, selectedDate);
  const selectedItems = getScheduledActivitiesForDate(data, selectedDate);
  const selectedSummary = data.summaries.find((s) => s.date === selectedDate);
  const isLocked = selectedStats.reviewSubmitted;

  return (
    <div className="space-y-6 animate-panel-in">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          Calendar
        </h1>
        <p className="text-sm text-muted mt-0.5">
          Explore daily consistency, review past records, and revisit completed challenges.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Grid */}
        <section className="lg:col-span-7 rounded-3xl bg-surface border border-line p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-lg font-bold text-ink">
              {formatMonthYear(viewYear, viewMonth)}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:bg-surface-muted"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setViewYear(now.getFullYear());
                  setViewMonth(now.getMonth());
                  setSelectedDate(todayISO);
                }}
                className="min-h-[40px] px-3 rounded-xl border border-line bg-canvas text-xs font-medium text-ink hover:bg-surface-muted"
              >
                Today
              </button>
              <button
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:bg-surface-muted"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {WEEKDAYS.map((w) => (
              <div key={w} className="text-center text-xs font-medium text-muted py-1">
                {w}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: startWeekday }).map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = toLocalISO(new Date(viewYear, viewMonth, dayNum, 12, 0, 0));
              const st = getDayStats(data, iso);
              const isSelected = selectedDate === iso;
              const isToday = iso === todayISO;

              let cellStyle = 'bg-surface-muted/40 text-muted border-transparent';
              let icon: React.ReactNode = null;
              if (st.status === 'complete') {
                cellStyle = 'bg-sage-soft text-sage border-sage/30';
                icon = <Check className="h-3 w-3 stroke-[2.5]" />;
              } else if (st.status === 'partial') {
                cellStyle = 'bg-honey-soft text-honey border-honey/30';
                icon = <Minus className="h-3 w-3 stroke-[2.5]" />;
              } else if (st.status === 'missed') {
                cellStyle = 'bg-coral-soft text-coral border-coral/30';
                icon = <X className="h-3 w-3 stroke-[2.5]" />;
              }

              return (
                <button
                  key={iso}
                  onClick={() => setSelectedDate(iso)}
                  className={`aspect-square rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition-all min-h-[44px] ${cellStyle} ${
                    isSelected ? 'ring-2 ring-ink dark:ring-white ring-offset-2 ring-offset-surface' : ''
                  } ${isToday && !isSelected ? 'border-sage' : ''}`}
                >
                  <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums">
                    {dayNum}
                  </span>
                  <span className="h-3 flex items-center justify-center">{icon}</span>
                </button>
              );
            })}
          </div>

          {/* Non-hue-only Legend */}
          <div className="mt-5 pt-4 border-t border-line flex flex-wrap items-center gap-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-sage-soft text-sage flex items-center justify-center">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              Complete
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-honey-soft text-honey flex items-center justify-center">
                <Minus className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              Partial
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-coral-soft text-coral flex items-center justify-center">
                <X className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              Missed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-surface-muted/70 border border-line" />
              Future / unscheduled
            </span>
          </div>
        </section>

        {/* Selected Date Detail */}
        <section className="lg:col-span-5 rounded-3xl bg-surface border border-line overflow-hidden">
          <div className="px-6 py-5 border-b border-line">
            <p className="text-xs text-muted">{formatFullDate(selectedDate)}</p>
            <div className="flex items-end justify-between gap-4 mt-1">
              <h2 className="font-display text-xl font-bold text-ink tabular-nums">
                {selectedStats.completionPercentage}% complete
              </h2>
              <span className="font-mono text-xs font-medium text-honey tabular-nums">
                +{selectedStats.xpEarned} XP
              </span>
            </div>
            <p className="text-xs text-muted mt-1 tabular-nums">
              {selectedStats.completed} of {selectedStats.scheduled} scheduled activities completed
              {selectedStats.reviewSubmitted ? ' · Locked' : ''}
            </p>
            {selectedSummary?.note && (
              <p className="mt-3 rounded-xl bg-surface-muted px-3.5 py-2 text-xs text-ink italic">
                “{selectedSummary.note}”
              </p>
            )}
          </div>

          {selectedItems.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm text-muted">No activities scheduled on this date.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {selectedItems.map(({ activity, challenge, record }) => {
                const done = Boolean(record?.isCompleted);
                const canToggle = !isLocked && selectedDate <= todayISO && !record?.locked;
                return (
                  <li key={activity.id}>
                    <button
                      type="button"
                      disabled={!canToggle}
                      onClick={() => toggleActivityCompletion(activity.id, selectedDate)}
                      className={`w-full min-h-[58px] px-6 py-3 flex items-center gap-3 text-left transition-colors ${
                        canToggle ? 'hover:bg-surface-muted/60' : 'opacity-85 cursor-default'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                          done ? 'bg-sage border-sage text-white' : 'bg-canvas border-line text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm font-medium truncate ${done ? 'line-through text-muted' : 'text-ink'}`}>
                          {record?.activityTitleSnapshot || activity.title}
                        </p>
                        <p className="text-xs text-muted truncate">
                          {challenge.name} · {record?.activityCategorySnapshot || activity.category}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-muted tabular-nums shrink-0 flex items-center gap-1">
                        {done ? `+${record?.xpAwarded || activity.xpReward}` : `${activity.xpReward}`} XP
                        {(isLocked || record?.locked) && <Lock className="h-3 w-3" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {selectedItems.length > 0 && !isLocked && selectedDate <= todayISO && (
            <div className="px-6 py-4 border-t border-line">
              <button
                onClick={() => setReviewOpen(true)}
                className="w-full min-h-[44px] rounded-xl bg-sage text-white text-sm font-semibold hover:opacity-90"
              >
                Review & lock this day
              </button>
            </div>
          )}
        </section>
      </div>

      {reviewOpen && (
        <DailyReviewModal dateISO={selectedDate} onClose={() => setReviewOpen(false)} />
      )}
    </div>
  );
};
