
import { lazy, Suspense, useEffect, useState } from 'react'

const ProfileDetail = lazy(() => import('./ProfileDetail'))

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

export default function ProfileExplorer() {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)
  const [total, setTotal] = useState(0)
  const [selectedProfile, setSelectedProfile] =
    useState<Profile | null>(null)

  const limit = 20

  useEffect(() => {
    const controller = new AbortController()

    async function fetchProfiles() {
      setLoading(true)
      setError('')

      try {
        const response = await fetch(
          `/api/argo/profiles?limit=${limit}&offset=${offset}`,
          { signal: controller.signal }
        )

        if (!response.ok) {
          throw new Error(`Unable to fetch profiles: HTTP ${response.status}`)
        }

        const result = await response.json()

        setProfiles(result.data || result.profiles || [])
        setTotal(result.total ?? result.total_profiles ?? 0)
      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong'
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchProfiles()

    return () => controller.abort()
  }, [offset])

  const filteredProfiles = profiles.filter(profile =>
    String(profile.PLATFORM_NUMBER)
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  )

  if (selectedProfile) {
    return (
      <Suspense
        fallback={
          <div className="loading">
            Loading profile charts...
          </div>
        }
      >
        <ProfileDetail
          profile={selectedProfile}
          onBack={() => setSelectedProfile(null)}
        />
      </Suspense>
    )
  }

  return (
    <div className="profile-explorer">
      <div className="profile-toolbar">
        <div>
          <h3>Argo Float Profiles</h3>
          <p>
            Explore oceanographic profile observations.
            Select a profile to inspect its measurements.
          </p>
        </div>

        <input
          className="search-input"
          placeholder="Search float ID..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      {loading && (
        <p className="loading">Loading profiles...</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && !error && (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Float ID</th>
                  <th>Cycle</th>
                  <th>Direction</th>
                  <th>Date</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>Temperature</th>
                  <th>Salinity</th>
                  <th>Max Pressure</th>
                  <th>Measurements</th>
                </tr>
              </thead>

              <tbody>
                {filteredProfiles.map((profile, index) => (
                  <tr
                    key={`${profile.PLATFORM_NUMBER}-${profile.CYCLE_NUMBER}-${profile.DIRECTION}-${index}`}
                    className="clickable-profile"
                    onClick={() => setSelectedProfile(profile)}
                    title="Click to explore this profile"
                  >
                    <td>{profile.PLATFORM_NUMBER}</td>
                    <td>{profile.CYCLE_NUMBER}</td>
                    <td>{profile.DIRECTION}</td>
                    <td>{profile.DATE}</td>

                    <td>
                      {Number(profile.LATITUDE).toFixed(2)}
                    </td>

                    <td>
                      {Number(profile.LONGITUDE).toFixed(2)}
                    </td>

                    <td>
                      {profile.surface_temp?.toFixed(2) ?? '—'} °C
                    </td>

                    <td>
                      {profile.surface_salinity?.toFixed(2) ?? '—'}
                    </td>

                    <td>
                      {profile.max_pressure?.toFixed(1) ?? '—'} dbar
                    </td>

                    <td>{profile.measurement_count}</td>
                  </tr>
                ))}

                {filteredProfiles.length === 0 && (
                  <tr>
                    <td colSpan={10}>
                      No matching profiles found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span>
              Showing {total === 0 ? 0 : offset + 1}–
              {Math.min(offset + profiles.length, total)} of {total} profiles
            </span>

            <div>
              <button
                disabled={offset === 0}
                onClick={() =>
                  setOffset(Math.max(0, offset - limit))
                }
              >
                Previous
              </button>

              <button
                disabled={offset + limit >= total}
                onClick={() => setOffset(offset + limit)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
