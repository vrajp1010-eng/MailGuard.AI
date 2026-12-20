import {
    ShieldLogoIcon,
    ZapIcon,
    PercentIcon,
    EyeIcon,
    HistoryIcon,
    SparklesIcon,
    ArrowRightIcon,
    AlertTriangleIcon,
    CheckCircleIcon,
    MailCheckIcon,
    CpuIcon,
} from "../components/Icons";

const FEATURES = [
    {
        title: "AI-Powered Spam Detection",
        desc: "A trained machine-learning model reads message patterns to separate unwanted spam from everyday emails.",
        Icon: ShieldLogoIcon,
        tone: "blue",
    },
    {
        title: "Instant Email Analysis",
        desc: "Paste a subject and message body to receive a clear verdict in moments without complex setup.",
        Icon: ZapIcon,
        tone: "teal",
    },
    {
        title: "Spam and Safe Probability",
        desc: "See balanced Spam and Safe percentages derived directly from the model, adding up to 100%.",
        Icon: PercentIcon,
        tone: "violet",
    },
    {
        title: "Suspicious Word Identification",
        desc: "Spot the exact words and phrases that pushed the prediction toward Spam or Safe.",
        Icon: EyeIcon,
        tone: "rose",
    },
    {
        title: "Personal Email History",
        desc: "Every check is saved privately under your own account so you can revisit past results anytime.",
        Icon: HistoryIcon,
        tone: "indigo",
    },
    {
        title: "Simple and User-Friendly Interface",
        desc: "Clean screens, plain language, and zero unnecessary clutter — built for everyday email users.",
        Icon: SparklesIcon,
        tone: "emerald",
    },
];

const STEPS = [
    {
        num: "01",
        title: "Enter Email",
        desc: "Provide the sender address, subject, and email body you want to review.",
        Icon: MailCheckIcon,
    },
    {
        num: "02",
        title: "AI Analysis",
        desc: "The machine-learning model processes the text and evaluates spam-related patterns.",
        Icon: CpuIcon,
    },
    {
        num: "03",
        title: "Get Results",
        desc: "View the Spam or Safe classification, probability percentages, and influential words.",
        Icon: CheckCircleIcon,
    },
];

