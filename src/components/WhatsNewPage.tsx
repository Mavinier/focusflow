import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

import { CHANGELOG_ENTRIES } from '../data/changelog'

function WhatsNewPage() {
  const entries = Object.values(CHANGELOG_ENTRIES).sort((first, second) =>
    second.version.localeCompare(first.version, undefined, { numeric: true }),
  )

  return (
    <div className="page-content changelog-page">
      <section className="intro">
        <div>
          <p className="eyebrow">Release history</p>
          <h1>What’s new in FocusFlow.</h1>
          <p className="intro-copy">
            See the latest features, improvements, and fixes across your workspace.
          </p>
        </div>
        <Link className="outline-button changelog-back-link" to="/settings">
          <ArrowLeft size={15} />
          Back to settings
        </Link>
      </section>

      <div className="changelog-list">
        {entries.map((entry, index) => (
          <article className={`card changelog-entry${index === 0 ? ' current' : ''}`} key={entry.version}>
            <div className="changelog-entry-header">
              <div className="changelog-version-icon">
                {index === 0 ? <Sparkles size={17} /> : <Check size={17} />}
              </div>
              <div>
                <p className="eyebrow">{index === 0 ? 'Latest release' : 'Release'}</p>
                <h2>Version {entry.version}</h2>
                <small>{entry.date}</small>
              </div>
            </div>
            <p className="changelog-summary">{entry.summary}</p>
            <div className="changelog-sections">
              {entry.sections.map((section) => (
                <section key={section.title}>
                  <h3>{section.title}</h3>
                  <ul>
                    {section.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </section>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export default WhatsNewPage
