import {
    ShieldLogoIcon,
    MailCheckIcon,
    SlidersIcon,
    LayersIcon,
    CpuIcon,
    PercentIcon,
    EyeIcon,
    CheckCircleIcon,
    ZapIcon,
    HistoryIcon,
    LockIcon,
    DatabaseIcon,
    SparklesIcon,
    ArrowRightIcon,
} from "../components/Icons";

const PIPELINE_STEPS = [
    {
        step: "Step 1",
        title: "Email Input",
        desc: "The user enters the sender email address, Email Subject, and Email Body.",
        detail: "Subject + Body",
        Icon: MailCheckIcon,
        tone: "navy",
    },
    {
        step: "Step 2",
        title: "Text Preprocessing",
        desc: "Cleans HTML tags, lowercases text, replaces links and emails, and removes extra noise.",
        detail: "preprocessing.py",
        Icon: SlidersIcon,
        tone: "royal",
    },
    {
        step: "Step 3",
        title: "Feature Extraction",
        desc: "Converts the cleaned words and short phrases into numerical features the model can read.",
        detail: "TF-IDF Vectorizer",
        Icon: LayersIcon,
        tone: "indigo",
    },
    {
        step: "Step 4",
        title: "ML Classification",
        desc: "The trained model analyzes the numerical features to predict Spam or Safe (Ham).",
        detail: "Logistic Regression",
        Icon: CpuIcon,
        tone: "violet",
    },
    {
        step: "Step 5",
        title: "Probability Calculation",
        desc: "Computes both the Spam Probability and Safe Probability so they add up to 100%.",
        detail: "predict_proba()",
        Icon: PercentIcon,
        tone: "blue",
    },
    {
        step: "Step 6",
        title: "Explanation",
        desc: "Identifies the words and phrases that pushed the prediction toward Spam or Safe.",
        detail: "explain.py",
        Icon: EyeIcon,
        tone: "teal",
    },
    {
        step: "Step 7",
        title: "Final Result & History",
        desc: "Shows the verdict, percentages, and highlighted words, then saves it to your private history.",
        detail: "SQLite History",
        Icon: CheckCircleIcon,
        tone: "emerald",
    },
];

const TECHNOLOGIES = [
    {
        name: "Python",
        purpose: "Main programming language powering the backend and machine-learning pipeline.",
        color: "blue",
    },
    {
        name: "Pandas",
        purpose: "Handles, cleans, and organizes the labeled email dataset used to train and evaluate the model.",
        color: "indigo",
    },
    {
        name: "Scikit-learn",
        purpose: "Provides the machine-learning, text-processing, and model evaluation tools.",
        color: "violet",
    },
    {
        name: "TF-IDF",
        purpose: "Converts email text into numerical features based on how informative each word or phrase is.",
        color: "royal",
    },
    {
        name: "Logistic Regression",
        purpose: "Classifies each email as Spam or Safe and produces probability percentages.",
        color: "teal",
    },
    {
        name: "FastAPI",
        purpose: "Connects the website to the trained model and enforces user authentication.",
        color: "emerald",
    },
    {
        name: "React",
        purpose: "Builds the clean, responsive interface for checking emails and reviewing results.",
        color: "blue",
    },
    {
        name: "Vite",
        purpose: "Runs the fast frontend development server and creates the production build.",
        color: "violet",
    },
    {
        name: "SQLite",
        purpose: "Securely stores user accounts, hashed passwords, sessions, and private email history.",
        color: "navy",
    },
];

const WHY_ITEMS = [
    {
        title: "Simple email analysis",
        desc: "Just enter the sender, subject, and body to get a clear answer in seconds.",
        Icon: ZapIcon,
        tone: "royal",
    },
    {
        title: "Clear Spam and Safe classification",
        desc: "Readable badges and plain language make every verdict easy to understand.",
        Icon: ShieldLogoIcon,
        tone: "teal",
    },
    {
        title: "Both probability percentages",
        desc: "See both Spam and Safe likelihoods side by side rather than a vague guess.",
        Icon: PercentIcon,
        tone: "violet",
    },
    {
        title: "Identification of influential words",
        desc: "Highlights the actual words and phrases that shaped the model's prediction.",
        Icon: SparklesIcon,
        tone: "indigo",
    },
    {
        title: "Personal email history",
        desc: "Revisit past checks, search by subject or sender, and flag incorrect results.",
        Icon: HistoryIcon,
        tone: "blue",
    },
    {
        title: "Individual user accounts",
        desc: "Each account keeps its own private history separated from every other user.",
        Icon: LockIcon,
        tone: "navy",
    },
];

