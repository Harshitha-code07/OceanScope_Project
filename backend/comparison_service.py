
from anomaly_service import detect_argo_anomalies
from anomaly_service_v2 import detect_argo_anomalies_v2
from vertical_service import analyze_vertical_consistency
from evaluation_service import evaluate_detector


def compare_algorithms():

    # Run all four analyses
    v1_summary, v1_flags = detect_argo_anomalies()
    v2_summary, v2_flags = detect_argo_anomalies_v2()
    vertical_summary, vertical_flags = analyze_vertical_consistency()
    evaluation = evaluate_detector()

    return {
        "comparison": [
            {
                "algorithm": "V1 Robust Z-score",
                "method": v1_summary["method"],
                "anomalies": int(len(v1_flags))
            },
            {
                "algorithm": "V2 Regional Robust Z-score",
                "method": v2_summary["method"],
                "anomalies": int(len(v2_flags))
            },
            {
                "algorithm": "Vertical Gradient Analysis",
                "method": vertical_summary["method"],
                "anomalies": int(len(vertical_flags))
            }
        ],
        "evaluation": evaluation,
        "interpretation": (
            "Anomaly counts are screening outputs, not accuracy rankings. "
            "Use controlled evaluation metrics to assess detection performance."
        )
    }
