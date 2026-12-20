import { useState, useEffect } from "react";
import EmailForm from "../components/EmailForm";
import AnalysisResult from "../components/AnalysisResult";
import ModelInfo from "./ModelInfo";

function Home() {
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [apiStatus, setApiStatus] = useState("checking"); // "online" | "offline" | "checking"
    const [activeTab, setActiveTab] = useState("analyzer"); // "analyzer" | "architecture"

    // Check backend health on load
    useEffect(() => {
        checkBackendHealth();
    }, []);

    async function checkBackendHealth() {
        setApiStatus("checking");
        try {
            const res = await fetch("http://127.0.0.1:8000/", { method: "GET" });
            if (res.ok) {
                setApiStatus("online");
            } else {
                setApiStatus("offline");
            }
        } catch (e) {
            setApiStatus("offline");
        }
    }

    async function analyzeEmail(email) {
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const response = await fetch("http://127.0.0.1:8000/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(email)
            });

            if (!response.ok) {
                let errDetail = "Unable to analyze email.";
                try {
                    const errData = await response.json();
                    if (errData && errData.detail) errDetail = errData.detail;
                } catch (_) {}
                throw new Error(errDetail);
            }

            const data = await response.json();
            setResult(data);
            setApiStatus("online");
        } catch (err) {
            setApiStatus("offline");
            setError(
                err.message ||
                "Could not connect to the MailGuard backend. Please ensure your FastAPI server is running on port 8000."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="app-container">
            {/* Top Navigation */}
            <header className="navbar">
                <div className="brand" onClick={() => setActiveTab("analyzer")}>
                    <div className="brand-icon">
                        <span>🛡️</span>
                    </div>
                    <div className="brand-text">
                        <span>MailGuard</span>
                        <span className="brand-accent">AI</span>
                    </div>
                </div>

                <div className="nav-tabs">
                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === "analyzer" ? "active" : ""}`}
                        onClick={() => setActiveTab("analyzer")}
                    >
                        ⚡ Live Analyzer
                    </button>
                    <button
                        type="button"
                        className={`nav-tab-btn ${activeTab === "architecture" ? "active" : ""}`}
                        onClick={() => setActiveTab("architecture")}
                    >
                        🧠 Model & NLP Architecture
                    </button>
                </div>

                <div className="nav-status-badge" onClick={checkBackendHealth} title="Click to re-check API status">
                    <span className={`status-dot ${apiStatus}`}></span>
                    <span className="status-label">
                        {apiStatus === "online" && "API Online (Port 8000)"}
                        {apiStatus === "offline" && "API Offline (Click to retry)"}
                        {apiStatus === "checking" && "Connecting to API..."}
                    </span>
                </div>
            </header>

            <main>
                {activeTab === "analyzer" ? (
                    <>
                        {/* Hero Section */}
                        <section className="hero">
                            <div className="hero-badge">
                                <span className="pulse-dot"></span>
                                <span>NEXT-GEN EMAIL INTELLIGENCE & THREAT DEFENSE</span>
                            </div>

                            <h1>
                                Catch malicious lures <br />
                                before they catch <span>your team.</span>
                            </h1>

                            <p>
                                MailGuard AI applies high-dimensional TF-IDF linguistic feature extraction
                                and calibrated Logistic Regression to reveal deceptive spam patterns,
                                spoofed senders, and psychological urgency triggers in real-time.
                            </p>
                        </section>

                        {/* Interactive Analyzer Workspace */}
                        <section className="analyzer-section" id="analyzer">
                            <div className="analyzer-layout">
                                <div className="form-column">
                                    <EmailForm
                                        onAnalyze={analyzeEmail}
                                        loading={loading}
                                    />
                                </div>

                                <div className="result-column">
                                    {!result && !loading && !error && (
                                        <div className="empty-state card-glow">
                                            <div className="empty-icon-shield">
                                                <span>🛡️</span>
                                            </div>
                                            <h3>Awaiting Analysis</h3>
                                            <p>
                                                Select one of the sample presets or paste an email on the left, then click
                                                <strong> Run Security Analysis</strong> to inspect full threat diagnostics.
                                            </p>
                                            <div className="empty-features-hint">
                                                <div className="hint-pill">✓ 98.2% Accuracy Model</div>
                                                <div className="hint-pill">✓ Explainable Weightings</div>
                                                <div className="hint-pill">✓ Domain Reputation</div>
                                            </div>
                                        </div>
                                    )}

                                    {loading && (
                                        <div className="loading-state card-glow">
                                            <div className="loader-ring"></div>
                                            <h3>Vectorizing & Classifying Email...</h3>
                                            <p>
                                                Analyzing n-grams, calculating log-odds coefficients, and scanning for social-engineering markers.
                                            </p>
                                        </div>
                                    )}

                                    {error && (
                                        <div className="error-card card-glow">
                                            <div className="error-icon">⚠️</div>
                                            <div className="error-content">
                                                <h4>Backend Connection Notice</h4>
                                                <p>{error}</p>
                                                <div className="terminal-guide">
                                                    <code>
                                                        # Run this in your terminal to start the backend:<br />
                                                        cd backend<br />
                                                        python -m uvicorn main:app --reload --port 8000
                                                    </code>
                                                </div>
                                                <button
                                                    type="button"
                                                    className="retry-btn"
                                                    onClick={checkBackendHealth}
                                                >
                                                    Retry Connection
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {result && (
                                        <AnalysisResult
                                            result={result}
                                            onReset={() => setResult(null)}
                                        />
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* Feature Highlights Grid */}
                        <section className="features-section" id="how-it-works">
                            <div className="section-heading">
                                <span className="eyebrow">ENTERPRISE INBOX ASSURANCE</span>
                                <h2>Why Machine Learning for Email Security?</h2>
                                <p>
                                    Modern phishing bypasses static blocklists through polymorphic phrasing.
                                    MailGuard looks at structural linguistics.
                                </p>
                            </div>

                            <div className="feature-grid">
                                <div className="feature-card">
                                    <div className="feature-icon indigo">🔬</div>
                                    <h3>N-gram TF-IDF Vectorization</h3>
                                    <p>
                                        Extracts unigrams and bigrams across 30,000 statistical vocabulary dimensions
                                        with sublinear term frequency dampening.
                                    </p>
                                </div>

                                <div className="feature-card">
                                    <div className="feature-icon amber">💡</div>
                                    <h3>Explainable AI (XAI)</h3>
                                    <p>
                                        No black-box guesses. Inspect exact mathematical contributions showing which specific words
                                        swayed the classifier towards Spam or Ham.
                                    </p>
                                </div>

                                <div className="feature-card">
                                    <div className="feature-icon emerald">🌐</div>
                                    <h3>Sender Domain Forensics</h3>
                                    <p>
                                        Detects numerical subdomains, anomalous TLDs, missing root zones,
                                        and unusual character lengths indicative of disposable spoofers.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </>
                ) : (
                    <section className="architecture-tab-wrapper">
                        <ModelInfo />
                    </section>
                )}
            </main>

            {/* Footer */}
            <footer>
                <div className="brand">
                    <div className="brand-icon small">🛡️</div>
                    <div className="brand-text">
                        <span>MailGuard <strong>AI</strong></span>
                    </div>
                </div>

                <div className="footer-links">
                    <span>NLP Powered</span>
                    <span>•</span>
                    <span>Scikit-Learn Logistic Regression</span>
                    <span>•</span>
                    <span>FastAPI & Vite React</span>
                </div>

                <p className="copyright">
                    Built for robust spam detection and explainable security intelligence.
                </p>
            </footer>
        </div>
    );
}

export default Home;
