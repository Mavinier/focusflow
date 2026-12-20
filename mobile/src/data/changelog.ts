export type ChangelogSection = {
  title: string
  items: string[]
}

export type ChangelogEntry = {
  version: string
  sections: ChangelogSection[]
}

export const CHANGELOG_ENTRIES: Record<string, ChangelogEntry> = {
  '0.1.3': {
    version: '0.1.3',
    sections: [
      {
        title: 'New',
        items: [
          'Track entertainment areas such as video games, movies, and sports separately from focus work.',
          'Configure a custom focus offset ratio for each entertainment area.',
          'See entertainment time and the additional focus requirement in Goals and Insights.',
        ],
      },
      {
        title: 'Fixes',
        items: [
          'Entertainment sessions no longer inflate focus totals, streaks, or productive-hour insights.',
        ],
      },
    ],
  },
  '0.1.2': {
    version: '0.1.2',
    sections: [
      {
        title: 'New',
        items: [
          'Review the latest features and fixes in the What’s new update summary.',
          'Browse the full release history from Settings.',
        ],
      },
    ],
  },
  '0.1.1': {
    version: '0.1.1',
    sections: [
      {
        title: 'New',
        items: [
          'Choose start and end times with a native time picker when logging activity.',
        ],
      },
      {
        title: 'Fixes',
        items: [
          'Productive hours now use your local timezone in insights.',
        ],
      },
    ],
  },
}

export function getChangelogEntry(version: string) {
  return CHANGELOG_ENTRIES[version]
}
