import type { FocusSessionRow, WeeklyGoalRow } from '../types/analytics'
import {
  addDays,
  formatShortDate,
  getWeekEnd,
  getWeekStart,
  toDateKey,
} from './tracker'

export const DEFAULT_WEEKLY_TARGET_MINUTES = 10 * 60
export const DEFAULT_WEEKLY_ENTERTAINMENT_ALLOWANCE_MINUTES = 7 * 60

export type WeekPlanActual = {
  weekStart: string
  label: string
  targetMinutes: number
  actualMinutes: number
  entertainmentMinutes: number
  offsetMinutes: number
  requiredFocusMinutes: number
  met: boolean
}

function calculateEntertainmentOffsetMinutes(
  sessions: FocusSessionRow[],
  allowanceMinutes: number,
) {
  let remainingAllowance = Math.max(0, allowanceMinutes)
  let offsetMinutes = 0

  const entertainmentSessions = sessions
    .filter((session) => session.activityType === 'entertainment')
    .slice()
    .sort((first, second) => (
      `${first.activityDate}T${first.startedAt ?? ''}`.localeCompare(
        `${second.activityDate}T${second.startedAt ?? ''}`,
      )
    ))

  for (const session of entertainmentSessions) {
    const includedMinutes = Math.min(remainingAllowance, session.durationMinutes)
    remainingAllowance = Math.max(0, remainingAllowance - session.durationMinutes)
    offsetMinutes += (session.durationMinutes - includedMinutes) * (session.offsetRatio ?? 1)
  }

  return Math.round(offsetMinutes)
}

export type WeeklyGoalProgress = {
  weekStart: string
  targetMinutes: number
  trackedMinutes: number
  entertainmentMinutes: number
  entertainmentAllowanceMinutes: number
  offsetMinutes: number
  requiredFocusMinutes: number
  remainingMinutes: number
  progressPercent: number
}

export function plannedVsActual(
  sessions: FocusSessionRow[],
  goals: WeeklyGoalRow[],
  from: string,
  to: string,
  defaultTargetMinutes = DEFAULT_WEEKLY_TARGET_MINUTES,
  weeklyEntertainmentAllowanceMinutes = DEFAULT_WEEKLY_ENTERTAINMENT_ALLOWANCE_MINUTES,
): WeekPlanActual[] {
  const goalMap = new Map(goals.map((goal) => [goal.weekStart, goal.targetMinutes]))
  const firstWeek = getWeekStart(from)
  const points: WeekPlanActual[] = []
  let cursor = firstWeek

  while (cursor <= to) {
    const weekEnd = getWeekEnd(cursor)
    const weekSessions = sessions
      .filter(
        (session) =>
          session.activityDate >= cursor &&
          session.activityDate <= weekEnd &&
          session.activityDate <= to,
      )
    const actualMinutes = weekSessions
      .filter((session) => session.activityType !== 'entertainment')
      .reduce((total, session) => total + session.durationMinutes, 0)
    const entertainmentMinutes = weekSessions
      .filter((session) => session.activityType === 'entertainment')
      .reduce((total, session) => total + session.durationMinutes, 0)
    const offsetMinutes = calculateEntertainmentOffsetMinutes(
      weekSessions,
      weeklyEntertainmentAllowanceMinutes,
    )
    const targetMinutes = goalMap.get(cursor) ?? defaultTargetMinutes
    const requiredFocusMinutes = targetMinutes + offsetMinutes

    points.push({
      weekStart: cursor,
      label: formatShortDate(cursor).replace(/, \d{4}$/, ''),
      targetMinutes,
      actualMinutes,
      entertainmentMinutes,
      offsetMinutes,
      requiredFocusMinutes,
      met: actualMinutes >= requiredFocusMinutes,
    })

    cursor = toDateKey(addDays(new Date(`${cursor}T12:00:00`), 7))
  }

  return points
}

export function goalCompletionRate(weeks: WeekPlanActual[]) {
  if (!weeks.length) return 0
  const met = weeks.filter((week) => week.met).length
  return Math.round((met / weeks.length) * 1000) / 10
}

export function calculateWeeklyGoalProgress(
  date: string,
  sessions: FocusSessionRow[],
  targetMinutes: number,
  weeklyEntertainmentAllowanceMinutes = DEFAULT_WEEKLY_ENTERTAINMENT_ALLOWANCE_MINUTES,
): WeeklyGoalProgress {
  const weekStart = getWeekStart(date)
  const weekEnd = getWeekEnd(weekStart)
  const weekSessions = sessions
    .filter(
      (session) =>
        session.activityDate >= weekStart && session.activityDate <= weekEnd,
    )
  const trackedMinutes = weekSessions
    .filter((session) => session.activityType !== 'entertainment')
    .reduce((total, session) => total + session.durationMinutes, 0)
  const entertainmentMinutes = weekSessions
    .filter((session) => session.activityType === 'entertainment')
    .reduce((total, session) => total + session.durationMinutes, 0)
  const offsetMinutes = calculateEntertainmentOffsetMinutes(
    weekSessions,
    weeklyEntertainmentAllowanceMinutes,
  )
  const requiredFocusMinutes = targetMinutes + offsetMinutes
  const remainingMinutes = Math.max(requiredFocusMinutes - trackedMinutes, 0)

  return {
    weekStart,
    targetMinutes,
    trackedMinutes,
    entertainmentMinutes,
    entertainmentAllowanceMinutes: weeklyEntertainmentAllowanceMinutes,
    offsetMinutes,
    requiredFocusMinutes,
    remainingMinutes,
    progressPercent: requiredFocusMinutes
      ? Math.round((trackedMinutes / requiredFocusMinutes) * 1000) / 10
      : 0,
  }
}
