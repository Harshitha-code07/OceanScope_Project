
type OverviewProps = {
  data: Record<string, any>
  onNavigate: (page: string) => void
}

function Overview({ data, onNavigate }: OverviewProps) {
  const summary = data.summary || {}
  const anomaly = data.anomalies || {}
  const unified = data.unified?.summary || {}

  const format = (value: any) =>
    typeof value === 'number' ? value.toLocaleString() : value ?? '—'

  const cards = [
    {
      label: 'Argo measurements',
      value: format(summary.total_measurements ?? anomaly.total_measurements),
      detail: 'Oceanographic observations',
      icon: '◈',
    },
    {
      label: 'Anomaly candidates',
      value: format(anomaly.total_anomalies),
      detail: 'Regional statistical screening',
      icon: '⌁',
    },
    {
      label: 'Quality candidates',
      value: format(unified.quality_candidates),
      detail: 'Independent quality checks',
      icon: '◇',
    },
    {
      label: 'Combined candidates',
      value: format(unified.total_unique_candidates),
      detail: 'Unique investigation candidates',
      icon: '▤',
    },
  ]

  const modules = [
    {
      title: 'Profile Explorer',
      description: 'Inspect individual Argo float profiles, temperature and salinity measurements.',
      page: 'Profile Explorer',
      icon: '⌖',
    },
    {
      title: 'Float Map',
      description: 'Explore geographical distribution of Argo floats across the Bay of Bengal.',
      page: 'Float Map',
      icon: '◎',
    },
    {
      title: 'Quality Intelligence',
      description: 'Investigate QC flags, missing values and data consistency.',
      page: 'Quality Intelligence',
      icon: '◇',
    },
    {
      title: 'Anomaly Explorer',
      description: 'Explore statistical anomalies and unusual vertical oceanographic patterns.',
      page: 'Anomaly Explorer',
      icon: '⌁',
    },
    {
      title: 'Experiments',
      description: 'Compare detection algorithms and evaluate controlled perturbation experiments.',
      page: 'Experiments',
      icon: '◉',
    },
  ]

  const services = [
    ['Dataset Summary', data.summary],
    ['Quality Analysis', data.quality],
    ['Anomaly Detection', data.anomalies],
    ['Unified Intelligence', data.unified],
    ['Algorithm Comparison', data.comparison],
  ]

  return (
    <div className="overview">
      <div className="overview-intro">
        <div>
          <h2>Oceanographic Data Overview</h2>
          <p>
            A consolidated view of Argo observations, data quality
            and anomaly screening across the study region.
          </p>
        </div>
        <span className="region-tag">BAY OF BENGAL</span>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <div className="stat-card" key={card.label}>
            <div className="overview-stat-top">
              <p>{card.label}</p>
              <span>{card.icon}</span>
            </div>
            <h2>{card.value}</h2>
            <span>{card.detail}</span>
          </div>
        ))}
      </div>

      <div className="section-title">
        <h3>Explore OceanScope</h3>
        <span>PLATFORM MODULES</span>
      </div>

      <div className="modules-grid">
        {modules.map((module) => (
          <button
            className="module-card overview-module"
            key={module.page}
            onClick={() => onNavigate(module.page)}
          >
            <div className="module-icon">{module.icon}</div>
            <h3>{module.title}</h3>
            <p>{module.description}</p>
            <strong>Explore module →</strong>
          </button>
        ))}
      </div>

      <div className="section-title">
        <h3>Backend service status</h3>
        <span>API MONITORING</span>
      </div>

      <div className="status-panel">
        {services.map(([name, result]) => (
          <div className="service-row" key={name as string}>
            <span>{name}</span>
            <span className={result ? 'connected' : 'disconnected'}>
              {result ? '● Connected' : '● Unavailable'}
            </span>
          </div>
        ))}
      </div>

      <p className="disclaimer">
        Statistical anomaly candidates are not automatically erroneous
        measurements or confirmed oceanographic events. Interpret
        results alongside quality checks and environmental context.
      </p>
    </div>
  )
}

export default Overview
