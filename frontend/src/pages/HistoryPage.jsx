import { useState, useMemo } from "react";
import { FlagIcon, SearchIcon, InboxIcon, ArrowRightIcon, CloseIcon } from "../components/Icons";
import AnalysisResult from "../components/AnalysisResult";

function formatDate(iso) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function HistoryPage({ history, onToggleFeedback, onNavigate, feedbackLoadingId }) {
    const [filter, setFilter] = useState("all"); // "all" | "spam" | "safe" | "flagged"
    const [query, setQuery] = useState("");
    const [selectedItem, setSelectedItem] = useState(null);

    const filteredItems = useMemo(() => {
        const q = query.trim().toLowerCase();
        return (history || []).filter((item) => {
            const isSpam = String(item.prediction).toUpperCase() === "SPAM";
            const isFlagged = item.feedback === "wrong_result";

            if (filter === "spam" && !isSpam) return false;
            if (filter === "safe" && isSpam) return false;
            if (filter === "flagged" && !isFlagged) return false;

            if (q) {
                const hay = `${item.subject || ""} ${item.sender || ""}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [history, filter, query]);

    const total = (history || []).length;

    return (
        <div className="page-stack fade-in">
            <div className="page-intro">
                <h1 className="page-hero-title">Recent History</h1>
                <p className="page-hero-subtitle">
                    Review emails you have checked before. Spot an incorrect verdict? Mark it with &ldquo;Wrong Result?&rdquo; so it is recorded.
                </p>
            </div>

            {total === 0 ? (
                <section className="card empty-history-card">
                    <div className="empty-history-icon">
                        <InboxIcon size={28} />
                    </div>
                    <h2>No emails analyzed yet</h2>
                    <p>
                        Every email you analyze is saved in your local database so you can review past results and report mistakes anytime.
                    </p>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onNavigate("/checker")}
                    >
                        <span>Analyze Your First Email</span>
                        <ArrowRightIcon size={16} />
                    </button>
                </section>
            ) : (
                <section className="card history-card">
                    <div className="history-toolbar">
                        <div className="segmented-control" role="tablist" aria-label="Filter history">
                            {[
                                { id: "all", label: "All" },
                                { id: "spam", label: "Spam" },
                                { id: "safe", label: "Safe" },
                                { id: "flagged", label: "Flagged" },
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    className={`seg-btn ${filter === tab.id ? "active" : ""}`}
                                    onClick={() => setFilter(tab.id)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="search-field">
                            <span className="search-icon">
                                <SearchIcon size={15} />
                            </span>
                            <input
                                type="search"
                                placeholder="Search subject or sender..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                aria-label="Search history"
                            />
                        </div>
                    </div>

                    {filteredItems.length === 0 ? (
                        <div className="table-empty-inline">
                            No emails match your current search or filter.
                        </div>
                    ) : (
                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Email Subject</th>
                                        <th>Sender</th>
                                        <th>Classification</th>
                                        <th>Spam Probability</th>
                                        <th>Date Checked</th>
                                        <th>Feedback</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredItems.map((item) => {
                                        const isSpam = String(item.prediction).toUpperCase() === "SPAM";
                                        const isFlagged = item.feedback === "wrong_result";
                                        const isBusy = feedbackLoadingId === item.id;
                                        return (
                                            <tr key={item.id} className={isFlagged ? "row-flagged" : ""}>
                                                <td className="cell-subject">
                                                    <button
                                                        type="button"
                                                        className="row-subject-btn"
                                                        onClick={() => setSelectedItem(item)}
                                                        title="View analysis details"
                                                    >
                                                        {item.subject || "(No subject)"}
                                                    </button>
                                                </td>
                                                <td className="cell-muted">{item.sender || "—"}</td>
                                                <td>
                                                    <span className={`status-badge ${isSpam ? "spam" : "safe"}`}>
                                                        {isSpam ? "Spam" : "Safe"}
                                                    </span>
                                                </td>
                                                <td className="cell-num">
                                                    {Number(item.spam_probability).toFixed(1)}%
                                                </td>
                                                <td className="cell-muted cell-date">
                                                    {formatDate(item.checked_at)}
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className={`feedback-btn ${isFlagged ? "flagged" : ""}`}
                                                        onClick={() => onToggleFeedback(item)}
                                                        disabled={isBusy}
                                                        title={isFlagged ? "Click to undo report" : "Report an incorrect classification"}
                                                    >
                                                        <FlagIcon size={13} />
                                                        <span>{isFlagged ? "Reported Wrong" : "Wrong Result?"}</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {selectedItem && (
                <div
                    className="modal-backdrop"
                    onClick={() => setSelectedItem(null)}
                    role="dialog"
                    aria-modal="true"
                    aria-label="Saved analysis details"
                >
                    <div
                        className="modal-panel"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <div>
                                <span className="result-eyebrow">Saved Analysis</span>
                                <h3>{selectedItem.subject || "(No subject)"}</h3>
                                <p className="muted-text">
                                    From: {selectedItem.sender || "Unknown sender"} &middot; {formatDate(selectedItem.checked_at)}
                                </p>
                            </div>
                            <button
                                type="button"
                                className="icon-close-btn"
                                onClick={() => setSelectedItem(null)}
                                aria-label="Close details"
                            >
                                <CloseIcon size={18} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <AnalysisResult result={selectedItem} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default HistoryPage;

