import { useState, useRef } from "react";
import { AlertTriangleIcon, SparklesIcon, ArrowRightIcon } from "./Icons";

const SAMPLES = [
    {
        sender: "rewards@urgent-prize-center.com",
        subject: "Congratulations! Claim your free reward today",
        body: "Congratulations! You have won a free prize worth $1,000. Click here right now to claim your reward before this limited time offer expires. Reply immediately to verify your account and receive your free money.",
    },
    {
        sender: "sarah.miller@company.com",
        subject: "Project meeting notes for Tuesday",
        body: "Hi team, thanks for joining this morning's call. I have summarized our next steps for the website launch and shared the updated timeline. Please let me know before Friday if any dates need to be adjusted.",
    },
    {
        sender: "alerts@account-security-check.net",
        subject: "Urgent action required: Account suspended",
        body: "Dear customer, your password expired and we detected unusual sign-in activity. Click here to verify your account immediately or your access will be permanently removed.",
    },
];

function MessageChecker({ onCheck, loading, error, onClearResult }) {
    const [sender, setSender] = useState("");
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [validationError, setValidationError] = useState("");
    const sampleIndexRef = useRef(0);

    function handleSubmit(event) {
        event.preventDefault();

        const trimmedSender = sender.trim();
        const trimmedSubject = subject.trim();
        const trimmedBody = body.trim();

        if (!trimmedSender) {
            setValidationError("Please enter the sender's email address.");
            return;
        }
        if (!trimmedSubject && !trimmedBody) {
            setValidationError("Please enter an email subject or message body to check.");
            return;
        }

        setValidationError("");
        onCheck({
            sender: trimmedSender,
            subject: trimmedSubject,
            body: trimmedBody,
        });
    }

    function handleTrySample() {
        const sample = SAMPLES[sampleIndexRef.current % SAMPLES.length];
        sampleIndexRef.current += 1;
        setSender(sample.sender);
        setSubject(sample.subject);
        setBody(sample.body);
        setValidationError("");
    }

    function handleClear() {
        setSender("");
        setSubject("");
        setBody("");
        setValidationError("");
        if (onClearResult) onClearResult();
    }

    const displayError = validationError || error;

    return (
        <section className="card checker-card" aria-labelledby="checker-heading">
            <div className="card-header">
                <div>
                    <h2 id="checker-heading" className="card-title">Message Checker</h2>
                    <p className="card-subtitle">
                        Enter the sender, subject, and message body below to see if an email looks like spam or safe.
                    </p>
                </div>
            </div>

            <form className="checker-form" onSubmit={handleSubmit} noValidate>
                <div className="field-row">
                    <div className="field-group">
                        <label htmlFor="mg-sender" className="field-label">
                            Email Address
                        </label>
                        <input
                            id="mg-sender"
                            type="email"
                            className="field-input"
                            placeholder="sender@example.com"
                            value={sender}
                            onChange={(e) => {
                                setSender(e.target.value);
                                if (validationError) setValidationError("");
                            }}
                            autoComplete="off"
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="mg-subject" className="field-label">
                            Email Subject
                        </label>
                        <input
                            id="mg-subject"
                            type="text"
                            className="field-input"
                            placeholder="e.g., Claim your reward or Project update"
                            value={subject}
                            onChange={(e) => {
                                setSubject(e.target.value);
                                if (validationError) setValidationError("");
                            }}
                        />
                    </div>
                </div>

                <div className="field-group">
                    <label htmlFor="mg-body" className="field-label">
                        Email Body
                    </label>
                    <textarea
                        id="mg-body"
                        className="field-textarea"
                        placeholder="Paste the complete email message here..."
                        rows={7}
                        value={body}
                        onChange={(e) => {
                            setBody(e.target.value);
                            if (validationError) setValidationError("");
                        }}
                    />
                </div>

                {displayError && (
                    <div className="inline-alert error" role="alert">
                        <AlertTriangleIcon size={16} />
                        <span>{displayError}</span>
                    </div>
                )}

                <div className="checker-actions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-sm" aria-hidden="true" />
                                <span>Checking Email...</span>
                            </>
                        ) : (
                            <>
                                <span>Check Email</span>
                                <ArrowRightIcon size={16} />
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleTrySample}
                        disabled={loading}
                    >
                        <SparklesIcon size={15} />
                        <span>Try Sample</span>
                    </button>

                    <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={handleClear}
                        disabled={loading || (!sender && !subject && !body)}
                    >
                        Clear
                    </button>
                </div>
            </form>
        </section>
    );
}

export default MessageChecker;

