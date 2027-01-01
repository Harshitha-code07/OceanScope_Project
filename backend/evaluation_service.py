
import numpy as np
import pandas as pd

from data_service import load_dataset

THRESHOLD = 3.5
INJECTION_RATE = 0.015
RANDOM_SEED = 42


def evaluate_detector():

    # Keep the original dataset untouched
    original = load_dataset("argo_cleaned").copy()
    df = original.copy()

    rng = np.random.default_rng(RANDOM_SEED)

    variables = {
        "TEMP": 4.0,
        "PSAL": 1.0
    }

    group_columns = ["REGION", "DEPTH_RANGE"]

    # Store reference statistics from original data
    references = {}

    for variable in variables:
        references[variable] = {}

        for key, group in original.groupby(group_columns):
            values = pd.to_numeric(group[variable], errors="coerce").dropna()

            if len(values) < 20:
                continue

            median = values.median()
            mad = (values - median).abs().median()

            if pd.isna(mad) or mad < 1e-6:
                continue

            references[variable][key] = (median, mad)

    results = {}

    for variable, shift in variables.items():

        truth = pd.Series(False, index=df.index)

        eligible = df.index[
            df[group_columns].apply(
                lambda row: tuple(row) in references[variable],
                axis=1
            )
        ]

        injection_count = max(1, int(len(eligible) * INJECTION_RATE))

        selected = rng.choice(
            eligible.to_numpy(),
            size=min(injection_count, len(eligible)),
            replace=False
        )

        # Inject artificial changes into the copy only
        df.loc[selected, variable] = (
            pd.to_numeric(df.loc[selected, variable], errors="coerce")
            + shift
        )

        truth.loc[selected] = True

        # Apply the detector using original reference statistics
        detected = pd.Series(False, index=df.index)

        for key, group in df.groupby(group_columns):

            if key not in references[variable]:
                continue

            median, mad = references[variable][key]

            values = pd.to_numeric(group[variable], errors="coerce")

            scores = 0.6745 * (values - median) / mad

            detected.loc[group.index] = scores.abs() > THRESHOLD

        tp = int((detected & truth).sum())
        fp = int((detected & ~truth).sum())
        fn = int((~detected & truth).sum())
        tn = int((~detected & ~truth).sum())

        precision = tp / (tp + fp) if tp + fp else 0
        recall = tp / (tp + fn) if tp + fn else 0

        f1 = (
            2 * precision * recall / (precision + recall)
            if precision + recall else 0
        )

        fpr = fp / (fp + tn) if fp + tn else 0

        results[variable] = {
            "injected_records": int(truth.sum()),
            "detected_records": int(detected.sum()),
            "true_positives": tp,
            "false_positives": fp,
            "false_negatives": fn,
            "true_negatives": tn,
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1_score": round(f1, 4),
            "false_positive_rate": round(fpr, 4)
        }

    return {
        "experiment": "Controlled synthetic anomaly injection",
        "injection_rate": INJECTION_RATE,
        "threshold": THRESHOLD,
        "random_seed": RANDOM_SEED,
        "original_dataset_modified": False,
        "results": results,
        "warning": (
            "Synthetic shifts test detection of these specific artificial "
            "changes. They do not establish performance on all real "
            "oceanographic anomalies."
        )
    }
