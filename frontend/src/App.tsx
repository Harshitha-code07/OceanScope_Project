
import { lazy, Suspense, useEffect, useState } from 'react'
import './App.css'

// Lazy-load each page so it is downloaded only when needed.
const Overview = lazy(() => import('./Overview'))
const ProfileExplorer = lazy(() => import('./ProfileExplorer'))
const FloatMap = lazy(() => import('./FloatMap'))
const QualityIntelligence = lazy(() => import('./QualityIntelligence'))
const AnomalyExplorer = lazy(() => import('./AnomalyExplorer'))
const Experiments = lazy(() => import('./Experiments'))

const API_ENDPOINTS = {
  summary: '/api/summary',
  quality: '/api/quality/argo/summary',
  anomalies: '/api/anomalies/argo/v2/summary',
  unified: '/api/intelligence/argo/unified',
  comparison: '/api/analysis/argo/comparison',
  qualityFlags: '/api/quality/argo/flags',
  evaluation: '/api/evaluation/argo/injection',
}

type ApiStatus = 'connecting' | 'connected' | 'degraded' | 'offline'

const navigation = [
  { label: 'Overview', icon: '◈' },
  { label: 'Profile Explorer', icon: '⌖' },
  { label: 'Float Map', icon: '◎' },
  { label: 'Quality Intelligence', icon: '⌁' },
  { label: 'Anomaly Explorer', icon: '▤' },
  { label: 'Experiments', icon: '◉' },
]

function App() {
  const [data, setData] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [activePage, setActivePage] = useState('Overview')
  const [apiStatus, setApiStatus] = useState<ApiStatus>('connecting')
  const [apiErrors, setApiErrors] = useState<string[]>([])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDashboard() {
      setLoading(true)
      setApiStatus('connecting')
      setApiErrors([])

      const results: Record<string, any> = {}
      const errors: string[] = []

      await Promise.all(
        Object.entries(API_ENDPOINTS).map(async ([key, url]) => {
          try {
            const response = await fetch(url, {
              signal: controller.signal,
              cache: 'no-store',
            })

            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`)
            }

            results[key] = await response.json()
          } catch (error) {
            if (controller.signal.aborted) return

            results[key] = null
            errors.push(key)
            console.error(`${key} API error:`, error)
          }
        })
      )

      if (controller.signal.aborted) return

      const successfulRequests =
        Object.keys(API_ENDPOINTS).length - errors.length

      setData(results)
      setApiErrors(errors)

      if (successfulRequests === 0) {
        setApiStatus('offline')
      } else if (errors.length > 0) {
        setApiStatus('degraded')
      } else {
        setApiStatus('connected')
      }

      setLoading(false)
    }

    loadDashboard()

    return () => controller.abort()
  }, [refreshKey])

  const refreshDashboard = () => {
    setRefreshKey((previous) => previous + 1)
  }

  const renderPage = () => {
    switch (activePage) {
      case 'Overview':
        return (
          <Overview
            data={data}
            onNavigate={setActivePage}
          />
        )

      case 'Profile Explorer':
        return <ProfileExplorer />

      case 'Float Map':
        return <FloatMap />

      case 'Quality Intelligence':
        return <QualityIntelligence data={data} />

      case 'Anomaly Explorer':
        return <AnomalyExplorer data={data} />

      case 'Experiments':
        return <Experiments data={data} />

      default:
        return (
          <Overview
            data={data}
            onNavigate={setActivePage}
          />
        )
    }
  }

  const statusLabel = {
    connecting: 'CONNECTING...',
    connected: 'API CONNECTED',
    degraded: 'PARTIAL CONNECTION',
    offline: 'API OFFLINE',
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">O</div>
          <div>
            <h2>OceanScope</h2>
            <span>OCEAN INTELLIGENCE</span>
          </div>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav>
          {navigation.map((item) => (
            <button
              type="button"
              key={item.label}
              className={`nav-item ${
                activePage === item.label ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.label)}
              aria-current={
                activePage === item.label ? 'page' : undefined
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>OceanScope v1.0</span>
          <small>Research platform</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>{activePage}</strong>
          </div>

          <div className="live-status">
            <span className={`status-dot ${apiStatus}`} />
            {statusLabel[apiStatus]}

            <button
              type="button"
              className="refresh-button"
              onClick={refreshDashboard}
              disabled={loading}
              title="Refresh dashboard data"
            >
              {loading ? 'Loading...' : '↻ Refresh'}
            </button>
          </div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                BAY OF BENGAL · OCEAN DATA INTELLIGENCE
              </p>

              <h1>{activePage}</h1>

              <p className="subtitle">
                Explore oceanographic observations, data quality
                and contextual anomaly intelligence.
              </p>
            </div>

            <div className="date-label">DATA EXPLORATION</div>
          </div>

          {apiErrors.length > 0 && !loading && (
            <div
              className="api-warning"
              role="status"
            >
              <strong>
                {apiStatus === 'offline'
                  ? 'Backend connection unavailable.'
                  : 'Some data services could not be reached.'}
              </strong>
              <span>
                {' '}Affected services: {apiErrors.join(', ')}.
                Check the backend and refresh.
              </span>
            </div>
          )}

          {loading ? (
            <div className="loading">
              Loading ocean data...
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="loading">
                  Loading {activePage}...
                </div>
              }
            >
              {renderPage()}
            </Suspense>
          )}
        </section>
      </main>
    </div>
  )
}

export default App
