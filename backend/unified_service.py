
import pandas as pd

from data_service import load_dataset
from anomaly_service_v2 import detect_argo_anomalies_v2
from vertical_service import analyze_vertical_consistency


def get_unified_anomaly_analysis():

    df = load_dataset("argo_cleaned").copy()

    # Run the two independent anomaly detectors
    statistical_summary, statistical_flags = detect_argo_anomalies_v2()
    vertical_summary, vertical_flags = analyze_vertical_consistency()

    # Use original dataframe indices to identify flagged measurements
    df["statistical_candidate"] = df.index.isin(statistical_flags.index)
    df["vertical_candidate"] = df.index.isin(vertical_flags.index)

    # Independent basic quality checks
    qc_columns = ["PRES_QC", "TEMP_QC", "PSAL_QC"]

    df["quality_candidate"] = False

    for col in qc_columns:
        if col in df.columns:
            df["quality_candidate"] |= df[col].astype(str).isin(["3", "4"])

    for col in ["PRES", "TEMP", "PSAL"]:
        values = pd.to_numeric(df[col], errors="coerce")
        df["quality_candidate"] |= values.isna()

    df["quality_candidate"] |= (
        (df["PRES"] < 0) |
        (df["TEMP"] < -2.5) |
        (df["TEMP"] > 40) |
        (df["PSAL"] < 0) |
        (df["PSAL"] > 42)
    )

    # Combined investigation status
    df["investigate"] = (
        df["statistical_candidate"] |
        df["vertical_candidate"] |
        df["quality_candidate"]
    )

    def explain(row):
        reasons = []

        if row["statistical_candidate"]:
            reasons.append("Statistical outlier")

        if row["vertical_candidate"]:
            reasons.append("Unusual vertical gradient")

        if row["quality_candidate"]:
            reasons.append("Measurement quality concern")

        return reasons

    df["explanation"] = df.apply(explain, axis=1)

    flagged = df[df["investigate"]].copy()

    summary = {
        "total_measurements": int(len(df)),
        "statistical_candidates": int(df["statistical_candidate"].sum()),
        "vertical_candidates": int(df["vertical_candidate"].sum()),
        "quality_candidates": int(df["quality_candidate"].sum()),
        "total_unique_candidates": int(len(flagged)),
        "method": "Combined statistical, vertical and quality screening",
        "interpretation": (
            "Candidates require scientific investigation; "
            "they are not automatically erroneous measurements."
        )
    }

    return summary, flagged
