import { Sparkles, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  getLatestChangelogEntry,
  LATEST_CHANGELOG_VERSION,
} from '../data/changelog'

const DISMISSED_RELEASE_KEY = 'focusflow-dismissed-release'

function ReleaseBanner() {
  const [isDismissed, setIsDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(DISMISSED_RELEASE_KEY) === LATEST_CHANGELOG_VERSION
    } catch {
      return false
    }
  })

  if (isDismissed) return null

  const latestEntry = getLatestChangelogEntry()

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISSED_RELEASE_KEY, LATEST_CHANGELOG_VERSION)
    } catch {
      // The banner can still be dismissed for the current render.
    }
    setIsDismissed(true)
  }

  return (
    <aside aria-label="New FocusFlow release" className="release-banner" role="status">
      <div className="release-banner-icon">
        <Sparkles size={16} />
      </div>
      <div className="release-banner-copy">
        <strong>What’s new · v{latestEntry.version}</strong>
        <span>{latestEntry.summary}</span>
      </div>
      <Link className="release-banner-link" to="/settings/whats-new">
        View changes
      </Link>
      <button aria-label="Dismiss release announcement" className="release-banner-close" type="button" onClick={dismiss}>
        <X size={15} />
      </button>
    </aside>
  )
}

export default ReleaseBanner
