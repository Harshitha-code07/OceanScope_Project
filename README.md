# 🌊 OceanScope
### Interactive Oceanographic Data Exploration and Analysis Platform

OceanScope is an oceanographic data exploration platform designed to visualize and analyse ocean conditions using multiple scientific datasets. It combines in-situ ocean observations and satellite-derived products to explore temperature, salinity, sea surface temperature, and chlorophyll-a distribution across the Bay of Bengal.

## 🎯 Project Objectives

- Explore oceanographic conditions through interactive visualizations.
- Analyse ocean temperature and salinity at different depths.
- Visualize sea surface temperature and chlorophyll-a distribution.
- Examine spatial and temporal variations in ocean parameters.
- Integrate multiple oceanographic datasets into a unified platform.

## 🌍 Study Area

**Region:** Bay of Bengal

| Parameter | Coverage |
|---|---|
| Latitude | 5°N – 22°N |
| Longitude | 80°E – 95°E |
| Study period | January – March 2024 |

## 📊 Data Sources

### 1. Argo Ocean Profiles
- Source: Argo Global Data Assembly Centres (GDAC).
- Retrieval: Argopy Python library.
- Data type: In-situ oceanographic measurements.
- Parameters:
  - Temperature (°C)
  - Practical salinity (PSU)
  - Pressure (dbar)
- Analysis: Vertical profiles, regional variations, and profile-level summaries.

### 2. Sea Surface Temperature (SST)
- Source: NOAA Optimum Interpolation Sea Surface Temperature (OISST).
- Product: Blended sea surface temperature analysis.
- Temporal resolution: Daily.
- Analysis: Daily temperature trends and spatial distribution.

### 3. Chlorophyll-a
- Source: NASA MODIS-Aqua.
- Product: Level-3 Standard Mapped Image.
- Spatial resolution: 9 km.
- Temporal resolution: 8-day composites.
- Unit: mg/m³.
- Analysis: Chlorophyll concentration trends and spatial distribution.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Data acquisition | Argopy, Earthaccess |
| Data processing | Python, NumPy, Pandas |
| Scientific computing | Xarray, NetCDF4 |
| Visualization | Matplotlib, Seaborn |
| Backend | FastAPI |
| Frontend | React, TypeScript |
| Mapping | Leaflet / React-Leaflet |
| Charts | Plotly |
| Development | Google Colab, Git, GitHub |

*The backend and frontend technologies describe the planned application architecture; their implementation is ongoing.*

## 🔬 Data Processing Workflow

1. Retrieve oceanographic datasets from their respective sources.
2. Extract observations within the Bay of Bengal study region.
3. Apply quality-control filtering to Argo observations.
4. Process and clean SST and chlorophyll-a datasets.
5. Generate daily, profile-level, regional, and spatial summaries.
6. Create scientific plots and geographical visualizations.
7. Export processed data in CSV and NetCDF formats.
8. Integrate the outputs into the OceanScope application.

## 📈 Current Analysis

### Argo Analysis
- Temperature and salinity distribution.
- Vertical variations across pressure ranges.
- Regional comparisons.
- Float and profile summaries.

### SST Analysis
- Daily mean, minimum, and maximum SST.
- Spatial temperature distribution.
- Temporal SST trends.

### Chlorophyll-a Analysis
- 8-day composite statistics.
- Temporal concentration trends.
- Average spatial distribution.

## 📁 Repository Structure

```text
OceanScope/
│
├── data/
│   ├── argo/
│   ├── sst/
│   └── chlorophyll/
│
├── notebooks/
│   ├── OceanScope_Argo_Analysis.ipynb
│   └── OceanScope_Satellite_Analysis.ipynb
│
├── backend/
│
├── frontend/
│
├── METHODOLOGY.md
└── README.md
```

## ⚠️ Data Limitations

- Argo observations are irregularly distributed across locations, dates, and depths.
- NOAA OISST is a blended analysis, not exclusively satellite-observed data.
- MODIS chlorophyll-a retrievals can be affected by cloud cover and other environmental conditions.
- Chlorophyll-a observations represent 8-day composites rather than daily measurements.
- The final chlorophyll composite covers March 29–April 5, 2024.

## 🚀 Future Enhancements

- Interactive geographical dashboard.
- Spatial and temporal filtering.
- Cross-dataset analysis of Argo temperature and SST.
- Exploration of SST and chlorophyll-a relationships.
- API-based data delivery.
- Interactive oceanographic profile exploration.
- Deployment as a web application.

## 👥 Contributors

- **Harshitha Balivada** – AI & Data Science: Data acquisition, preprocessing, quality control, scientific analysis, and visualization.
- **Faaizah Firdaus** – Computer Science Engineering: Backend development, frontend development, and application integration.

## 📌 Project Status

Scientific data acquisition, preprocessing, exploratory analysis, and initial visualizations have been completed. Interactive application development and cross-dataset analysis are ongoing.

---

*OceanScope – Exploring Ocean Data Through Science and Technology.*
