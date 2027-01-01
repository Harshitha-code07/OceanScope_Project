
import pandas as pd

from data_service import load_dataset


def analyze_argo_quality():

    # Load the original Argo measurements
    df = load_dataset("argo_cleaned").copy()

    required_columns = [
        "PLATFORM_NUMBER",
        "CYCLE_NUMBER",
        "DIRECTION",
        "PRES",
        "TEMP",
        "PSAL"
    ]

    missing_columns = [
        col for col in required_columns if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    # Store explanations for each measurement
    reasons = [[] for _ in range(len(df))]

    def add_reason(mask, message):
        positions = mask.fillna(False).to_numpy()

        for i, matched in enumerate(positions):
            if matched:
                reasons[i].append(message)

    # 1. Missing measurement checks
    for column in ["PRES", "TEMP", "PSAL"]:

        values = pd.to_numeric(df[column], errors="coerce")

        add_reason(
            values.isna(),
            f"Missing or invalid {column} value"
        )

    # 2. Duplicate measurement checks
    duplicate_columns = [
        "PLATFORM_NUMBER",
        "CYCLE_NUMBER",
        "DIRECTION",
        "PRES"
    ]

    duplicates = df.duplicated(
        subset=duplicate_columns,
        keep=False
    )

    add_reason(
        duplicates,
        "Duplicate float-cycle-direction-pressure record"
    )

    # 3. Existing Argo QC flags
    qc_columns = [
        "PRES_QC",
        "TEMP_QC",
        "PSAL_QC"
    ]

    qc_counts = {}

    for column in qc_columns:

        if column not in df.columns:
            continue

        qc = (
            df[column]
            .astype("string")
            .str.strip()
            .str.replace(r"\.0$", "", regex=True)
        )

        qc_counts[column] = {
            str(key): int(value)
            for key, value in qc.value_counts(
                dropna=False
            ).items()
        }

        bad_qc = qc.isin(["3", "4"])

        add_reason(
            bad_qc,
            f"{column} indicates questionable or bad data"
        )

    # 4. Broad physical plausibility checks
    pressure = pd.to_numeric(df["PRES"], errors="coerce")
    temperature = pd.to_numeric(df["TEMP"], errors="coerce")
    salinity = pd.to_numeric(df["PSAL"], errors="coerce")

    add_reason(
        pressure < 0,
        "Negative pressure measurement"
    )

    add_reason(
        (temperature < -2.5) | (temperature > 40),
        "Temperature outside broad plausibility range"
    )

    add_reason(
        (salinity < 0) | (salinity > 42),
        "Salinity outside broad plausibility range"
    )

    # 5. Attach explanations without changing source values
    df["quality_flags"] = reasons

    df["number_of_issues"] = [
        len(items) for items in reasons
    ]

    df["is_flagged"] = df["number_of_issues"] > 0

    flagged = df[df["is_flagged"]].copy()

    # 6. Generate summary
    summary = {
        "total_measurements": int(len(df)),
        "flagged_measurements": int(len(flagged)),
        "unflagged_measurements": int(
            len(df) - len(flagged)
        ),
        "flagged_percentage": round(
            len(flagged) / len(df) * 100, 2
        ) if len(df) else 0,
        "missing_values": {
            column: int(
                pd.to_numeric(
                    df[column], errors="coerce"
                ).isna().sum()
            )
            for column in ["PRES", "TEMP", "PSAL"]
        },
        "duplicate_records": int(duplicates.sum()),
        "qc_flag_distribution": qc_counts,
        "issue_counts": {
            "missing_or_invalid": sum(
                "Missing or invalid" in reason
                for row in reasons for reason in row
            ),
            "duplicates": int(duplicates.sum()),
            "bad_or_questionable_qc": sum(
                "questionable or bad data" in reason
                for row in reasons for reason in row
            ),
            "physical_range": sum(
                "plausibility range" in reason
                or "Negative pressure" in reason
                for row in reasons for reason in row
            )
        }
    }

    return summary, flagged
