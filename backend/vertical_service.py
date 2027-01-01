
import pandas as pd
import numpy as np

from data_service import load_dataset


PROFILE_KEYS = [
    "PLATFORM_NUMBER",
    "CYCLE_NUMBER",
    "DIRECTION"
]


def analyze_vertical_consistency():

    df = load_dataset("argo_cleaned").copy()

    for col in ["PRES", "TEMP", "PSAL"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    df = df.dropna(subset=PROFILE_KEYS + ["PRES", "TEMP", "PSAL"])

    df = df.sort_values(PROFILE_KEYS + ["PRES"]).copy()

    # Calculate changes between consecutive measurements
    grouped = df.groupby(PROFILE_KEYS)

    df["pressure_difference"] = grouped["PRES"].diff()
    df["temperature_difference"] = grouped["TEMP"].diff()
    df["salinity_difference"] = grouped["PSAL"].diff()

    # Calculate vertical gradients
    valid_pressure = df["pressure_difference"] > 0

    df["temperature_gradient"] = np.where(
        valid_pressure,
        df["temperature_difference"] / df["pressure_difference"],
        np.nan
    )

    df["salinity_gradient"] = np.where(
        valid_pressure,
        df["salinity_difference"] / df["pressure_difference"],
        np.nan
    )

    # Calculate robust thresholds from the dataset
    results = {}

    for variable in ["temperature_gradient", "salinity_gradient"]:

        values = df[variable].dropna()

        median = values.median()
        mad = (values - median).abs().median()

        if pd.isna(mad) or mad < 1e-8:
            df[f"{variable}_score"] = np.nan
            df[f"{variable}_flag"] = False
            results[variable] = {
                "median": float(median),
                "mad": None if pd.isna(mad) else float(mad),
                "usable": False
            }
            continue

        score = 0.6745 * (df[variable] - median) / mad

        df[f"{variable}_score"] = score
        df[f"{variable}_flag"] = score.abs() > 3.5

        results[variable] = {
            "median": float(median),
            "mad": float(mad),
            "usable": True
        }

    df["vertical_anomaly"] = (
        df["temperature_gradient_flag"]
        | df["salinity_gradient_flag"]
    )

    flagged = df[df["vertical_anomaly"]].copy()

    summary = {
        "method": "Vertical gradient Robust Z-score",
        "total_measurements": len(df),
        "vertical_anomalies": len(flagged),
        "temperature_gradient_flags": int(
            df["temperature_gradient_flag"].sum()
        ),
        "salinity_gradient_flags": int(
            df["salinity_gradient_flag"].sum()
        ),
        "statistics": results
    }

    return summary, flagged
