import React, { useMemo, useState } from 'react';
import {
  buildPeriodReport,
  getClaimedRewardsInMonth,
  getCompletedChallengesInMonth,
  getMonthDates,
  getStreaks,
} from '../engine/gameEngine';
import { useEvolveStore } from '../store/useEvolveStore';
import { addDaysISO, formatMonthYear, formatShortDate, getDayLabelShort } from '../utils/date';
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { data, todayISO } = useEvolveStore();
  const [mode, setMode] = useState<'weekly' | 'monthly' | 'history'>('weekly');
  const now = new Date();
  const [monthCursor, setMonthCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });

  const { currentStreak, longestStreak } = getStreaks(data, todayISO);

  const weeklyDates = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysISO(todayISO, i - 6)),
    [todayISO]
  );
  const weeklyReport = useMemo(() => buildPeriodReport(data, weeklyDates), [data, weeklyDates]);

  const monthDates = useMemo(
    () => getMonthDates(monthCursor.year, monthCursor.month),
    [monthCursor]
  );
  const prevMonthDate = useMemo(
    () => new Date(monthCursor.year, monthCursor.month - 1, 1, 12, 0, 0),
    [monthCursor]
  );
  const prevMonthDates = useMemo(
    () => getMonthDates(prevMonthDate.getFullYear(), prevMonthDate.getMonth()),
    [prevMonthDate]
  );

  const monthlyReport = useMemo(() => buildPeriodReport(data, monthDates), [data, monthDates]);
  const prevMonthlyReport = useMemo(
    () => buildPeriodReport(data, prevMonthDates),
    [data, prevMonthDates]
  );
  const monthChallengesDone = getCompletedChallengesInMonth(data, monthCursor.year, monthCursor.month);
  const monthRewardsClaimed = getClaimedRewardsInMonth(data, monthCursor.year, monthCursor.month);

  const rateDelta = monthlyReport.completionRate - prevMonthlyReport.completionRate;

  const shiftMonth = (delta: number) => {
    const next = new Date(monthCursor.year, monthCursor.month + delta, 1, 12, 0, 0);
    setMonthCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const recentTransactions = [...data.transactions]
    .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1))
    .slice(0, 40);

  return (
    <div className="space-y-6 animate-panel-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Reports
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Every statistic is calculated directly from your saved habit and XP history.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-muted w-fit">
          {([
            ['weekly', 'Weekly'],
            ['monthly', 'Monthly'],
            ['history', 'XP Log'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                mode === key ? 'bg-surface text-ink shadow-xs' : 'text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Report */}
      {mode === 'weekly' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">Completion rate</p>
              <p className="font-display text-2xl font-bold text-ink tabular-nums mt-1">
                {weeklyReport.completionRate}%
              </p>
              <p className="text-xs text-muted mt-1 tabular-nums">
                {weeklyReport.totalCompleted} / {weeklyReport.totalScheduled} scheduled
              </p>
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">XP earned (7 days)</p>
              <p className="font-display text-2xl font-bold text-honey tabular-nums mt-1">
                +{weeklyReport.xpEarned}
              </p>
              <p className="text-xs text-muted mt-1 tabular-nums">
                {weeklyReport.rewardsUnlocked} rewards unlocked
              </p>
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">Current streak</p>
              <p className="font-display text-2xl font-bold text-sage tabular-nums mt-1">
                {currentStreak} days
              </p>
              <p className="text-xs text-muted mt-1 tabular-nums">
                Best: {longestStreak} days
              </p>
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">Full days won</p>
              <p className="font-display text-2xl font-bold text-lavender tabular-nums mt-1">
                {weeklyReport.successfulDays} / 7
              </p>
              <p className="text-xs text-muted mt-1">
                Companion Lv {data.profile.level}
              </p>
            </div>
          </div>

          {/* Weekly Bar Chart */}
          <section className="rounded-3xl bg-surface border border-line p-6">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Daily completion (past 7 days)
                </h2>
                <p className="text-xs text-muted mt-0.5 tabular-nums">
                  {formatShortDate(weeklyDates[0])} – {formatShortDate(weeklyDates[6])}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44">
              {weeklyReport.dailyPoints.map((pt) => {
                const isToday = pt.date === todayISO;
                const heightPct = pt.scheduled > 0 ? Math.max(8, pt.pct) : 4;
                return (
                  <div key={pt.date} className="h-full flex flex-col items-center justify-end gap-2">
                    <span className="font-mono text-[11px] text-muted tabular-nums">
                      {pt.scheduled > 0 ? `${pt.pct}%` : '–'}
                    </span>
                    <div className="w-full max-w-[44px] flex-1 flex items-end bg-surface-muted/60 rounded-xl overflow-hidden">
                      <div
                        className={`w-full rounded-xl transition-all duration-500 ${
                          pt.pct === 100
                            ? 'bg-sage'
                            : pt.pct > 0
                            ? 'bg-honey'
                            : 'bg-line'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className={`text-xs font-medium ${isToday ? 'text-ink font-bold' : 'text-muted'}`}>
                      {getDayLabelShort(pt.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Best & Least consistent activities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-sage font-medium">Best-performing activity</p>
              <p className="font-display text-lg font-bold text-ink mt-1">
                {weeklyReport.bestActivity?.title || 'Complete quests to unlock'}
              </p>
              {weeklyReport.bestActivity && (
                <p className="text-xs text-muted mt-1 tabular-nums">
                  {weeklyReport.bestActivity.rate}% completion · {weeklyReport.bestActivity.count} times
                </p>
              )}
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted font-medium">Needs the most kindness</p>
              <p className="font-display text-lg font-bold text-ink mt-1">
                {weeklyReport.leastActivity?.title || 'Keep tracking more days'}
              </p>
              {weeklyReport.leastActivity && (
                <p className="text-xs text-muted mt-1 tabular-nums">
                  {weeklyReport.leastActivity.rate}% completion · {weeklyReport.leastActivity.count} times
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Monthly Report */}
      {mode === 'monthly' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-2xl bg-surface border border-line px-5 py-3">
            <button
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-surface-muted"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="font-display text-lg font-bold text-ink">
              {formatMonthYear(monthCursor.year, monthCursor.month)}
            </h2>
            <button
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-surface-muted"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">Overall rate</p>
              <p className="font-display text-2xl font-bold text-ink tabular-nums mt-1">
                {monthlyReport.completionRate}%
              </p>
              <p className={`text-xs mt-1 inline-flex items-center gap-0.5 tabular-nums ${rateDelta >= 0 ? 'text-sage' : 'text-coral'}`}>
                {rateDelta >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {Math.abs(rateDelta)}% vs last month
              </p>
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">Activities completed</p>
              <p className="font-display text-2xl font-bold text-sage tabular-nums mt-1">
                {monthlyReport.totalCompleted}
              </p>
              <p className="text-xs text-muted mt-1 tabular-nums">
                {monthlyReport.successfulDays} successful days
              </p>
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">XP earned</p>
              <p className="font-display text-2xl font-bold text-honey tabular-nums mt-1">
                +{monthlyReport.xpEarned}
              </p>
              <p className="text-xs text-muted mt-1 tabular-nums">
                Longest streak: {longestStreak} days
              </p>
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted">Milestones</p>
              <p className="font-display text-2xl font-bold text-lavender tabular-nums mt-1">
                {monthChallengesDone} / {monthRewardsClaimed}
              </p>
              <p className="text-xs text-muted mt-1">
                Challenges done / rewards claimed
              </p>
            </div>
          </div>

          {/* Monthly Trend Chart */}
          <section className="rounded-3xl bg-surface border border-line p-6 overflow-x-auto">
            <h3 className="font-display text-base font-bold text-ink mb-4">
              Daily activity trend
            </h3>
            <div className="min-w-[520px] flex items-end gap-1.5 h-36">
              {monthlyReport.dailyPoints.map((pt) => {
                const h = pt.scheduled > 0 ? Math.max(8, pt.pct) : 4;
                return (
                  <div
                    key={pt.date}
                    title={`${pt.date}: ${pt.completed}/${pt.scheduled} (${pt.pct}%)`}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                  >
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        pt.pct === 100
                          ? 'bg-sage'
                          : pt.pct > 0
                          ? 'bg-honey'
                          : 'bg-surface-muted'
                      }`}
                      style={{ height: `${h}%` }}
                    />
                    <span className="font-mono text-[10px] text-muted tabular-nums">
                      {Number(pt.label) % 5 === 1 || pt.date === todayISO ? Number(pt.label) : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-sage font-medium">Most consistent activity</p>
              <p className="font-display text-lg font-bold text-ink mt-1">
                {monthlyReport.bestActivity?.title || 'No activity logged yet'}
              </p>
              {monthlyReport.bestActivity && (
                <p className="text-xs text-muted mt-1 tabular-nums">
                  {monthlyReport.bestActivity.rate}% completion · {monthlyReport.bestActivity.count} times
                </p>
              )}
            </div>
            <div className="rounded-2xl bg-surface border border-line p-5">
              <p className="text-xs text-muted font-medium">Least consistent activity</p>
              <p className="font-display text-lg font-bold text-ink mt-1">
                {monthlyReport.leastActivity?.title || 'No activity logged yet'}
              </p>
              {monthlyReport.leastActivity && (
                <p className="text-xs text-muted mt-1 tabular-nums">
                  {monthlyReport.leastActivity.rate}% completion · {monthlyReport.leastActivity.count} times
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* XP Transaction History */}
      {mode === 'history' && (
        <section className="rounded-3xl bg-surface border border-line overflow-hidden">
          <div className="px-6 py-4 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                XP transaction history
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Protected ledger showing every reward, bonus, and reversal.
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-ink tabular-nums">
              {data.profile.totalXP} XP total
            </span>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-muted">
              No XP transactions yet. Complete a quest to earn your first XP!
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recentTransactions.map((tx) => (
                <li
                  key={tx.id}
                  className="px-6 py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{tx.description}</p>
                    <p className="text-xs text-muted mt-0.5 capitalize">
                      {formatShortDate(tx.date)} · {tx.transactionType.replace('_', ' ')}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                      tx.amount >= 0 ? 'text-sage' : 'text-coral'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} XP
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};
