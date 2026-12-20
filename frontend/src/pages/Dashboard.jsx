import MessageChecker from "../components/MessageChecker";
import AnalysisResult from "../components/AnalysisResult";
import AnalyticsCharts from "../components/AnalyticsCharts";
import {
    MailCheckIcon,
    AlertTriangleIcon,
    CheckCircleIcon,
    TargetIcon,
    ArrowRightIcon,
} from "../components/Icons";

function formatShortDate(iso) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function Dashboard({
    stats,
    history,
    latestResult,
    loading,
    error,
    onCheckEmail,
    onClearResult,
    onNavigate,
}) {
    const historyStats = stats?.history || {
        total_checked: 0,
        spam_count: 0,
        safe_count: 0,
        spam_percentage: 0,
        safe_percentage: 0,
    };
    const modelAccuracy = stats?.model?.accuracy;
    const recentItems = (history || []).slice(0, 5);

    return (
        <div className="page-stack fade-in">
            {/* A. Welcome Section */}
            <section className="welcome-banner">
                <div>
                    <h1 className="welcome-title">Welcome to MailGuard.AI</h1>
                    <p className="welcome-desc">
                        Check your emails for spam in seconds. Discover suspicious messages before you trust them.
                    </p>
                </div>
                <div className="welcome-tagline-badge">
                    Know What&apos;s Safe. Avoid What&apos;s Spam.
                </div>
            </section>

            {/* B. Quick Summary Cards */}
            <section className="kpi-grid" aria-label="Quick summary">
                <div className="card kpi-card">
                    <div className="kpi-top">
                        <span className="kpi-label">Total Checked</span>
                        <span className="kpi-icon neutral">
                            <MailCheckIcon size={17} />
                        </span>
                    </div>
                    <strong className="kpi-value">{historyStats.total_checked}</strong>
                    <span className="kpi-meta">
                        {historyStats.total_checked === 0
                            ? "No emails checked yet"
                            : "Analyzed in your history"}
                    </span>
                </div>

                <div className="card kpi-card">
                    <div className="kpi-top">
                        <span className="kpi-label">Spam Detected</span>
                        <span className="kpi-icon spam">
                            <AlertTriangleIcon size={17} />
                        </span>
                    </div>
                    <strong className="kpi-value text-spam">{historyStats.spam_count}</strong>
                    <span className="kpi-meta">
                        {historyStats.total_checked === 0
                            ? "0% of checked emails"
                            : `${historyStats.spam_percentage}% of checked emails`}
                    </span>
                </div>

                <div className="card kpi-card">
                    <div className="kpi-top">
                        <span className="kpi-label">Safe Emails</span>
                        <span className="kpi-icon safe">
                            <CheckCircleIcon size={17} />
                        </span>
                    </div>
                    <strong className="kpi-value text-safe">{historyStats.safe_count}</strong>
                    <span className="kpi-meta">
                        {historyStats.total_checked === 0
                            ? "0% of checked emails"
                            : `${historyStats.safe_percentage}% of checked emails`}
                    </span>
                </div>

                <div className="card kpi-card">
                    <div className="kpi-top">
                        <span className="kpi-label">Model Accuracy</span>
                        <span className="kpi-icon navy">
                            <TargetIcon size={17} />
                        </span>
                    </div>
                    <strong className="kpi-value">
                        {modelAccuracy !== undefined && modelAccuracy !== null
                            ? `${modelAccuracy}%`
                            : "—"}
                    </strong>
                    <span className="kpi-meta">
                        Validation test accuracy, not per-email certainty
                    </span>
                </div>
            </section>

            {/* C. Message Checker — Highest Priority */}
            <MessageChecker
                onCheck={onCheckEmail}
                loading={loading}
                error={error}
                onClearResult={onClearResult}
            />

            {/* D. Analysis Result (shown directly below after check) */}
            {latestResult && <AnalysisResult result={latestResult} />}

            {/* Simple Visual Analytics */}
            <AnalyticsCharts stats={stats} />

            {/* Recent Activity Preview (Image 1 inspired) */}
            <section className="card recent-card">
                <div className="card-header row-between">
                    <div>
                        <h2 className="card-title">Recent Checks</h2>
                        <p className="card-subtitle">Your latest analyzed messages</p>
                    </div>
                    <button
                        type="button"
                        className="text-link-btn"
                        onClick={() => onNavigate("/history")}
                    >
                        <span>View all history</span>
                        <ArrowRightIcon size={15} />
                    </button>
                </div>

                {recentItems.length === 0 ? (
                    <div className="table-empty-inline">
                        No emails checked yet. Use the Message Checker above to analyze your first email.
                    </div>
                ) : (
                    <div className="table-scroll">
                        <table className="data-table compact">
                            <thead>
                                <tr>
                                    <th>Email Subject</th>
                                    <th>Sender</th>
                                    <th>Classification</th>
                                    <th>Spam Probability</th>
                                    <th>Date Checked</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentItems.map((item) => {
                                    const isSpam = String(item.prediction).toUpperCase() === "SPAM";
                                    return (
                                        <tr key={item.id}>
                                            <td className="cell-subject">
                                                {item.subject || "(No subject)"}
                                            </td>
                                            <td className="cell-muted">
                                                {item.sender || "—"}
                                            </td>
                                            <td>
                                                <span className={`status-badge ${isSpam ? "spam" : "safe"}`}>
                                                    {isSpam ? "Spam" : "Safe"}
                                                </span>
                                            </td>
                                            <td className="cell-num">
                                                {Number(item.spam_probability).toFixed(1)}%
                                            </td>
                                            <td className="cell-muted">
                                                {formatShortDate(item.checked_at)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Dashboard;

