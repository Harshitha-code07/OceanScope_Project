# OceanScope Datasets

## Dataset organization

The current project stores processed CSV files under `OceanScope/data/`.

```text
OceanScope/
├── data/
│   ├── argo/
│   ├── sst/
│   └── chlorophyll/
└── notebooks/
```

## Argo datasets

| File | Description |
|---|---|
| `argo/argo_cleaned.csv` | Processed Argo measurement-level observations |
| `argo/argo_profile_summary.csv` | Profile-level metadata and summary measurements |
| `argo/argo_surface_observations.csv` | Surface observation records |
| `argo/argo_daily_surface_summary.csv` | Daily surface summaries |
| `argo/argo_float_summary.csv` | Float-level summaries |

Known measurement fields include platform and cycle identifiers, direction, pressure, temperature, salinity, associated QC fields, time, coordinates, region, and depth range.

## Sea-surface-temperature datasets

| File | Description |
|---|---|
| `sst/sst_cleaned.csv` | Processed SST observations |
| `sst/daily_sst_summary.csv` | Daily SST summaries |
| `sst/sst_spatial_summary.csv` | Spatial SST summaries |

Known observation fields include time, latitude, longitude, depth, and `SST_C`.

## Chlorophyll datasets

| File | Description |
|---|---|
| `chlorophyll/chlorophyll_spatial_summary.csv` | Spatial chlorophyll summary |
| `chlorophyll/chlorophyll_8day_summary.csv` | Eight-day composite summaries |

Known composite fields include start and end dates, mean/minimum/maximum chlorophyll, and valid grid-cell counts.

## Known project counts

At the current development checkpoint:

- `argo_cleaned.csv`: 12,646 measurement rows.
- `argo_profile_summary.csv`: 180 profile rows.
- `sst_cleaned.csv`: 308,945 observation rows.

These counts describe the current local processed files and may change if datasets are regenerated or updated.

## Provenance and licensing — complete before public release

Document the actual source/provider, product name or dataset identifier, access date, spatial and temporal coverage, processing steps, and applicable license or usage terms for each source dataset.

Do not assume processed or derived files can be redistributed merely because they are accessible. Check source terms and institutional requirements before committing data to a public repository.

| Dataset family | Source/provider | Product/version | Coverage | License/terms |
|---|---|---|---|---|
| Argo | To be confirmed from acquisition records | To be confirmed | To be documented | To be checked |
| SST | To be confirmed from acquisition records | To be confirmed | To be documented | To be checked |
| Chlorophyll | To be confirmed from acquisition records | To be confirmed | To be documented | To be checked |

## Data interpretation notes

- Quality results describe the processed files currently supplied to the backend, not necessarily untouched raw sources.
- QC flags should be interpreted according to the source documentation.
- Statistical outliers may be real oceanographic variability.
- SST and chlorophyll products can have temporal, spatial, retrieval, cloud, and compositing limitations.
- Record cleaning, filtering, aggregation, and coordinate/time transformations used to generate the processed files.
