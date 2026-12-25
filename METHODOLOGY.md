# OceanScope – Scientific Data Methodology

## 1. Study Area and Period

The project focuses on the Bay of Bengal, covering:
- Latitude: 5°N–22°N
- Longitude: 80°E–95°E
- Study period: January–March 2024

## 2. Data Sources

### Argo Ocean Profiles
In-situ oceanographic observations obtained through the Argo GDAC using the Argopy Python library.

Parameters:
- Temperature (°C)
- Practical salinity (PSU)
- Pressure (dbar)

### Sea Surface Temperature
NOAA Optimum Interpolation Sea Surface Temperature (OISST) dataset.

- Daily gridded sea surface temperature.
- Spatial and temporal analysis of surface temperature.
- OISST is a blended analysis incorporating satellite and in-situ observations.

### Chlorophyll-a
NASA MODIS-Aqua Level-3 Standard Mapped Image product.

- Chlorophyll-a concentration (mg/m³).
- 8-day composite observations.
- 9 km spatial resolution.

## 3. Data Processing

### Argo
- Retrieved ocean profile observations.
- Converted data into a tabular format.
- Applied quality-control filtering using QC flags 1 and 2.
- Generated profile-level and regional summaries.
- Analysed temperature and salinity across depth ranges.

### SST
- Retrieved the OISST dataset.
- Extracted the Bay of Bengal region.
- Removed invalid and missing grid-cell values.
- Calculated daily mean, minimum and maximum SST.
- Generated spatial and temporal visualizations.

### Chlorophyll-a
- Retrieved 12 MODIS-Aqua 8-day composite files.
- Extracted the study region.
- Applied valid-value filtering.
- Calculated composite-level statistics.
- Generated temporal trend and average spatial distribution visualizations.

## 4. Analysis and Visualization

The processed datasets support:
- Ocean temperature and salinity analysis.
- Vertical temperature and salinity variation.
- Sea surface temperature distribution.
- Chlorophyll-a concentration patterns.
- Regional and temporal comparisons.

## 5. Output

Processed datasets are exported in CSV and NetCDF formats for integration with the OceanScope backend and frontend.

## 6. Data Limitations

- Argo observations are irregularly distributed in space, time and depth.
- OISST is a blended analysis rather than exclusively satellite-observed data.
- MODIS chlorophyll-a measurements are affected by cloud cover and other retrieval limitations.
- Chlorophyll-a data represents 8-day composites, not daily measurements.
- The final composite covers March 29–April 5, 2024, extending beyond the main study period.

