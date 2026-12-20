import { useState } from "react";
import { InboxIcon } from "./Icons";

function DonutChart({ spamCount, safeCount }) {
    const total = spamCount + safeCount;
    const size = 168;
    const strokeWidth = 22;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    if (total === 0) {
        return (
            <div className="chart-empty-state">
                <div className="empty-ring" aria-hidden="true" />
                <p className="chart-empty-title">No emails analyzed yet</p>
                <p className="chart-empty-sub">
                    Check an email above to see your real spam vs safe breakdown.
                </p>
            </div>
        );
    }

    const spamFraction = spamCount / total;
    const safeFraction = safeCount / total;
    const spamLength = spamFraction * circumference;
    const safeLength = safeFraction * circumference;
    const spamPct = Math.round(spamFraction * 100);
    const safePct = 100 - spamPct;

    return (
        <div className="donut-layout">
            <div className="donut-svg-wrap">
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Spam ${spamPct}%, Safe ${safePct}%`}>
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke="#f1f5f9"
                        strokeWidth={strokeWidth}
                    />
                    {safeCount > 0 && (
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="#16a34a"
                            strokeWidth={strokeWidth}
                            strokeDasharray={`${safeLength} ${circumference}`}
                            strokeDashoffset={0}
                            transform={`rotate(-90 ${size / 2} ${size / 2})`}
                            className="donut-segment"
                        />
                    )}
                    {spamCount > 0 && (
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="#dc2626"
                            strokeWidth={strokeWidth}
                            strokeDasharray={`${spamLength} ${circumference}`}
                            strokeDashoffset={-safeLength}
                            transform={`rotate(-90 ${size / 2} ${size / 2})`}
                            className="donut-segment"
                        />
                    )}
                </svg>
                <div className="donut-center">
                    <strong className="donut-total">{total}</strong>
                    <span className="donut-label">Checked</span>
                </div>
            </div>

            <div className="donut-legend">
                <div className="donut-legend-row">
                    <div className="donut-legend-left">
                        <span className="legend-dot spam" />
                        <span>Spam</span>
                    </div>
                    <div className="donut-legend-right">
                        <strong>{spamCount}</strong>
                        <span className="muted-pct">{spamPct}%</span>
                    </div>
                </div>
                <div className="donut-legend-row">
                    <div className="donut-legend-left">
                        <span className="legend-dot safe" />
                        <span>Safe</span>
                    </div>
                    <div className="donut-legend-right">
                        <strong>{safeCount}</strong>
                        <span className="muted-pct">{safePct}%</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CommonSpamWordsChart({ words, sourceLabel }) {
    if (!words || words.length === 0) {
        return (
            <div className="chart-empty-state compact">
                <InboxIcon size={22} />
                <p className="chart-empty-title">No word data available</p>
                <p className="chart-empty-sub">
                    Common spam words will appear once spam data is loaded.
                </p>
            </div>
        );
    }

    const maxCount = Math.max(...words.map((w) => w.count), 1);

    return (
        <div className="bar-chart-wrap">
            <div className="bar-list">
                {words.map((item) => {
                    const widthPct = Math.max(8, (item.count / maxCount) * 100);
                    return (
                        <div className="bar-row" key={item.word}>
                            <span className="bar-label">{item.word}</span>
                            <div className="bar-track">
                                <div
                                    className="bar-fill"
                                    style={{ width: `${widthPct}%` }}
                                />
                            </div>
                            <span className="bar-value">{item.count}</span>
                        </div>
                    );
                })}
            </div>
            <p className="chart-source-note">{sourceLabel}</p>
        </div>
    );
}

function AnalyticsCharts({ stats }) {
    const [wordSource, setWordSource] = useState("dataset"); // "dataset" | "checked"
    const [summarySource, setSummarySource] = useState("validation"); // "validation" | "feedback"

    const history = stats?.history || {
        total_checked: 0,
        spam_count: 0,
        safe_count: 0,
        analyzed_spam_words: [],
        user_confusion: { has_feedback: false, wrong_reports: 0, missed_spam: 0, false_spam: 0 },
    };
    const model = stats?.model || null;

    const hasCheckedWords = history.analyzed_spam_words && history.analyzed_spam_words.length > 0;
    const activeWords =
        wordSource === "checked" && hasCheckedWords
            ? history.analyzed_spam_words
            : model?.dataset_spam_words || [];

    const activeWordSourceNote =
        wordSource === "checked" && hasCheckedWords
            ? "Count of times each word signaled spam in your analyzed emails."
            : model?.dataset_spam_count
            ? `From ${model.dataset_spam_count} labeled spam emails in the training dataset (emails containing word).`
            : "Connect to backend to load real word counts.";

    const cm = model?.confusion_matrix || null;
    const userFb = history.user_confusion || { has_feedback: false, wrong_reports: 0, missed_spam: 0, false_spam: 0 };

    return (
        <section className="analytics-section" aria-labelledby="analytics-heading">
            <div className="section-heading-row">
                <div>
                    <h2 id="analytics-heading" className="section-title">Visual Analytics</h2>
                    <p className="section-subtitle">
                        Simple charts built strictly from your checked emails and the model&apos;s real dataset evaluation.
                    </p>
                </div>
            </div>

            <div className="analytics-grid">
                {/* A. Spam vs Safe Distribution */}
                <div className="card chart-card">
                    <div className="card-header-compact">
                        <h3>Spam vs Safe Distribution</h3>
                        <p>Proportion of emails you have analyzed</p>
                    </div>
                    <DonutChart
                        spamCount={history.spam_count}
                        safeCount={history.safe_count}
                    />
                </div>

                {/* B. Most Common Spam Words */}
                <div className="card chart-card">
                    <div className="card-header-compact row-between">
                        <div>
                            <h3>Most Common Spam Words</h3>
                            <p>Real frequency from spam messages</p>
                        </div>
                        {hasCheckedWords && (
                            <div className="segmented-control" role="tablist" aria-label="Word data source">
                                <button
                                    type="button"
                                    className={`seg-btn ${wordSource === "dataset" ? "active" : ""}`}
                                    onClick={() => setWordSource("dataset")}
                                >
                                    Dataset
                                </button>
                                <button
                                    type="button"
                                    className={`seg-btn ${wordSource === "checked" ? "active" : ""}`}
                                    onClick={() => setWordSource("checked")}
                                >
                                    Yours
                                </button>
                            </div>
                        )}
                    </div>
                    <CommonSpamWordsChart
                        words={activeWords}
                        sourceLabel={activeWordSourceNote}
                    />
                </div>
            </div>

            {/* C. Classification Summary */}
            <div className="card summary-matrix-card">
                <div className="card-header-compact row-between">
                    <div>
                        <h3>Classification Summary</h3>
                        <p>
                            {summarySource === "validation"
                                ? model?.test_set_size
                                    ? `Measured on ${model.test_set_size} labeled emails held out during model validation.`
                                    : "Evaluation results from the model's validation test set."
                                : "Corrections reported by users via the Wrong Result? button."}
                        </p>
                    </div>
                    <div className="segmented-control" role="tablist" aria-label="Classification summary source">
                        <button
                            type="button"
                            className={`seg-btn ${summarySource === "validation" ? "active" : ""}`}
                            onClick={() => setSummarySource("validation")}
                        >
                            Test Dataset
                        </button>
                        <button
                            type="button"
                            className={`seg-btn ${summarySource === "feedback" ? "active" : ""}`}
                            onClick={() => setSummarySource("feedback")}
                        >
                            Your Feedback
                        </button>
                    </div>
                </div>

                {summarySource === "validation" ? (
                    cm ? (
                        <div className="confusion-grid">
                            <div className="confusion-tile safe">
                                <span className="confusion-label">Correctly detected spam</span>
                                <strong className="confusion-value">{cm.true_spam}</strong>
                                <span className="confusion-note">Spam caught as spam</span>
                            </div>
                            <div className="confusion-tile safe">
                                <span className="confusion-label">Correctly detected safe emails</span>
                                <strong className="confusion-value">{cm.true_safe}</strong>
                                <span className="confusion-note">Safe kept as safe</span>
                            </div>
                            <div className="confusion-tile warn">
                                <span className="confusion-label">Spam incorrectly classified as safe</span>
                                <strong className="confusion-value">{cm.missed_spam}</strong>
                                <span className="confusion-note">Missed spam messages</span>
                            </div>
                            <div className="confusion-tile warn">
                                <span className="confusion-label">Safe emails incorrectly classified as spam</span>
                                <strong className="confusion-value">{cm.false_spam}</strong>
                                <span className="confusion-note">Safe flagged as spam</span>
                            </div>
                        </div>
                    ) : (
                        <div className="chart-empty-state compact">
                            <p className="chart-empty-title">Validation summary unavailable</p>
                            <p className="chart-empty-sub">
                                Start the backend server to load real evaluation numbers from the trained model.
                            </p>
                        </div>
                    )
                ) : userFb.has_feedback ? (
                    <div className="confusion-grid two-col">
                        <div className="confusion-tile warn">
                            <span className="confusion-label">Spam reported as missed (marked Safe)</span>
                            <strong className="confusion-value">{userFb.missed_spam}</strong>
                            <span className="confusion-note">Flagged via History feedback</span>
                        </div>
                        <div className="confusion-tile warn">
                            <span className="confusion-label">Safe emails reported as flagged (marked Spam)</span>
                            <strong className="confusion-value">{userFb.false_spam}</strong>
                            <span className="confusion-note">Flagged via History feedback</span>
                        </div>
                    </div>
                ) : (
                    <div className="chart-empty-state compact">
                        <p className="chart-empty-title">No user feedback recorded yet</p>
                        <p className="chart-empty-sub">
                            When you mark an email using &ldquo;Wrong Result?&rdquo; in History, those reports will appear here.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}

export default AnalyticsCharts;

