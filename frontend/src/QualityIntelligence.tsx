
type Props = {
  data: Record<string, any>
}

function QualityIntelligence({ data }: Props) {
  const quality = data.quality || {}

  const measurements = quality.total_measurements ?? 0
  const flagged = quality.flagged_measurements ?? 0
  const unflagged = quality.unflagged_measurements ?? 0
  const missing = quality.missing_values || {}
  const issues = quality.issue_counts || {}
  const distributions = quality.qc_flag_distribution || {}

  const variables = [
    { label: 'Pressure', key: 'PRES_QC' },
    { label: 'Temperature', key: 'TEMP_QC' },
    { label: 'Salinity', key: 'PSAL_QC' },
  ]

  const stats = [
    { label: 'Total measurements', value: measurements },
    { label: 'Flagged measurements', value: flagged },
    { label: 'Unflagged measurements', value: unflagged },
    { label: 'Duplicate records', value: quality.duplicate_records ?? 0 },
  ]

  const issueRows = [
    { label: 'Missing or invalid values', value: issues.missing_or_invalid ?? 0 },
    { label: 'Duplicate records', value: issues.duplicates ?? 0 },
    { label: 'Bad or questionable QC', value: issues.bad_or_questionable_qc ?? 0 },
    { label: 'Physical range violations', value: issues.physical_range ?? 0 },
  ]

  return (
    <div className="quality-page">
      <div className="quality-intro">
        <div>
          <h2>Argo Data Quality Assessment</h2>
          <p>
            Examine quality-control flags, missing values,
            duplicates and physical consistency.
          </p>
        </div>
        <span className="region-tag">ARGO DATASET</span>
      </div>

      <div className="stats-grid">
        {stats.map((item) => (
          <div className="stat-card" key={item.label}>
            <p>{item.label}</p>
            <h2>{Number(item.value).toLocaleString()}</h2>
            <span>Quality assessment</span>
          </div>
        ))}
      </div>

      <div className="section-title">
        <h3>QC flag distribution</h3>
        <span>PRESSURE · TEMPERATURE · SALINITY</span>
      </div>

      <div className="qc-grid">
        {variables.map((variable) => {
          const distribution = distributions[variable.key] || {}
          const entries = Object.entries(distribution)

          return (
            <div className="quality-panel" key={variable.key}>
              <h3>{variable.label}</h3>

              {entries.length > 0 ? (
                entries.map(([flag, count]) => (
                  <div className="flag-row" key={flag}>
                    <div className="flag-heading">
                      <strong>QC Flag {flag}</strong>
                      <span>{Number(count).toLocaleString()}</span>
                    </div>

                    <div className="flag-track">
                      <div
                        className="flag-fill"
                        style={{
                          width: `${
                            measurements > 0
                              ? (Number(count) / measurements) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p>No QC distribution available.</p>
              )}
            </div>
          )
        })}
      </div>

      <div className="section-title">
        <h3>Missing-value analysis</h3>
        <span>DATA COMPLETENESS</span>
      </div>

      <div className="stats-grid">
        {['PRES', 'TEMP', 'PSAL'].map((variable) => (
          <div className="stat-card" key={variable}>
            <p>{variable} missing values</p>
            <h2>{Number(missing[variable] ?? 0).toLocaleString()}</h2>
            <span>Missing or invalid observations</span>
          </div>
        ))}
      </div>

      <div className="section-title">
        <h3>Quality issue breakdown</h3>
        <span>VALIDATION CHECKS</span>
      </div>

      <div className="quality-panel">
        {issueRows.map((item) => (
          <div className="issue-row" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value.toLocaleString()}</strong>
          </div>
        ))}
      </div>

      <div className="quality-panel assessment-result">
        <h3>Assessment result</h3>
        <div className="quality-big-number">
          {quality.flagged_percentage ?? 0}%
        </div>
        <p>Measurements flagged by the current quality checks.</p>
        <p>
          {flagged === 0
            ? 'No quality issues were identified in the currently processed dataset.'
            : `${flagged} measurements require further investigation.`}
        </p>
      </div>

      <p className="disclaimer">
        This assessment describes the currently processed dataset,
        not necessarily the original raw Argo observations.
        QC flag 1 indicates good data under the Argo QC convention.
        Statistical anomalies are evaluated separately.
      </p>
    </div>
  )
}

export default QualityIntelligence