function AboutPage({ inDashboard = false }) {
    return (
        <div className={`about-page fade-in ${inDashboard ? "in-dashboard" : "in-public"}`}>
            {/* Section A: Introduction */}
            <section className="about-intro-banner">
                <div className="about-intro-glow" aria-hidden="true" />
                <div className="about-intro-content">
                    <span className="about-pill-badge">
                        <ShieldLogoIcon size={14} />
                        <span>About MailGuard.AI</span>
                    </span>
                    <h1 className="about-hero-heading">Making Email Safety Easier</h1>
                    <p className="about-hero-copy">
                        MailGuard.AI is an AI-powered email spam detection platform designed to help users identify suspicious emails and distinguish unwanted messages from normal communication.
                    </p>
                    <p className="about-hero-copy secondary">
                        By combining text processing and machine learning, MailGuard.AI analyzes email content and provides understandable classification results, probability percentages, and words that influenced the prediction.
                    </p>
                </div>
            </section>

            {/* Section B: 7-Step Real Pipeline Workflow Diagram */}
            <section className="about-block-card">
                <div className="about-block-head">
                    <span className="section-pill violet">End-to-End Pipeline</span>
                    <h2>How Does MailGuard.AI Work?</h2>
                    <p>
                        Every email you check follows this exact 7-step flow inside the MailGuard.AI backend — from raw text to a saved, explainable result.
                    </p>
                </div>

                <div className="workflow-track" role="list" aria-label="MailGuard.AI spam detection workflow">
                    {PIPELINE_STEPS.map((item, index) => {
                        const { step, title, desc, detail, Icon, tone } = item;
                        const isLast = index === PIPELINE_STEPS.length - 1;
                        return (
                            <div className="workflow-node" key={step} role="listitem">
                                <div className={`workflow-card tone-${tone}`}>
                                    <div className="workflow-card-top">
                                        <span className={`workflow-icon tone-${tone}`}>
                                            <Icon size={19} />
                                        </span>
                                        <span className="workflow-step-label">{step}</span>
                                    </div>
                                    <h3>{title}</h3>
                                    <p>{desc}</p>
                                    <span className="workflow-code-tag">{detail}</span>
                                </div>
                                {!isLast && (
                                    <div className="workflow-connector" aria-hidden="true">
                                        <span className="connector-line" />
                                        <span className="connector-arrow">
                                            <ArrowRightIcon size={14} />
                                        </span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Section C: Technologies Behind MailGuard.AI */}
            <section className="about-block-card">
                <div className="about-block-head">
                    <span className="section-pill teal">Built With</span>
                    <h2>Technologies Behind MailGuard.AI</h2>
                    <p>
                        The actual tools used in this project, explained in plain language.
                    </p>
                </div>

                <div className="about-tech-grid">
                    {TECHNOLOGIES.map(({ name, purpose, color }) => (
                        <article className={`about-tech-card accent-${color}`} key={name}>
                            <div className={`about-tech-dot accent-${color}`} aria-hidden="true" />
                            <div>
                                <h3>{name}</h3>
                                <p>{purpose}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Section D: Why MailGuard.AI? */}
            <section className="about-block-card">
                <div className="about-block-head">
                    <span className="section-pill">Why Choose It</span>
                    <h2>Why MailGuard.AI?</h2>
                    <p>
                        Clear, practical email analysis designed to support everyday judgment.
                    </p>
                </div>

                <div className="about-why-grid">
                    {WHY_ITEMS.map(({ title, desc, Icon, tone }) => (
                        <article className="about-why-card" key={title}>
                            <span className={`about-why-icon tone-${tone}`}>
                                <Icon size={18} />
                            </span>
                            <div>
                                <h3>{title}</h3>
                                <p>{desc}</p>
                            </div>
                        </article>
                    ))}
                </div>

                <div className="about-honest-note">
                    <DatabaseIcon size={16} />
                    <span>
                        Note: MailGuard.AI uses statistical machine learning trained on labeled emails. Predictions are helpful guidance and are not a guarantee of complete email safety.
                    </span>
                </div>
            </section>
        </div>
    );
}

export default AboutPage;
