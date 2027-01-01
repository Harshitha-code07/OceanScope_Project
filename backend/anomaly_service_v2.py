
import pandas as pd
import numpy as np

from data_service import load_dataset


THRESHOLD = 3.5
MIN_GROUP_SIZE = 20
MAD_EPSILON = 1e-6

VARIABLES = ["TEMP", "PSAL"]


def calculate_robust_z(values):

    median = values.median()

    mad = (values - median).abs().median()

    # Avoid dividing by zero or an extremely small MAD
    if pd.isna(mad) or mad < MAD_EPSILON:
        return pd.Series(np.nan, index=values.index)

    return 0.6745 * (values - median) / mad


def detect_argo_anomalies_v2():

    df = load_dataset("argo_cleaned").copy()

    required = [
        "PLATFORM_NUMBER",
        "CYCLE_NUMBER",
        "DIRECTION",
        "REGION",
        "DEPTH_RANGE",
        "PRES",
        "TEMP",
        "PSAL"
    ]

    missing = [col for col in required if col not in df.columns]

    if missing:
        raise ValueError(f"Missing columns: {missing}")

    for col in ["TEMP", "PSAL", "PRES"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    df["TEMP_robust_z_v2"] = np.nan
    df["PSAL_robust_z_v2"] = np.nan

    # Compare observations within region and depth groups
    for variable in VARIABLES:

        score_column = f"{variable}_robust_z_v2"

        for _, group in df.groupby(["REGION", "DEPTH_RANGE"]):

            if len(group) < MIN_GROUP_SIZE:
                continue

            scores = calculate_robust_z(group[variable])

            df.loc[group.index, score_column] = scores

    # Identify statistical candidates
    temp_flag = df["TEMP_robust_z_v2"].abs() > THRESHOLD
    psal_flag = df["PSAL_robust_z_v2"].abs() > THRESHOLD

    df["is_anomaly_v2"] = temp_flag | psal_flag

    # Explain the statistical flags
    df["anomaly_reasons_v2"] = ""

    df.loc[temp_flag, "anomaly_reasons_v2"] += "Unusual temperature; "
    df.loc[psal_flag, "anomaly_reasons_v2"] += "Unusual salinity; "

    flagged = df[df["is_anomaly_v2"]].copy()

    summary = {
        "method": "Regional and depth-grouped Robust Z-score",
        "threshold": THRESHOLD,
        "minimum_group_size": MIN_GROUP_SIZE,
        "total_measurements": len(df),
        "total_anomalies": len(flagged),
        "anomaly_percentage": round(
            len(flagged) / len(df) * 100, 2
        ),
        "variable_anomaly_counts": {
            "TEMP": int(temp_flag.sum()),
            "PSAL": int(psal_flag.sum())
        },
        "unscored_measurements": int(
            df["TEMP_robust_z_v2"].isna().sum()
        )
    }

    return summary, flagged

def get_profile_anomaly_summary():

    _, flagged = detect_argo_anomalies_v2()

    df = load_dataset("argo_cleaned").copy()

    keys = ["PLATFORM_NUMBER", "CYCLE_NUMBER", "DIRECTION"]

    # Total measurements in every profile
    total = (
        df.groupby(keys)
        .size()
        .reset_index(name="total_measurements")
    )

    # Number of flagged measurements
    counts = (
        flagged.groupby(keys)
        .agg(
            flagged_measurements=("is_anomaly_v2", "sum"),
            temperature_flags=(
                "TEMP_robust_z_v2",
                lambda x: x.abs().gt(THRESHOLD).sum()
            ),
            salinity_flags=(
                "PSAL_robust_z_v2",
                lambda x: x.abs().gt(THRESHOLD).sum()
            )
        )
        .reset_index()
    )

    result = total.merge(counts, on=keys, how="left")

    result["flagged_measurements"] = (
        result["flagged_measurements"].fillna(0).astype(int)
    )

    result["temperature_flags"] = (
        result["temperature_flags"].fillna(0).astype(int)
    )

    result["salinity_flags"] = (
        result["salinity_flags"].fillna(0).astype(int)
    )

    result["anomaly_percentage"] = (
        result["flagged_measurements"]
        / result["total_measurements"] * 100
    ).round(2)

    result["has_anomalies"] = (
        result["flagged_measurements"] > 0
    )

    result = result.sort_values(
        "anomaly_percentage",
        ascending=False
    )

    return result