function LandingPage({ onNavigate, user }) {
    return (
        <div className="landing-page fade-in">
            {/* A. Hero Section */}
            <section className="landing-hero">
                <div className="landing-hero-glow" aria-hidden="true" />
                <div className="landing-container landing-hero-grid">
                    <div className="landing-hero-copy">
                        <span className="hero-eyebrow-pill">
                            <ShieldLogoIcon size={14} />
                            <span>AI-Powered Email Safety</span>
                        </span>

                        <h1 className="landing-hero-title">
                            Know What&apos;s Safe.
                            <br />
                            <span className="gradient-text">Avoid What&apos;s Spam.</span>
                        </h1>

                        <p className="landing-hero-desc">
                            Protect your inbox with intelligent email spam detection. Analyze suspicious emails in seconds, understand the results, and make smarter decisions about the messages you receive.
                        </p>

                        <div className="landing-hero-actions">
                            {user ? (
                                <button
                                    type="button"
                                    className="btn btn-primary btn-lg"
                                    onClick={() => onNavigate("/dashboard")}
                                >
                                    <span>Go to Dashboard</span>
                                    <ArrowRightIcon size={17} />
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-lg"
                                        onClick={() => onNavigate("/register")}
                                    >
                                        <span>Get Started</span>
                                        <ArrowRightIcon size={17} />
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-secondary btn-lg"
                                        onClick={() => onNavigate("/login")}
                                    >
                                        <span>Login</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Visual Preview of the Email Checker Result */}
                    <div className="landing-preview-wrap" aria-label="Sample email analysis preview">
                        <div className="preview-window">
                            <div className="preview-window-bar">
                                <span className="window-dot" />
                                <span className="window-dot" />
                                <span className="window-dot" />
                                <span className="window-label">MailGuard.AI Preview</span>
                            </div>

                            <div className="preview-body">
                                <div className="preview-result-head">
                                    <div className="preview-status-badge spam">
                                        <AlertTriangleIcon size={18} />
                                    </div>
                                    <div>
                                        <span className="preview-eyebrow">Sample Analysis</span>
                                        <strong className="preview-verdict">SPAM</strong>
                                    </div>
                                    <span className="preview-pct-pill">Spam Example</span>
                                </div>

                                <div className="preview-bars">
                                    <div className="preview-bar-labels">
                                        <span className="text-spam">Spam signal detected</span>
                                        <span className="text-safe">Safe comparison</span>
                                    </div>
                                    <div className="preview-split-bar">
                                        <div className="preview-split-fill-spam" style={{ width: "84%" }} />
                                        <div className="preview-split-fill-safe" style={{ width: "16%" }} />
                                    </div>
                                </div>

                                <div className="preview-snippet">
                                    &ldquo;<mark className="hl-word hl-spam">Congratulations</mark>! You have won a{" "}
                                    <mark className="hl-word hl-spam">free</mark> prize.{" "}
                                    <mark className="hl-word hl-spam">Click here</mark> to{" "}
                                    <mark className="hl-word hl-spam">claim your reward</mark> before today ends.&rdquo;
                                </div>

                                <div className="preview-chip-row">
                                    <span className="preview-cue-chip">click here</span>
                                    <span className="preview-cue-chip">free</span>
                                    <span className="preview-cue-chip">claim your reward</span>
                                </div>
                            </div>
                        </div>

                        <div className="preview-float-card">
                            <span className="preview-float-icon">
                                <CheckCircleIcon size={16} />
                            </span>
                            <div>
                                <strong>Private History</strong>
                                <span>Only you can view your checks</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* B. Features Section */}
            <section className="landing-section">
                <div className="landing-container">
                    <div className="landing-section-head">
                        <span className="section-pill">Features</span>
                        <h2>Everything you need to check an email clearly</h2>
                        <p>
                            Designed to give straightforward answers without overwhelming you with technical jargon.
                        </p>
                    </div>

                    <div className="landing-features-grid">
                        {FEATURES.map(({ title, desc, Icon, tone }) => (
                            <article className="landing-feature-card" key={title}>
                                <div className={`landing-feature-icon tone-${tone}`}>
                                    <Icon size={20} />
                                </div>
                                <h3>{title}</h3>
                                <p>{desc}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* C. How It Works */}
            <section className="landing-section alt">
                <div className="landing-container">
                    <div className="landing-section-head">
                        <span className="section-pill teal">How It Works</span>
                        <h2>Three simple steps from message to clarity</h2>
                        <p>
                            Review suspicious emails quickly and understand the reasoning behind every result.
                        </p>
                    </div>

                    <div className="landing-steps-grid">
                        {STEPS.map(({ num, title, desc, Icon }) => (
                            <div className="landing-step-card" key={num}>
                                <div className="landing-step-top">
                                    <span className="landing-step-icon">
                                        <Icon size={20} />
                                    </span>
                                    <span className="landing-step-num">{num}</span>
                                </div>
                                <h3>{title}</h3>
                                <p>{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bottom Call to Action */}
            <section className="landing-cta-section">
                <div className="landing-container">
                    <div className="landing-cta-card">
                        <div>
                            <h2>Start checking emails with confidence</h2>
                            <p>
                                Create your free account to analyze messages and keep your own private email history.
                            </p>
                        </div>
                        <div className="landing-cta-actions">
                            <button
                                type="button"
                                className="btn btn-light btn-lg"
                                onClick={() => onNavigate(user ? "/dashboard" : "/register")}
                            >
                                <span>{user ? "Open Dashboard" : "Get Started"}</span>
                                <ArrowRightIcon size={16} />
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-light btn-lg"
                                onClick={() => onNavigate("/about")}
                            >
                                <span>About Us</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default LandingPage;

