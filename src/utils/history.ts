import type { DayTotal } from '../db/entries';
import {
  addDays,
  dayKey,
  daysInMonth,
  formatDayLabel,
  monthShort,
  startOfMonth,
  startOfWeek,
  weekdayShort,
} from './date';

export type HistoryView = 'daily' | 'weekly' | 'monthly';

export interface ChartBar {
  value: number; // % of goal (daily) or ml (weekly/monthly)
  label: string;
  meetsGoal: boolean;
}

export interface DayRow {
  key: string;
  label: string;
  totalMl: number;
  pct: number;
}

export interface MonthlySummary {
  avgMl: number;
  daysMet: number;
  bestMl: number;
}

export interface ViewData {
  chart: ChartBar[];
  breakdown: DayRow[];
  summary?: MonthlySummary;
  /** Suggested chart axis maximum. */
  maxValue: number;
}

export type TotalsMap = Record<string, number>;

export function toTotalsMap(rows: DayTotal[]): TotalsMap {
  const map: TotalsMap = {};
  for (const r of rows) map[r.dayKey] = r.totalMl;
  return map;
}

/** DB query range (inclusive keys) needed to build the given view. */
export function rangeForView(
  view: HistoryView,
  now: Date = new Date()
): { startKey: string; endKey: string } {
  if (view === 'daily') {
    return { startKey: dayKey(addDays(now, -6)), endKey: dayKey(now) };
  }
  if (view === 'weekly') {
    const start = addDays(startOfWeek(now), -7 * 7); // 8 weeks incl. current
    return { startKey: dayKey(start), endKey: dayKey(now) };
  }
  const start = startOfMonth(now);
  return { startKey: dayKey(start), endKey: dayKey(now) };
}

function pctOf(total: number, goal: number): number {
  return goal > 0 ? (total / goal) * 100 : 0;
}

function buildBreakdown(
  map: TotalsMap,
  goal: number,
  from: Date,
  to: Date,
  cap: number
): DayRow[] {
  const rows: DayRow[] = [];
  let d = new Date(to);
  while (d >= from && rows.length < cap) {
    const key = dayKey(d);
    const totalMl = map[key] ?? 0;
    rows.push({
      key,
      label: formatDayLabel(d),
      totalMl,
      pct: Math.round(pctOf(totalMl, goal)),
    });
    d = addDays(d, -1);
  }
  return rows;
}

function niceCeil(v: number, step: number): number {
  return Math.max(step, Math.ceil(v / step) * step);
}

export function buildDaily(
  map: TotalsMap,
  goal: number,
  now: Date = new Date()
): ViewData {
  const chart: ChartBar[] = [];
  let maxPct = 0;
  for (let i = 6; i >= 0; i--) {
    const d = addDays(now, -i);
    const total = map[dayKey(d)] ?? 0;
    const pct = Math.round(pctOf(total, goal));
    maxPct = Math.max(maxPct, pct);
    chart.push({ value: pct, label: weekdayShort(d), meetsGoal: pct >= 100 });
  }
  const breakdown = buildBreakdown(map, goal, addDays(now, -6), now, 7);
  return { chart, breakdown, maxValue: niceCeil(Math.max(100, maxPct), 20) };
}

export function buildWeekly(
  map: TotalsMap,
  goal: number,
  now: Date = new Date()
): ViewData {
  const chart: ChartBar[] = [];
  let maxTotal = 0;
  const thisWeekStart = startOfWeek(now);
  for (let i = 7; i >= 0; i--) {
    const wStart = addDays(thisWeekStart, -7 * i);
    let total = 0;
    for (let day = 0; day < 7; day++) {
      total += map[dayKey(addDays(wStart, day))] ?? 0;
    }
    maxTotal = Math.max(maxTotal, total);
    chart.push({
      value: total,
      label: `${monthShort(wStart)} ${wStart.getDate()}`,
      meetsGoal: goal > 0 && total >= goal * 7,
    });
  }
  const breakdown = buildBreakdown(
    map,
    goal,
    addDays(thisWeekStart, -7 * 7),
    now,
    31
  );
  return { chart, breakdown, maxValue: niceCeil(maxTotal, 500) };
}

export function buildMonthly(
  map: TotalsMap,
  goal: number,
  now: Date = new Date()
): ViewData {
  const start = startOfMonth(now);
  const nDays = daysInMonth(now);
  const today = now.getDate();
  const chart: ChartBar[] = [];
  let maxTotal = 0;
  let sum = 0;
  let daysMet = 0;
  let bestMl = 0;

  for (let day = 0; day < nDays; day++) {
    const d = addDays(start, day);
    const total = map[dayKey(d)] ?? 0;
    // Only count elapsed days toward the running average / summary.
    if (day < today) {
      sum += total;
      if (goal > 0 && total >= goal) daysMet += 1;
      bestMl = Math.max(bestMl, total);
    }
    maxTotal = Math.max(maxTotal, total);
    // Label a handful of days to avoid crowding.
    const showLabel = day === 0 || (day + 1) % 5 === 0;
    chart.push({
      value: total,
      label: showLabel ? String(day + 1) : '',
      meetsGoal: goal > 0 && total >= goal,
    });
  }

  const avgMl = today > 0 ? Math.round(sum / today) : 0;
  const breakdown = buildBreakdown(map, goal, start, now, 31);
  return {
    chart,
    breakdown,
    maxValue: niceCeil(maxTotal, 500),
    summary: { avgMl, daysMet, bestMl },
  };
}

export function buildView(
  view: HistoryView,
  map: TotalsMap,
  goal: number,
  now: Date = new Date()
): ViewData {
  if (view === 'daily') return buildDaily(map, goal, now);
  if (view === 'weekly') return buildWeekly(map, goal, now);
  return buildMonthly(map, goal, now);
}
