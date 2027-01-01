
import { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

interface Profile {
  PLATFORM_NUMBER: string | number
  CYCLE_NUMBER: number
  DIRECTION: string
  DATE: string
  LATITUDE: number
  LONGITUDE: number
  surface_temp: number | null
  surface_salinity: number | null
}

export default function FloatMap() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchProfiles() {
      try {
        const response = await fetch('/api/argo/profiles?limit=500')

        if (!response.ok) {
          throw new Error('Could not load Argo locations')
        }

        const result = await response.json()

        setProfiles(
          (result.profiles || []).filter(
            (p: Profile) =>
              Number.isFinite(Number(p.LATITUDE)) &&
              Number.isFinite(Number(p.LONGITUDE))
          )
        )
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProfiles()
  }, [])

  if (loading) {
    return <p>Loading Argo float locations...</p>
  }

  if (error) {
    return <p className="error-message">{error}</p>
  }

  return (
    <div className="float-map-section">
      <div className="map-heading">
        <div>
          <h3>Argo Float Distribution</h3>
          <p>
            Geographical distribution of oceanographic profiles.
          </p>
        </div>

        <span>{profiles.length} mapped profiles</span>
      </div>

      <MapContainer
        center={[13.5, 87.5]}
        zoom={5}
        scrollWheelZoom={true}
        className="argo-map"
      >
        <TileLayer
          attribution='Tiles &copy; Esri — Sources: Esri, OpenStreetMap contributors, and the GIS User Community'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
          maxZoom={19}
        />

        {profiles.map((profile, index) => (
          <CircleMarker
            key={`${profile.PLATFORM_NUMBER}-${profile.CYCLE_NUMBER}-${profile.DIRECTION}-${index}`}
            center={[
              Number(profile.LATITUDE),
              Number(profile.LONGITUDE),
            ]}
            radius={6}
            pathOptions={{
              color: '#087f8c',
              fillColor: '#19b6ad',
              fillOpacity: 0.8,
            }}
          >
            <Popup>
              <strong>Float ID: {profile.PLATFORM_NUMBER}</strong>
              <br />
              Cycle: {profile.CYCLE_NUMBER}
              <br />
              Date: {profile.DATE}
              <br />
              Temperature: {profile.surface_temp ?? 'N/A'} °C
              <br />
              Salinity: {profile.surface_salinity ?? 'N/A'}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
