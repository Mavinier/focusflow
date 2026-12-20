export type Intensity = 'none' | 'low' | 'medium' | 'high' | 'very-high'

export type ActivityType = 'focus' | 'entertainment'

export type ActivityIconName =
  | 'code'
  | 'database'
  | 'book'
  | 'work'
  | 'notes'
  | 'fitness'
  | 'design'
  | 'language'
  | 'music'
  | 'personal'
  | 'study'

export type Activity = {
  name: string
  duration: number
  color: string
  icon: ActivityIconName
  activityType: ActivityType
  offsetRatio: number
}

export type DayRecord = {
  date: string
  totalMinutes: number
  note: string
  activities: Activity[]
}

export type DayData = Record<string, DayRecord>
