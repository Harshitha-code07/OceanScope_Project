
import { useEffect, useState } from 'react'
import Plot from 'react-plotly.js'

interface Profile {
  PLATFORM_NUMBER: string | number
  CYCLE_NUMBER: number
  DIRECTION: string
  DATE: string
  LATITUDE: number
  LONGITUDE: number
  surface_temp: number | null
  surface_salinity: number | null
  max_pressure: number | null
  measurement_count: number
}

interface Measurement {
  PRES: number | null
  TEMP: number | null
  PSAL: number | null
  TEMP_QC?: string | number
  PSAL_QC?: string | number
  PRES_QC?: string | number
}

interface ProfileData {
  platform_number: string
  cycle_number: number
  direction: string
  date: string | null
  latitude: number | null
  longitude: number | null
  measurement_count: number
  measurements: Measurement[]
}

interface Props {
  profile: Profile
  onBack: () => void
}

export default function ProfileDetail({ profile, onBack }: Props) {
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchProfile() {
      setLoading(true)
      setError('')

      try {
        const platform = encodeURIComponent(
          String(profile.PLATFORM_NUMBER)
        )

        const cycle = encodeURIComponent(
          String(profile.CYCLE_NUMBER)
        )

        const direction = encodeURIComponent(profile.DIRECTION)

        const response = await fetch(
          `/api/argo/profiles/${platform}/${cycle}/${direction}`
        )

        if (!response.ok) {
          throw new Error('Unable to load profile measurements')
        }

        const result: ProfileData = await response.json()
        setData(result)

      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [profile])

  if (loading) {
    return <p>Loading profile measurements...</p>
  }

  if (error) {
    return (
      <div>
        <button onClick={onBack}>← Back to profiles</button>
        <p className="error-message">{error}</p>
      </div>
    )
  }

  if (!data) return null

  const validMeasurements = data.measurements.filter(
    m =>
      m.PRES !== null &&
      Number.isFinite(Number(m.PRES))
  )

  const temperatureData = validMeasurements.filter(
    m => m.TEMP !== null && Number.isFinite(Number(m.TEMP))
  )

  const salinityData = validMeasurements.filter(
    m => m.PSAL !== null && Number.isFinite(Number(m.PSAL))
  )

  const plotLayout = {
    autosize: true,
    height: 430,
    margin: { l: 65, r: 25, t: 45, b: 60 },
    paper_bgcolor: 'white',
    plot_bgcolor: 'white',
    font: { color: '#334155' },
    xaxis: {
      title: { text: 'Temperature (°C)' },
      showgrid: true
    },
    yaxis: {
      title: { text: 'Pressure (dbar)' },
      autorange: 'reversed' as const,
      showgrid: true
    }
  }

  const salinityLayout = {
    ...plotLayout,
    xaxis: {
      title: { text: 'Salinity (PSU)' },
      showgrid: true
    }
  }

  return (
    <div className="profile-detail">

      <button className="back-button" onClick={onBack}>
        ← Back to profiles
      </button>

      <div className="profile-detail-heading">
        <div>
          <h2>Argo Profile Details</h2>
          <p>
            Float {data.platform_number} · Cycle {data.cycle_number}
          </p>
        </div>
      </div>

      <div className="profile-metadata">

        <div>
          <span>Float ID</span>
          <strong>{data.platform_number}</strong>
        </div>

        <div>
          <span>Cycle</span>
          <strong>{data.cycle_number}</strong>
        </div>

        <div>
          <span>Direction</span>
          <strong>{data.direction}</strong>
        </div>

        <div>
          <span>Date</span>
          <strong>{data.date || 'N/A'}</strong>
        </div>

        <div>
          <span>Latitude</span>
          <strong>{data.latitude ?? 'N/A'}</strong>
        </div>

        <div>
          <span>Longitude</span>
          <strong>{data.longitude ?? 'N/A'}</strong>
        </div>

        <div>
          <span>Measurements</span>
          <strong>{data.measurement_count}</strong>
        </div>

      </div>

      <h3>Vertical Oceanographic Profiles</h3>

      <div className="profile-charts">

        <div className="profile-chart-card">
          <h4>Temperature vs Pressure</h4>

          {temperatureData.length > 0 ? (
            <Plot
              data={[
                {
                  x: temperatureData.map(m => m.TEMP),
                  y: temperatureData.map(m => m.PRES),
                  type: 'scatter',
                  mode: 'lines+markers',
                  name: 'Temperature',
                  line: { width: 2 },
                  marker: { size: 5 }
                }
              ]}
              layout={{
                ...plotLayout,
                title: { text: 'Temperature Profile' }
              }}
              useResizeHandler
              style={{ width: '100%' }}
              config={{ responsive: true }}
            />
          ) : (
            <p>No temperature measurements available.</p>
          )}
        </div>

        <div className="profile-chart-card">
          <h4>Salinity vs Pressure</h4>

          {salinityData.length > 0 ? (
            <Plot
              data={[
                {
                  x: salinityData.map(m => m.PSAL),
                  y: salinityData.map(m => m.PRES),
                  type: 'scatter',
                  mode: 'lines+markers',
                  name: 'Salinity',
                  line: { width: 2 },
                  marker: { size: 5 }
                }
              ]}
              layout={{
                ...salinityLayout,
                title: { text: 'Salinity Profile' }
              }}
              useResizeHandler
              style={{ width: '100%' }}
              config={{ responsive: true }}
            />
          ) : (
            <p>No salinity measurements available.</p>
          )}
        </div>

      </div>

      <h3>Raw Measurements</h3>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Pressure</th>
              <th>Temperature</th>
              <th>Salinity</th>
              <th>Temperature QC</th>
              <th>Salinity QC</th>
            </tr>
          </thead>

          <tbody>
            {validMeasurements.map((m, index) => (
              <tr key={index}>
                <td>{m.PRES ?? '—'}</td>
                <td>{m.TEMP ?? '—'}</td>
                <td>{m.PSAL ?? '—'}</td>
                <td>{m.TEMP_QC ?? '—'}</td>
                <td>{m.PSAL_QC ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  )
}
