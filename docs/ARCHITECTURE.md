# OceanScope Architecture

## System overview

OceanScope is organized as a data-analysis backend and an interactive browser frontend.

- **Data layer:** processed Argo, sea-surface-temperature (SST), and chlorophyll datasets stored as CSV files.
- **Analysis layer:** Python services perform quality checks, robust statistical anomaly analysis, vertical-consistency analysis, unified evidence aggregation, and controlled evaluation.
- **API layer:** FastAPI exposes dataset and analysis results as HTTP endpoints.
- **Presentation layer:** React and TypeScript provide the dashboard, profile explorer, map, quality views, anomaly explorer, and experiment views.

## High-level data flow

```text
Processed CSV datasets
        |
        v
Backend data_service.py
        |
        +-------------------------------+
        |               |               |
        v               v               v
Quality services   Anomaly services   Context summaries
        |               |               |
        +---------------+---------------+
                        |
                        v
                FastAPI endpoints
                        |
                        v
             React + TypeScript frontend
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
       Tables        Charts         Maps
```

## Backend responsibilities

| Module | Responsibility |
|---|---|
| `main.py` | FastAPI application and route definitions |
| `data_service.py` | Dataset loading, caching, filtering, pagination, and record conversion |
| `quality_service.py` | Argo quality summaries and checks |
| `anomaly_service.py` | Earlier robust statistical anomaly workflow |
| `anomaly_service_v2.py` | Region/depth-aware robust statistical anomaly workflow |
| `vertical_service.py` | Vertical consistency analysis |
| `unified_service.py` | Combines available anomaly and quality evidence |
| `evaluation_service.py` | Controlled synthetic perturbation evaluation |
| `comparison_service.py` | Compares configured analysis methods |

## Frontend responsibilities

| Component | Responsibility |
|---|---|
| `App.tsx` | Application shell, navigation, API loading, and status |
| `Overview.tsx` | Dataset and analysis overview |
| `ProfileExplorer.tsx` | Paginated Argo profile browsing and search |
| `ProfileDetail.tsx` | Individual profile metadata, charts, and measurements |
| `FloatMap.tsx` | Geographic display of Argo profile locations |
| `QualityIntelligence.tsx` | Quality indicators and QC summaries |
| `AnomalyExplorer.tsx` | Anomaly summaries and regional/variable breakdowns |
| `Experiments.tsx` | Evaluation and comparison output |

## Technology

- Python and FastAPI for backend services.
- Pandas and NumPy for tabular data processing.
- React and TypeScript for the user interface.
- Vite for frontend development and production builds.
- Leaflet and React-Leaflet for mapping.
- Plotly and React-Plotly for interactive profile charts.

## Runtime

The backend is normally served at `http://127.0.0.1:8000`. The frontend development server is normally served at `http://localhost:5173/`. The frontend must be configured to send `/api` requests to the backend, typically through the Vite development proxy.

See the root README for setup instructions and `API.md` for the endpoint inventory.
