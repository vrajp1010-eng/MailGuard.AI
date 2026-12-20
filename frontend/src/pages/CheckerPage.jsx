import MessageChecker from "../components/MessageChecker";
import AnalysisResult from "../components/AnalysisResult";

function CheckerPage({ latestResult, loading, error, onCheckEmail, onClearResult }) {
    return (
        <div className="page-stack fade-in narrow-container">
            <div className="page-intro">
                <h1 className="page-hero-title">Check an Email</h1>
                <p className="page-hero-subtitle">
                    Paste the sender address, subject, and message body below to get a clear Spam or Safe verdict with plain-English highlights.
                </p>
            </div>

            <MessageChecker
                onCheck={onCheckEmail}
                loading={loading}
                error={error}
                onClearResult={onClearResult}
            />

            {latestResult && <AnalysisResult result={latestResult} />}
        </div>
    );
}

export default CheckerPage;

