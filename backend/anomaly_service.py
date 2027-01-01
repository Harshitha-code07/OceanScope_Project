
import pandas as pd

from data_service import load_dataset


THRESHOLD = 3.5
VARIABLES = ["TEMP", "PSAL"]


def detect_argo_anomalies():

    df = load_dataset("argo_cleaned").copy()

    required = ["DEPTH_RANGE", "TEMP", "PSAL"]

    missing = [
        column for column in required
        if column not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Missing required columns: {missing}"
        )

    reasons = [[] for _ in range(len(df))]
    scores = {}

    for column in VARIABLES:

        values = pd.to_numeric(
            df[column], errors="coerce"
        )

        # Calculate median separately for each depth range
        median = df.assign(
            _value=values
        ).groupby("DEPTH_RANGE")["_value"].transform(
            "median"
        )

        # Calculate Median Absolute Deviation (MAD)
        mad = df.assign(
            _value=values
        ).groupby("DEPTH_RANGE")["_value"].transform(
            lambda group: (
                group - group.median()
            ).abs().median()
        )

        # Avoid division by zero
        valid_mad = mad.where(mad > 0)

        robust_z = (
            0.6745 * (values - median) / valid_mad
        )

        score_column = f"{column}_robust_z"

        df[score_column] = robust_z.round(4)

        scores[column] = robust_z

        # Flag observations exceeding threshold
        mask = robust_z.abs() > THRESHOLD

        for position in range(len(df)):
            if bool(mask.iloc[position]):
                reasons[position].append(
                    f"{column} is unusual within its "
                    f"depth range "
                    f"(Robust Z-score: "
                    f"{robust_z.iloc[position]:.2f})"
                )

    df["anomaly_reasons"] = reasons

    df["anomaly_count"] = [
        len(reason) for reason in reasons
    ]

    df["is_anomaly"] = df["anomaly_count"] > 0

    flagged = df[df["is_anomaly"]].copy()

    summary = {
        "method": "Depth-grouped Robust Z-score",
        "threshold": THRESHOLD,
        "grouping": "DEPTH_RANGE",
        "variables_analysed": VARIABLES,
        "total_measurements": int(len(df)),
        "total_anomalies": int(len(flagged)),
        "anomaly_percentage": round(
            len(flagged) / len(df) * 100, 2
        ) if len(df) else 0,
        "variable_anomaly_counts": {
            column: int(
                (scores[column].abs() > THRESHOLD).sum()
            )
            for column in VARIABLES
        },
        "depth_range_anomalies": {
            str(depth): int(group["is_anomaly"].sum())
            for depth, group in df.groupby("DEPTH_RANGE")
        }
    }

    return summary, flagged
