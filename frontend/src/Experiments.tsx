
type Props = {
  data: Record<string, any>
}

function Experiments({ data }: Props) {
  const evaluation = data.evaluation || {}
  const comparison = data.comparison || {}

  function formatValue(value: any): string {
    if (value === null || value === undefined) return '—'
    if (typeof value === 'number') return value.toLocaleString()
    if (typeof value === 'boolean') return value ? 'Yes' : 'No'
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
  }

  function renderObject(obj: any, level = 0): any {
    if (!obj || typeof obj !== 'object') {
      return <p>{formatValue(obj)}</p>
    }

    return (
      <div className="experiment-data">
        {Object.entries(obj).map(([key, value]) => (
          <div className="experiment-data-row" key={`${level}-${key}`}>
            <strong>{key.replaceAll('_', ' ')}</strong>
            {value !== null && typeof value === 'object' ? (
              <div className="experiment-nested">
                {renderObject(value, level + 1)}
              </div>
            ) : (
              <span>{formatValue(value)}</span>
            )}
          </div>
        ))}
      </div>
    )
  }

  const evaluationAvailable = Object.keys(evaluation).length > 0
  const comparisonAvailable = Object.keys(comparison).length > 0

  return (
    <div className="experiments-page">
      <div className="quality-intro">
        <div>
          <h2>Experimental Evaluation Centre</h2>
          <p>
            Evaluate anomaly detection methods using controlled
            synthetic perturbations and compare their results.
          </p>
        </div>
        <span className="region-tag">MODEL EVALUATION</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <p>Evaluation service</p>
          <h2 className="method-value">
            {evaluationAvailable ? 'Available' : '—'}
          </h2>
          <span>Synthetic injection evaluation</span>
        </div>

        <div className="stat-card">
          <p>Comparison service</p>
          <h2 className="method-value">
            {comparisonAvailable ? 'Available' : '—'}
          </h2>
          <span>Algorithm comparison</span>
        </div>

        <div className="stat-card">
          <p>Evaluation method</p>
          <h2 className="method-value">Injection</h2>
          <span>Controlled perturbations</span>
        </div>

        <div className="stat-card">
          <p>Detection approach</p>
          <h2 className="method-value">V1 / V2</h2>
          <span>Robust statistical screening</span>
        </div>
      </div>

      <div className="section-title">
        <h3>Synthetic injection evaluation</h3>
        <span>EVALUATION RESULTS</span>
      </div>

      <div className="quality-panel">
        {evaluationAvailable ? (
          renderObject(evaluation)
        ) : (
          <p className="empty-state">
            Evaluation results are unavailable. Check the backend endpoint.
          </p>
        )}
      </div>

      <div className="section-title">
        <h3>Algorithm comparison</h3>
        <span>V1 · V2 · VERTICAL ANALYSIS</span>
      </div>

      <div className="quality-panel">
        {comparisonAvailable ? (
          renderObject(comparison)
        ) : (
          <p className="empty-state">
            Comparison results are unavailable. Check the backend endpoint.
          </p>
        )}
      </div>

      <div className="section-title">
        <h3>Experimental methodology</h3>
        <span>RESEARCH WORKFLOW</span>
      </div>

      <div className="quality-panel">
        <div className="anomaly-steps">
          <div>
            <strong>01 · Establish baseline</strong>
            <p>Use the processed Argo dataset as the baseline.</p>
          </div>

          <div>
            <strong>02 · Inject perturbations</strong>
            <p>Introduce controlled changes into selected observations.</p>
          </div>

          <div>
            <strong>03 · Run detectors</strong>
            <p>Evaluate the detection methods against the injected changes.</p>
          </div>

          <div>
            <strong>04 · Compare performance</strong>
            <p>Examine precision, recall, F1-score and false-positive rate where available.</p>
          </div>
        </div>
      </div>

      <p className="disclaimer">
        Synthetic evaluation measures detector performance against
        controlled perturbations. It does not establish accuracy
        against every naturally occurring oceanographic event.
      </p>
    </div>
  )
}

export default Experiments
