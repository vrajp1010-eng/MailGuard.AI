function ModelInfo() {
    return (
        <div className="model-info-page fade-in">
            <div className="model-info-header">
                <span className="eyebrow">DEEP DIVE SPECIFICATION</span>
                <h1>Machine Learning & NLP Architecture</h1>
                <p>
                    MailGuard AI employs a transparent, explainable Natural Language Processing pipeline
                    trained on thousands of curated ham and spam emails from the SpamAssassin Public Corpus.
                </p>
            </div>

            <div className="pipeline-visual-container card-glow">
                <h3 className="pipeline-title">Inference Pipeline Overview</h3>
                <div className="pipeline-steps">
                    <div className="pipeline-step">
                        <div className="step-num">1</div>
                        <h4>Text Cleaning</h4>
                        <p>Decodes HTML entities, removes markup, maps URLs & emails to canonical tokens, normalizes punctuation.</p>
                    </div>
                    <div className="step-arrow">→</div>
                    <div className="pipeline-step">
                        <div className="step-num">2</div>
                        <h4>TF-IDF Vectorizer</h4>
                        <p>Generates unigram & bigram vocabulary up to 30,000 dimensions with sublinear logarithmic scaling.</p>
                    </div>
                    <div className="step-arrow">→</div>
                    <div className="pipeline-step">
                        <div className="step-num">3</div>
                        <h4>Logistic Classifier</h4>
                        <p>Evaluates balanced class weights, calculating exact log-odds probabilities for Spam vs. Ham.</p>
                    </div>
                    <div className="step-arrow">→</div>
                    <div className="pipeline-step">
                        <div className="step-num">4</div>
                        <h4>Explainability Engine</h4>
                        <p>Multiplies TF-IDF word frequencies with trained weights to highlight positive & negative contributions.</p>
                    </div>
                </div>
            </div>

            <div className="model-info-grid">
                <div className="feature-card">
                    <div className="card-badge-row">
                        <span className="info-icon">📊</span>
                        <span className="metric-tag">98.26% Accuracy</span>
                    </div>
                    <h3>Performance Metrics</h3>
                    <ul className="info-spec-list">
                        <li><strong>Ham Precision / Recall:</strong> 99% / 99% (F1: 0.99)</li>
                        <li><strong>Spam Precision / Recall:</strong> 92% / 97% (F1: 0.94)</li>
                        <li><strong>Balanced Stratification:</strong> 80/20 train/test split</li>
                    </ul>
                </div>

                <div className="feature-card">
                    <div className="card-badge-row">
                        <span className="info-icon">🛡️</span>
                        <span className="metric-tag">Multi-Vector</span>
                    </div>
                    <h3>Sender Heuristic Rules</h3>
                    <ul className="info-spec-list">
                        <li>RFC-compliant syntax & "@" delimiter verification</li>
                        <li>Numerical prefix detection for disposable domain detection</li>
                        <li>Suspicious top-level domain screening (.xyz, .top, .buzz, etc.)</li>
                        <li>Root domain length and hyphenation checks</li>
                    </ul>
                </div>

                <div className="feature-card">
                    <div className="card-badge-row">
                        <span className="info-icon">🔍</span>
                        <span className="metric-tag">Transparent</span>
                    </div>
                    <h3>Explainable AI (XAI)</h3>
                    <p>
                        Unlike deep black-box models, linear log-odds decomposition guarantees every prediction
                        can be mathematically audited down to individual words, phrases, and punctuation marks.
                    </p>
                </div>

                <div className="feature-card">
                    <div className="card-badge-row">
                        <span className="info-icon">⚡</span>
                        <span className="metric-tag">&lt; 15ms Latency</span>
                    </div>
                    <h3>High Throughput Architecture</h3>
                    <p>
                        Lightweight vectorized pipelines allow instant inference without requiring expensive GPU infrastructure.
                        Easily scales as a microservice in enterprise email gateways.
                    </p>
                </div>
            </div>

            <div className="model-info-note card-glow">
                <h3>Dataset & Ethics Disclosure</h3>
                <p>
                    Trained on public benchmark datasets (including the SpamAssassin Corpus). Designed for protective inbox security.
                    No personal user emails are retained, logged to remote cloud servers, or shared with third parties.
                </p>
            </div>
        </div>
    );
}

export default ModelInfo;
