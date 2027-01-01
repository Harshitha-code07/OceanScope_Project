
import json
from datetime import date

import pandas as pd
from fastapi import FastAPI, HTTPException, Query

from unified_service import get_unified_anomaly_analysis
from anomaly_service import detect_argo_anomalies
from anomaly_service_v2 import (
    detect_argo_anomalies_v2,
    get_profile_anomaly_summary
)
from quality_service import analyze_argo_quality
from vertical_service import analyze_vertical_consistency
from evaluation_service import evaluate_detector
from comparison_service import compare_algorithms

from data_service import (
    load_dataset,
    to_records,
    paginate,
    filter_dates,
    filter_location
)


app = FastAPI(
    title="OceanScope API",
    description="Oceanographic Data Exploration and Anomaly Intelligence Platform",
    version="1.0.0"
)


# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def safe_records(df):
    """Convert DataFrame records into JSON-safe dictionaries."""

    return json.loads(
        df.to_json(orient="records", date_format="iso")
    )


# --------------------------------------------------
# HOME AND HEALTH
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to OceanScope!",
        "version": "1.0.0",
        "available_datasets": [
            "Argo",
            "Sea Surface Temperature",
            "Chlorophyll"
        ]
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "project": "OceanScope"
    }


# --------------------------------------------------
# OVERALL DASHBOARD SUMMARY
# --------------------------------------------------

@app.get("/api/summary")
def overall_summary():

    argo = load_dataset("argo_profiles")
    sst = load_dataset("sst")
    chlorophyll = load_dataset("chlorophyll")
    chl_time = load_dataset("chlorophyll_summary")

    return {
        "argo": {
            "total_profiles": len(argo),
            "total_floats": int(
                argo["PLATFORM_NUMBER"].nunique()
            )
        },

        "sst": {
            "total_observations": len(sst),
            "mean_temperature": round(
                float(sst["SST_C"].mean()), 3
            )
        },

        "chlorophyll": {
            "total_spatial_points": len(chlorophyll),
            "total_composites": len(chl_time),
            "mean_chlorophyll": round(
                float(chlorophyll["chlorophyll_a"].mean()), 4
            )
        }
    }


# --------------------------------------------------
# ARGO PROFILE APIS
# --------------------------------------------------

@app.get("/api/argo/profiles")
def get_argo_profiles(
    float_id: str | None = None,
    profile_date: date | None = None,
    limit: int = Query(20, ge=1, le=500),
    offset: int = Query(0, ge=0)
):

    df = load_dataset("argo_profiles")

    if float_id:

        df = df[
            df["PLATFORM_NUMBER"].astype(str) == float_id
        ]

    if profile_date:

        dates = pd.to_datetime(
            df["DATE"],
            errors="coerce"
        )

        df = df[
            dates.dt.date == profile_date
        ]

    return {
        "dataset": "Argo",
        **paginate(df, limit, offset)
    }


# --------------------------------------------------
# INDIVIDUAL ARGO PROFILE DETAIL
# --------------------------------------------------

@app.get(
    "/api/argo/profiles/{platform_number}/{cycle_number}/{direction}"
)
def get_argo_profile(
    platform_number: str,
    cycle_number: int,
    direction: str
):

    df = load_dataset("argo_cleaned")

    # Match platform, cycle and direction
    profile = df[
        (df["PLATFORM_NUMBER"].astype(str) == platform_number)
        &
        (
            pd.to_numeric(
                df["CYCLE_NUMBER"],
                errors="coerce"
            ) == cycle_number
        )
        &
        (
            df["DIRECTION"]
            .astype(str)
            .str.strip()
            .str.upper() == direction.strip().upper()
        )
    ].copy()

    if profile.empty:

        raise HTTPException(
            status_code=404,
            detail="Argo profile not found"
        )

    # Convert pressure into numeric values
    profile["PRES"] = pd.to_numeric(
        profile["PRES"],
        errors="coerce"
    )

    # Sort from lower pressure to higher pressure
    profile = profile.sort_values(
        by="PRES",
        ascending=True
    )

    # Extract profile metadata
    first = profile.iloc[0]

    latitude = first.get("LATITUDE")
    longitude = first.get("LONGITUDE")

    latitude = (
        float(latitude)
        if pd.notna(latitude)
        else None
    )

    longitude = (
        float(longitude)
        if pd.notna(longitude)
        else None
    )

    profile_date = first.get("TIME")

    if pd.notna(profile_date):
        profile_date = str(profile_date)
    else:
        profile_date = None

    # Convert measurements safely to JSON
    measurements = safe_records(profile)

    return {
        "platform_number": platform_number,
        "cycle_number": cycle_number,
        "direction": direction.upper(),
        "date": profile_date,
        "latitude": latitude,
        "longitude": longitude,
        "measurement_count": len(profile),
        "measurements": measurements
    }


@app.get("/api/argo/surface")
def get_argo_surface(
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0)
):

    df = load_dataset("argo_surface")

    return paginate(df, limit, offset)


@app.get("/api/argo/summary")
def argo_summary():

    profiles = load_dataset("argo_profiles")
    daily = load_dataset("argo_daily")
    floats = load_dataset("argo_floats")

    return {
        "total_profiles": len(profiles),
        "total_floats": len(floats),
        "daily_summary": to_records(daily)
    }


# --------------------------------------------------
# SEA SURFACE TEMPERATURE APIS
# --------------------------------------------------

