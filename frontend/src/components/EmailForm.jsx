import { useState } from "react";

const EXAMPLES = [
    {
        id: "prize_scam",
        title: "🎁 Lottery Scam",
        tag: "High Spam",
        sender: "rewards-claim@urgent-prizes99.xyz",
        subject: "CONGRATULATIONS! Claim your $10,000 cash reward now",
        body: "You have won a free $10,000 lottery cash prize! Click here immediately to claim your reward before the offer expires today. Enter your wire transfer bank details to verify your account right now."
    },
    {
        id: "bank_phish",
        title: "⚠️ Bank Alert",
        tag: "Phishing",
        sender: "security-verify@securebank-notice12.com",
        subject: "Urgent Action Required: Your Bank Account is Suspended",
        body: "We detected unauthorized login attempts on your banking profile. Your account will be permanently suspended within 24 hours. Click here to confirm your identity and reset your password."
    },
    {
        id: "work_sync",
        title: "💼 Team Meeting",
        tag: "Legitimate",
        sender: "sarah.chen@innovatetech.io",
        subject: "Sprint planning and project timeline update for Thursday",
        body: "Hi team, please find attached the revised roadmap for our Q3 deliverables. Let's review the blockers during our sprint sync on Thursday at 10 AM. Let me know if you need any adjustments to the schedule."
    },
    {
        id: "order_receipt",
        title: "📦 Order Invoice",
        tag: "Legitimate",
        sender: "orders@cloudservices.com",
        subject: "Your receipt for order #CS-892418",
        body: "Thank you for your business. Your monthly subscription has renewed successfully. You can download your detailed PDF invoice from your account billing portal at any time."
    }
];

function EmailForm({ onAnalyze, loading }) {
    const [sender, setSender] = useState("");
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");

    function handleSubmit(e) {
        e.preventDefault();
        if (!subject.trim() && !body.trim()) return;

        onAnalyze({
            sender: sender.trim(),
            subject: subject.trim(),
            body: body.trim()
        });
    }

    function applyExample(item) {
        setSender(item.sender);
        setSubject(item.subject);
        setBody(item.body);
    }

    function clearForm() {
        setSender("");
        setSubject("");
        setBody("");
    }

    const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
    const charCount = body.length;

    return (
        <form className="email-form card-glow" onSubmit={handleSubmit}>
            <div className="form-heading">
                <div className="form-eyebrow-container">
                    <span className="eyebrow">INBOX THREAT SCANNER</span>
                    <span className="badge-pill">NLP Analyzer</span>
                </div>
                <h2>Analyze Suspicious Email</h2>
                <p>
                    Paste headers and text below. Our machine learning model extracts vocabulary weights,
                    syntax markers, and sender heuristics in real-time.
                </p>
            </div>

            <div className="presets-block">
                <span className="preset-label">Quick Test Presets:</span>
                <div className="preset-chips">
                    {EXAMPLES.map((ex) => (
                        <button
                            key={ex.id}
                            type="button"
                            className="preset-chip"
                            onClick={() => applyExample(ex)}
                        >
                            <span>{ex.title}</span>
                            <span className={`chip-tag ${ex.tag.toLowerCase().includes("spam") || ex.tag.toLowerCase().includes("phish") ? "danger" : "safe"}`}>
                                {ex.tag}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="sender-input">
                    <span>Sender Email Address</span>
                    <span className="field-hint">Checks domain credibility & spoofing patterns</span>
                </label>
                <div className="input-with-icon">
                    <span className="input-icon">👤</span>
                    <input
                        id="sender-input"
                        type="email"
                        placeholder="e.g. support@service.com or suspicious@free-prizes.xyz"
                        value={sender}
                        onChange={(e) => setSender(e.target.value)}
                    />
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="subject-input">
                    <span>Email Subject Line</span>
                    <span className="field-hint">Urgency & spam keyword triggers</span>
                </label>
                <div className="input-with-icon">
                    <span className="input-icon">🏷️</span>
                    <input
                        id="subject-input"
                        type="text"
                        placeholder="e.g. URGENT: Verify your account immediately"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                    />
                </div>
            </div>

            <div className="form-group">
                <div className="label-with-counter">
                    <label htmlFor="body-input">
                        <span>Email Body</span>
                        <span className="field-hint">Full message content</span>
                    </label>
                    <span className="text-counter">
                        {wordCount} words · {charCount} chars
                    </span>
                </div>
                <textarea
                    id="body-input"
                    placeholder="Paste the complete email body here..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    rows={8}
                    required
                />
            </div>

            <div className="form-actions">
                <button
                    type="button"
                    className="clear-button"
                    onClick={clearForm}
                    disabled={loading || (!sender && !subject && !body)}
                >
                    Clear All
                </button>

                <button
                    type="submit"
                    className="primary-button scan-btn"
                    disabled={loading || (!subject.trim() && !body.trim())}
                >
                    {loading ? (
                        <>
                            <span className="btn-spinner"></span>
                            <span>Evaluating with NLP...</span>
                        </>
                    ) : (
                        <>
                            <span>Run Security Analysis</span>
                            <span className="btn-arrow">→</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}

export default EmailForm;
