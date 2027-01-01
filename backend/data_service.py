
from pathlib import Path
from functools import lru_cache

import json
import numpy as np
import pandas as pd
from fastapi import HTTPException


# --------------------------------------------------
# PROJECT AND DATA DIRECTORIES
# --------------------------------------------------

PROJECT_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = PROJECT_DIR / "OceanScope" / "data"


# --------------------------------------------------
# DATASET REGISTRY
# --------------------------------------------------

DATASETS = {
    "argo_profiles": "argo/argo_profile_summary.csv",
    "argo_cleaned": "argo/argo_cleaned.csv",
    "argo_surface": "argo/argo_surface_observations.csv",

    "sst": "sst/sst_cleaned.csv",
    "sst_daily": "sst/daily_sst_summary.csv",
    "sst_spatial": "sst/sst_spatial_summary.csv",

    "chlorophyll": "chlorophyll/chlorophyll_spatial_summary.csv",
    "chlorophyll_summary": "chlorophyll/chlorophyll_8day_summary.csv",

    "argo_daily": "argo/argo_daily_surface_summary.csv",
    "argo_floats": "argo/argo_float_summary.csv"
}


# --------------------------------------------------
# DATASET LOADING AND CACHING
# --------------------------------------------------

@lru_cache(maxsize=10)
def load_dataset(name: str):

    if name not in DATASETS:
        raise HTTPException(
            status_code=404,
            detail=f"Unknown dataset: {name}"
        )

    file_path = DATA_DIR / DATASETS[name]

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Dataset not found: {file_path}"
        )

    try:
        df = pd.read_csv(file_path)

        return df

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to read dataset {name}: {str(error)}"
        )


# --------------------------------------------------
# JSON SERIALIZATION
# --------------------------------------------------

def to_records(df):

    if df is None or df.empty:
        return []

    clean_df = df.copy()

    # Replace NaN and infinite values
    clean_df = clean_df.replace(
        [np.inf, -np.inf],
        np.nan
    )

    # Convert missing values to None
    clean_df = clean_df.astype(object).where(
        pd.notna(clean_df),
        None
    )

    return clean_df.to_dict(orient="records")


# --------------------------------------------------
# PAGINATION
# --------------------------------------------------

def paginate(df, limit=100, offset=0):

    if limit < 1:
        raise HTTPException(
            status_code=400,
            detail="Limit must be greater than zero"
        )

    if offset < 0:
        raise HTTPException(
            status_code=400,
            detail="Offset cannot be negative"
        )

    total = len(df)

    selected = df.iloc[
        offset:offset + limit
    ]

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "data": to_records(selected)
    }


# --------------------------------------------------
# DATE FILTERING
# --------------------------------------------------

def filter_dates(
    df,
    column,
    start_date=None,
    end_date=None
):

    if column not in df.columns:
        raise HTTPException(
            status_code=500,
            detail=f"Date column '{column}' not found"
        )

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    dates = pd.to_datetime(
        df[column],
        errors="coerce"
    )

    mask = dates.notna()

    if start_date is not None:
        mask &= dates.dt.date >= start_date

    if end_date is not None:
        mask &= dates.dt.date <= end_date

    return df.loc[mask].copy()


# --------------------------------------------------
# GEOGRAPHIC FILTERING
# --------------------------------------------------

def filter_location(
    df,
    lat_column,
    lon_column,
    lat_min=None,
    lat_max=None,
    lon_min=None,
    lon_max=None
):

    if lat_column not in df.columns:
        raise HTTPException(
            status_code=500,
            detail=f"Latitude column '{lat_column}' not found"
        )

    if lon_column not in df.columns:
        raise HTTPException(
            status_code=500,
            detail=f"Longitude column '{lon_column}' not found"
        )

    if (
        lat_min is not None
        and lat_max is not None
        and lat_min > lat_max
    ):
        raise HTTPException(
            status_code=400,
            detail="Minimum latitude cannot exceed maximum latitude"
        )

    if (
        lon_min is not None
        and lon_max is not None
        and lon_min > lon_max
    ):
        raise HTTPException(
            status_code=400,
            detail="Minimum longitude cannot exceed maximum longitude"
        )

    latitudes = pd.to_numeric(
        df[lat_column],
        errors="coerce"
    )

    longitudes = pd.to_numeric(
        df[lon_column],
        errors="coerce"
    )

    mask = latitudes.notna() & longitudes.notna()

    if lat_min is not None:
        mask &= latitudes >= lat_min

    if lat_max is not None:
        mask &= latitudes <= lat_max

    if lon_min is not None:
        mask &= longitudes >= lon_min

    if lon_max is not None:
        mask &= longitudes <= lon_max

    return df.loc[mask].copy()


# --------------------------------------------------
# CACHE MANAGEMENT
# --------------------------------------------------

def clear_dataset_cache():

    load_dataset.cache_clear()
