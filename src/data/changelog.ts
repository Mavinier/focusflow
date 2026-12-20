export type ChangelogSection = {
  title: string
  items: string[]
}

export type ChangelogEntry = {
  version: string
  date: string
  summary: string
  sections: ChangelogSection[]
}

export const LATEST_CHANGELOG_VERSION = '0.1.3'

export const CHANGELOG_ENTRIES: Record<string, ChangelogEntry> = {
  '0.1.3': {
    version: '0.1.3',
    date: 'December 20, 2026',
    summary: 'Track your full week with a clearer balance between focus and recovery.',
    sections: [
      {
        title: 'New',
        items: [
          'Classify activity areas as Focus or Entertainment.',
          'Configure how much focus time each entertainment hour adds to your weekly requirement.',
          'Compare focused and not-focused time across week, month, and year insights.',
        ],
      },
      {
        title: 'Fixes',
        items: [
          'Productive-hour insights keep the activity’s local wall-clock time.',
          'Historical sessions preserve the activity type and offset that existed when they were logged.',
        ],
      },
    ],
  },
  '0.1.2': {
    version: '0.1.2',
    date: 'December 2026',
    summary: 'A clearer release history for FocusFlow updates.',
    sections: [
      {
        title: 'New',
        items: [
          'Added the What’s new experience for reviewing product updates.',
        ],
      },
    ],
  },
  '0.1.1': {
    version: '0.1.1',
    date: 'December 2026',
    summary: 'More reliable activity time entry and insights.',
    sections: [
      {
        title: 'New',
        items: [
          'Use a native time picker when logging activity on mobile.',
        ],
      },
      {
        title: 'Fixes',
        items: [
          'Productive hours now respect the activity’s local timezone.',
        ],
      },
    ],
  },
}

export function getLatestChangelogEntry() {
  return CHANGELOG_ENTRIES[LATEST_CHANGELOG_VERSION]
}
