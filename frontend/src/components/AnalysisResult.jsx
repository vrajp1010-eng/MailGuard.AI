import { CheckCircleIcon, AlertTriangleIcon, InfoIcon } from "./Icons";
import HighlightedEmail from "./HighlightedEmail";

function AnalysisResult({ result }) {
    if (!result) return null;

    const isSpam = String(result.prediction).toUpperCase() === "SPAM";
    const spamPct = Number(result.spam_probability ?? 0);
    const safePct = Number(result.ham_probability ?? Math.max(0, 100 - spamPct));

    const explanation = result.explanation || {};
    const spamSignals = explanation.spam_signals || [];
    const hamSignals = explanation.ham_signals || [];
    const suspiciousPhrases = explanation.suspicious_phrases || [];

    // Combine actual model-based words/phrases for highlighting
    const highlightSpamTerms = Array.from(
        new Set([
            ...suspiciousPhrases,
            ...spamSignals.slice(0, 8).map((s) => s.word),
        ])
    );
    const highlightSafeTerms = hamSignals.slice(0, 5).map((s) => s.word);

    // Choose the key influential words list to display cleanly
    const displayedReasons = isSpam
        ? [
            ...suspiciousPhrases.map((phrase) => ({
                text: phrase,
                direction: "spam",
                note: "Common spam phrase",
            })),
            ...spamSignals
                .filter(
                    (sig) =>
                        !suspiciousPhrases.some(
                            (p) => p.toLowerCase() === sig.word.toLowerCase()
                        )
                )
                .slice(0, 6)
                .map((sig) => ({
                    text: sig.word,
                    direction: "spam",
                    note: "Pushed toward Spam",
                })),
        ].slice(0, 8)
        : [
            ...hamSignals.slice(0, 5).map((sig) => ({
                text: sig.word,
                direction: "safe",
                note: "Pushed toward Safe",
            })),
            ...spamSignals.slice(0, 3).map((sig) => ({
                text: sig.word,
                direction: "spam",
                note: "Mild spam cue",
            })),
        ].slice(0, 8);

    const summaryExplanation = isSpam
        ? "Several words and phrases in this message closely match patterns commonly found in spam emails. Be cautious before replying or clicking any links."
        : "The overall wording in this message looks similar to everyday, legitimate emails. Always verify the sender if a message asks for money or personal details.";

    return (
        <section className="card result-section fade-in" aria-live="polite" aria-label="Analysis result">
            {/* 1. Final Classification */}
            <div className={`result-banner ${isSpam ? "is-spam" : "is-safe"}`}>
                <div className="result-banner-left">
                    <div className={`result-status-icon ${isSpam ? "is-spam" : "is-safe"}`}>
                        {isSpam ? <AlertTriangleIcon size={24} /> : <CheckCircleIcon size={24} />}
                    </div>
                    <div>
                        <span className="result-eyebrow">Final Classification</span>
                        <h3 className="result-verdict">
                            {isSpam ? "SPAM" : "SAFE / NOT SPAM"}
                        </h3>
                        <p className="result-summary-text">{summaryExplanation}</p>
                    </div>
                </div>
                <div className="result-confidence-pill">
                    <span className="confidence-pill-label">
                        {isSpam ? "Spam Likelihood" : "Safe Likelihood"}
                    </span>
                    <strong className={`confidence-pill-value ${isSpam ? "text-spam" : "text-safe"}`}>
                        {(isSpam ? spamPct : safePct).toFixed(1)}%
                    </strong>
                </div>
            </div>

            {/* 2. Classification Percentages */}
            <div className="result-block">
                <h4 className="result-block-title">Classification Percentages</h4>
                <div className="prob-summary-grid">
                    <div className="prob-stat">
                        <span className="prob-stat-label">
                            <span className="dot-indicator spam" />
                            Spam Probability
                        </span>
                        <strong className="prob-stat-value text-spam">{spamPct.toFixed(1)}%</strong>
                    </div>
                    <div className="prob-stat align-right">
                        <span className="prob-stat-label">
                            <span className="dot-indicator safe" />
                            Safe Probability
                        </span>
                        <strong className="prob-stat-value text-safe">{safePct.toFixed(1)}%</strong>
                    </div>
                </div>

                <div
                    className="balance-bar"
                    role="progressbar"
                    aria-label={`Spam probability ${spamPct.toFixed(1)} percent, Safe probability ${safePct.toFixed(1)} percent`}
                    aria-valuenow={Math.round(spamPct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="balance-bar-spam"
                        style={{ width: `${Math.max(0, Math.min(100, spamPct))}%` }}
                    />
                    <div
                        className="balance-bar-safe"
                        style={{ width: `${Math.max(0, Math.min(100, safePct))}%` }}
                    />
                </div>
                <p className="result-helper-note">
                    These percentages come directly from the trained model and always add up to 100%.
                </p>
            </div>

            {/* 3. Why Was This Email Classified This Way? */}
            <div className="result-block">
                <div className="result-block-header">
                    <h4 className="result-block-title">Why Was This Email Classified This Way?</h4>
                    <p className="result-block-subtitle">
                        Highlighted words show which parts of the message influenced the prediction the most.
                    </p>
                </div>

                <div className="explain-split-grid">
                    {/* Left: Highlighted email preview (Image 2 inspired) */}
                    <div className="explain-preview-col">
                        <div className="explain-col-header">
                            <span className="explain-col-title">Message Preview</span>
                            <div className="highlight-legend">
                                <span className="legend-item">
                                    <span className="legend-swatch spam" />
                                    Spam cue
                                </span>
                                <span className="legend-item">
                                    <span className="legend-swatch safe" />
                                    Safe cue
                                </span>
                            </div>
                        </div>

                        <HighlightedEmail
                            subject={result.subject}
                            body={result.body}
                            spamTerms={highlightSpamTerms}
                            safeTerms={highlightSafeTerms}
                        />
                    </div>

                    {/* Right: Influential words & phrases list (Image 2 & 3 inspired) */}
                    <div className="explain-words-col">
                        <div className="explain-col-header">
                            <span className="explain-col-title">Influential Words & Phrases</span>
                            <span className="count-chip">{displayedReasons.length}</span>
                        </div>

                        {displayedReasons.length > 0 ? (
                            <ul className="reason-word-list">
                                {displayedReasons.map((item, idx) => (
                                    <li key={`${item.text}-${idx}`} className={`reason-word-row ${item.direction}`}>
                                        <span className={`reason-dot ${item.direction}`} />
                                        <span className="reason-word-text">&ldquo;{item.text}&rdquo;</span>
                                        <span className={`reason-word-tag ${item.direction}`}>
                                            {item.note}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="explain-empty-note">
                                No standout words were strongly weighted in this short message. The result is based on overall phrasing.
                            </div>
                        )}

                        <div className="plain-disclaimer">
                            <InfoIcon size={15} />
                            <span>
                                No single word proves an email is spam. MailGuard.AI weighs all words in the subject and body together.
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default AnalysisResult;
