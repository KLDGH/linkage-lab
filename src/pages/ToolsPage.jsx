import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import SpringCalculator from '../components/SpringCalculator'
import BikeCompare from '../components/BikeCompare'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { replaceUrl, track } from '../lib/analytics'

const TABS = [
  { id: 'spring', label: 'Spring rate' },
  { id: 'compare', label: 'Compare bikes' },
]

export default function ToolsPage() {
  const { hash } = useLocation()
  const [tab, setTab] = useState(hash === '#compare' ? 'compare' : 'spring')
  useDocumentTitle(tab === 'compare' ? 'Compare Leverage Curves' : 'Spring Rate Calculator')

  // Links like /#compare open that tab, including from another page of the site.
  const [seenHash, setSeenHash] = useState(hash)
  if (hash !== seenHash) {
    setSeenHash(hash)
    if (hash === '#compare') setTab('compare')
  }

  // The tab lives in the hash, so the calculator's own query string survives a switch.
  const choose = (id) => {
    setTab(id)
    const { pathname, search } = window.location
    replaceUrl(`${pathname}${search}${id === 'compare' ? '#compare' : ''}`)
    window.scrollTo(0, 0)
  }

  // The comparison can hand a bike to the calculator. The counter makes
  // picking the same bike twice still count as a new request.
  const [requestedBike, setRequestedBike] = useState(null)
  const sendBikeToCalculator = (id) => {
    track('bike_from_compare', 'bike', id)
    setRequestedBike((r) => ({ id, n: (r?.n ?? 0) + 1 }))
    choose('spring')
  }

  return (
    <>
      <h1 className="visually-hidden">{tab === 'compare' ? 'Compare leverage curves' : 'Spring rate calculator'}</h1>
      <div className="tool-tabs" role="tablist" aria-label="Tools">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`}
            className={`tool-tab${tab === t.id ? ' tool-tab-active' : ''}`} onClick={() => { track('tool_tab', 'tab', t.id); choose(t.id) }}>
            {t.label}
          </button>
        ))}
      </div>
      {/* Both stay mounted, so switching tabs never loses the calculator's inputs. */}
      <section id="panel-spring" role="tabpanel" aria-labelledby="tab-spring" hidden={tab !== 'spring'}>
        <SpringCalculator requestedBike={requestedBike} />
      </section>
      <section id="panel-compare" role="tabpanel" aria-labelledby="tab-compare" hidden={tab !== 'compare'}>
        <BikeCompare onUseBike={sendBikeToCalculator} />
      </section>
    </>
  )
}