@app.get("/api/sst/summary")
def sst_summary():

    df = load_dataset("sst_daily")

    return {
        "total_days": len(df),
        "daily_statistics": to_records(df)
    }


@app.get("/api/sst/data")
def get_sst_data(
    start_date: date | None = None,
    end_date: date | None = None,

    lat_min: float | None = None,
    lat_max: float | None = None,
    lon_min: float | None = None,
    lon_max: float | None = None,

    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0)
):

    df = load_dataset("sst")

    df = filter_dates(
        df,
        "time",
        start_date,
        end_date
    )

    df = filter_location(
        df,
        "latitude",
        "longitude",
        lat_min,
        lat_max,
        lon_min,
        lon_max
    )

    return {
        "dataset": "NOAA OISST",
        **paginate(df, limit, offset)
    }


@app.get("/api/sst/spatial")
def sst_spatial():

    df = load_dataset("sst_spatial")

    return paginate(df, 200, 0)


# --------------------------------------------------
# CHLOROPHYLL APIS
# --------------------------------------------------

@app.get("/api/chlorophyll/summary")
def chlorophyll_summary():

    spatial = load_dataset("chlorophyll")
    temporal = load_dataset("chlorophyll_summary")

    return {
        "total_spatial_points": len(spatial),

        "mean_chlorophyll": round(
            float(spatial["chlorophyll_a"].mean()), 4
        ),

        "eight_day_composites": to_records(temporal)
    }


@app.get("/api/chlorophyll/data")
def get_chlorophyll_data(

    lat_min: float | None = None,
    lat_max: float | None = None,
    lon_min: float | None = None,
    lon_max: float | None = None,

    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0)
):

    df = load_dataset("chlorophyll")

    df = filter_location(
        df,
        "lat",
        "lon",
        lat_min,
        lat_max,
        lon_min,
        lon_max
    )

    return {
        "dataset": "MODIS-Aqua Chlorophyll",
        **paginate(df, limit, offset)
    }


@app.get("/api/chlorophyll/composites")
def chlorophyll_composites():

    df = load_dataset("chlorophyll_summary")

    return {
        "total_composites": len(df),
        "composites": to_records(df)
    }


# --------------------------------------------------
# ARGO DATA QUALITY APIS
# --------------------------------------------------

@app.get("/api/quality/argo/summary")
def get_argo_quality_summary():

    summary, _ = analyze_argo_quality()

    return summary


@app.get("/api/quality/argo/flags")
def get_argo_quality_flags(
    limit: int = Query(default=50, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):

    _, flagged = analyze_argo_quality()

    total = len(flagged)

    selected = flagged.iloc[
        offset:offset + limit
    ]

    return {
        "total_flagged": total,
        "limit": limit,
        "offset": offset,
        "data": safe_records(selected)
    }


# --------------------------------------------------
# ARGO ANOMALY DETECTION - V1
# --------------------------------------------------

@app.get("/api/anomalies/argo/summary")
def get_argo_anomaly_summary():

    summary, _ = detect_argo_anomalies()

    return summary


@app.get("/api/anomalies/argo/records")
def get_argo_anomaly_records(
    limit: int = Query(default=50, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):

    _, flagged = detect_argo_anomalies()

    total = len(flagged)

    selected = flagged.iloc[
        offset:offset + limit
    ]

    return {
        "total_anomalies": total,
        "limit": limit,
        "offset": offset,
        "data": safe_records(selected)
    }


# --------------------------------------------------
# ARGO ANOMALY DETECTION - V2
# --------------------------------------------------

@app.get("/api/anomalies/argo/v2/summary")
def get_argo_anomalies_v2_summary():

    summary, _ = detect_argo_anomalies_v2()

    return summary


@app.get("/api/anomalies/argo/v2/profiles")
def get_argo_anomaly_profiles(
    limit: int = Query(default=20, ge=1, le=500),
    offset: int = Query(default=0, ge=0)
):

    profiles = get_profile_anomaly_summary()

    return {
        "total_profiles": len(profiles),

        "profiles_with_anomalies": int(
            profiles["has_anomalies"].sum()
        ),

        "profiles": safe_records(
            profiles.iloc[offset:offset + limit]
        )
    }


# --------------------------------------------------
# VERTICAL CONSISTENCY ANALYSIS
# --------------------------------------------------

@app.get("/api/analysis/argo/vertical")
def get_vertical_analysis():

    summary, flagged = analyze_vertical_consistency()

    return {
        "summary": summary,
        "flagged_records": safe_records(
            flagged.head(100)
        )
    }


# --------------------------------------------------
# UNIFIED ANOMALY INTELLIGENCE
# --------------------------------------------------

@app.get("/api/intelligence/argo/unified")
def get_unified_intelligence():

    summary, flagged = get_unified_anomaly_analysis()

    return {
        "summary": summary,
        "records": safe_records(
            flagged.head(100)
        )
    }


# --------------------------------------------------
# SYNTHETIC ANOMALY INJECTION EVALUATION
# --------------------------------------------------

@app.get("/api/evaluation/argo/injection")
def get_injection_evaluation():

    return evaluate_detector()


# --------------------------------------------------
# ALGORITHM COMPARISON
# --------------------------------------------------

@app.get("/api/analysis/argo/comparison")
def get_algorithm_comparison():

    return compare_algorithms()
