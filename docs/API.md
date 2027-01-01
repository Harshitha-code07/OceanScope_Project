# OceanScope API Reference

Base URL during local development: `http://127.0.0.1:8000`

Interactive FastAPI documentation is available at `/docs` while the backend is running. Use that page for the exact query parameters, response models, and examples exposed by the current application.

## Health and overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/api/summary` | Dataset summary |

## Argo data

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/argo/profiles` | Paginated profile metadata |
| GET | `/api/argo/profiles/{platform_number}/{cycle_number}/{direction}` | Measurements for an individual profile |
| GET | `/api/argo/surface` | Surface observations |
| GET | `/api/argo/summary` | Argo summary |

## SST and chlorophyll

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/sst/summary` | SST summary |
| GET | `/api/sst/data` | SST observations |
| GET | `/api/sst/spatial` | SST spatial summary |
| GET | `/api/chlorophyll/summary` | Chlorophyll summary |
| GET | `/api/chlorophyll/data` | Chlorophyll data |
| GET | `/api/chlorophyll/composites` | Chlorophyll composite summaries |

## Quality and anomaly analysis

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/quality/argo/summary` | Argo quality summary |
| GET | `/api/quality/argo/flags` | Argo QC flag information |
| GET | `/api/anomalies/argo/summary` | Earlier anomaly summary |
| GET | `/api/anomalies/argo/records` | Earlier anomaly records |
| GET | `/api/anomalies/argo/v2/summary` | V2 anomaly summary |
| GET | `/api/anomalies/argo/v2/profiles` | V2 anomaly profile results |
| GET | `/api/analysis/argo/vertical` | Vertical consistency analysis |
| GET | `/api/intelligence/argo/unified` | Unified anomaly intelligence |

## Evaluation and comparison

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/evaluation/argo/injection` | Controlled synthetic perturbation evaluation |
| GET | `/api/analysis/argo/comparison` | Analysis-method comparison |

## Example requests

```powershell
Invoke-RestMethod "http://127.0.0.1:8000/health"
Invoke-RestMethod "http://127.0.0.1:8000/api/summary"
Invoke-RestMethod "http://127.0.0.1:8000/api/argo/profiles?limit=5&offset=0"
```

## Interpretation

API outputs should be interpreted according to the method that produced them. Statistical anomaly candidates, vertical-gradient flags, and QC indicators represent different kinds of evidence and should not be treated as interchangeable labels.
