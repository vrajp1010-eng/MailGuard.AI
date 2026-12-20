function RiskMeter({ probability = 0 }) {
    const numericProb = Math.min(100, Math.max(0, Number(probability) || 0));

    let riskLevel = "Safe & Clean";
    let riskColor = "#10b981"; // Emerald
    let riskBg = "rgba(16, 185, 129, 0.12)";
    let riskBorder = "#a7f3d0";
    let advice = "This email exhibits typical patterns of legitimate correspondence.";

    if (numericProb >= 75) {
        riskLevel = "Critical Spam Threat";
        riskColor = "#ef4444"; // Red
        riskBg = "rgba(239, 68, 68, 0.12)";
        riskBorder = "#fecaca";
        advice = "High probability of deceptive, phishing, or malicious spam content.";
    } else if (numericProb >= 40) {
        riskLevel = "Suspicious / Moderate Risk";
        riskColor = "#f59e0b"; // Amber
        riskBg = "rgba(245, 158, 11, 0.12)";
        riskBorder = "#fde68a";
        advice = "Caution advised. Several spam-associated indicators were detected.";
    }

    return (
        <div className="risk-meter-wrapper">
            <div className="risk-meter-header">
                <div className="risk-badge-group">
                    <span className="risk-caption">THREAT ASSESSMENT</span>
                    <span
                        className="risk-badge"
                        style={{
                            color: riskColor,
                            backgroundColor: riskBg,
                            borderColor: riskBorder
                        }}
                    >
                        <span className="pulse-indicator" style={{ backgroundColor: riskColor }}></span>
                        {riskLevel}
                    </span>
                </div>
                <div className="risk-score-display">
                    <span className="risk-number" style={{ color: riskColor }}>
                        {numericProb.toFixed(1)}%
                    </span>
                    <span className="risk-sub">spam confidence</span>
                </div>
            </div>

            <div className="risk-track-container">
                <div className="risk-track">
                    <div
                        className="risk-fill"
                        style={{
                            width: `${numericProb}%`,
                            background: `linear-gradient(90deg, #10b981 0%, #f59e0b 55%, #ef4444 100%)`
                        }}
                    />
                </div>
                <div
                    className="risk-indicator-pin"
                    style={{ left: `${Math.min(98, Math.max(2, numericProb))}%` }}
                />
            </div>

            <div className="risk-benchmarks">
                <span className={numericProb < 40 ? "benchmark active" : "benchmark"}>
                    0% Safe (Ham)
                </span>
                <span className={numericProb >= 40 && numericProb < 75 ? "benchmark active" : "benchmark"}>
                    50% Threshold
                </span>
                <span className={numericProb >= 75 ? "benchmark active" : "benchmark"}>
                    100% Definite Spam
                </span>
            </div>

            <p className="risk-advice">{advice}</p>
        </div>
    );
}

export default RiskMeter;
