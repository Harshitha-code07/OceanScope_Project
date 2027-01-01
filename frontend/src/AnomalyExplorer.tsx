
type Props = {
  data: Record<string, any>
}

function AnomalyExplorer({ data }: Props) {
  const anomaly = data.anomalies || {}
  const comparison = data.comparison || {}

  const total = anomaly.total_anomalies ?? 0
  const percentage = anomaly.anomaly_percentage ?? 0

  const variableCounts =
    anomaly.variable_counts ||
    anomaly.anomalies_by_variable ||
    {}

  const regionalCounts =
    anomaly.regional_counts ||
    anomaly.region_counts ||
    anomaly.anomalies_by_region ||
    {}

  const variables = Object.entries(variableCounts)
  const regions = Object.entries(regionalCounts)

  const variableMax = Math.max(
    ...variables.map(([, value]) => Number(value)),
    1
  )

  const regionMax = Math.max(
    ...regions.map(([, value]) => Number(value)),
    1
  )

  return (
    <div className="anomaly-page">
      <div className="quality-intro">
        <div>
          <h2>Ocean Anomaly Intelligence</h2>
          <p>
            Investigate unusual temperature and salinity
            observations using regional and depth-aware
            statistical detection.
          </p>
        </div>
        <span className="region-tag">ARGO · V2 DETECTOR</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total anomaly candidates</p>
          <h2>{Number(total).toLocaleString()}</h2>
          <span>V2 statistical screening</span>
        </div>

        <div className="stat-card">
          <p>Anomaly percentage</p>
          <h2>{percentage}%</h2>
          <span>Of analysed measurements</span>
        </div>

        <div className="stat-card">
          <p>Detection method</p>
          <h2 className="method-value">Robust Z-score</h2>
          <span>Regional and depth grouping</span>
        </div>

        <div className="stat-card">
          <p>Detection threshold</p>
          <h2>{anomaly.threshold ?? 3.5}</h2>
          <span>Robust statistical threshold</span>
        </div>
      </div>

      <div className="section-title">
        <h3>Variable-wise anomaly distribution</h3>
        <span>TEMPERATURE · SALINITY</span>
      </div>

      <div className="quality-panel">
        {variables.length > 0 ? (
          variables.map(([name, value]) => (
            <div className="flag-row" key={name}>
              <div className="flag-heading">
                <strong>{name}</strong>
                <span>{Number(value).toLocaleString()}</span>
              </div>
              <div className="flag-track">
                <div
                  className="flag-fill"
                  style={{
                    width: `${(Number(value) / variableMax) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="empty-state">
            Variable-wise counts are not available in the summary response.
          </p>
        )}
      </div>

      <div className="section-title">
        <h3>Regional anomaly distribution</h3>
        <span>GEOGRAPHICAL ANALYSIS</span>
      </div>

      <div className="quality-panel">
        {regions.length > 0 ? (
          regions.map(([name, value]) => (
            <div className="flag-row" key={name}>
              <div className="flag-heading">
                <strong>{name}</strong>
                <span>{Number(value).toLocaleString()}</span>
              </div>
              <div className="flag-track">
                <div
                  className="flag-fill"
                  style={{
                    width: `${(Number(value) / regionMax) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="empty-state">
            Regional counts are not available in the summary response.
          </p>
        )}
      </div>

      <div className="section-title">
        <h3>Algorithm comparison</h3>
        <span>MODEL ANALYSIS</span>
      </div>

      <div className="quality-panel">
        {comparison && Object.keys(comparison).length > 0 ? (
          <pre className="comparison-output">
            {JSON.stringify(comparison, null, 2)}
          </pre>
        ) : (
          <p className="empty-state">
            Algorithm comparison data is unavailable.
          </p>
        )}
      </div>

      <div className="quality-panel">
        <h3>How anomaly detection works</h3>
        <div className="anomaly-steps">
          <div>
            <strong>01 · Group observations</strong>
            <p>Measurements are grouped by region and depth.</p>
          </div>
          <div>
            <strong>02 · Calculate robust statistics</strong>
            <p>Median and median absolute deviation help identify unusual values.</p>
          </div>
          <div>
            <strong>03 · Screen candidates</strong>
            <p>Observations exceeding the configured threshold are flagged.</p>
          </div>
          <div>
            <strong>04 · Investigate context</strong>
            <p>Review profiles, vertical gradients and environmental context.</p>
          </div>
        </div>
      </div>

      <p className="disclaimer">
        Anomaly candidates are statistical outliers, not automatically
        erroneous data or confirmed oceanographic events.
      </p>
    </div>
  )
}

export default AnomalyExplorer
