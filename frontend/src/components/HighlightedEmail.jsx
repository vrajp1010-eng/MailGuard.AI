function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildPattern(terms) {
    const cleaned = Array.from(
        new Set(
            terms
                .map((t) => String(t || "").trim())
                .filter((t) => t.length >= 2)
        )
    ).sort((a, b) => b.length - a.length);

    if (cleaned.length === 0) return null;

    const patternParts = cleaned.map((term) => {
        const escaped = escapeRegExp(term);
        const startsWord = /^[a-z0-9]/i.test(term);
        const endsWord = /[a-z0-9]$/i.test(term);
        return `${startsWord ? "\\b" : ""}${escaped}${endsWord ? "\\b" : ""}`;
    });

    return {
        regex: new RegExp(`(${patternParts.join("|")})`, "gi"),
        lookup: new Set(cleaned.map((t) => t.toLowerCase())),
    };
}

function HighlightedText({ text, spamTerms = [], safeTerms = [] }) {
    if (!text) return null;

    const spamSet = new Set(spamTerms.map((t) => String(t).trim().toLowerCase()).filter(Boolean));
    const safeSet = new Set(
        safeTerms
            .map((t) => String(t).trim().toLowerCase())
            .filter((t) => t && !spamSet.has(t))
    );

    const allTerms = [...spamSet, ...safeSet];
    const built = buildPattern(allTerms);

    if (!built) {
        return <>{text}</>;
    }

    const segments = text.split(built.regex);

    return (
        <>
            {segments.map((segment, idx) => {
                const lower = segment.toLowerCase();
                if (spamSet.has(lower)) {
                    return (
                        <mark
                            key={idx}
                            className="hl-word hl-spam"
                            title="This word or phrase pushed the result toward Spam"
                        >
                            {segment}
                        </mark>
                    );
                }
                if (safeSet.has(lower)) {
                    return (
                        <mark
                            key={idx}
                            className="hl-word hl-safe"
                            title="This word pushed the result toward Safe"
                        >
                            {segment}
                        </mark>
                    );
                }
                return <span key={idx}>{segment}</span>;
            })}
        </>
    );
}

function HighlightedEmail({ subject, body, spamTerms = [], safeTerms = [] }) {
    return (
        <div className="email-highlight-box">
            {subject && (
                <div className="email-highlight-subject">
                    <span className="email-field-tag">Subject</span>
                    <div className="email-subject-text">
                        <HighlightedText
                            text={subject}
                            spamTerms={spamTerms}
                            safeTerms={safeTerms}
                        />
                    </div>
                </div>
            )}
            <div className="email-highlight-body">
                {body ? (
                    <HighlightedText
                        text={body}
                        spamTerms={spamTerms}
                        safeTerms={safeTerms}
                    />
                ) : (
                    <span className="muted-text">No message body provided.</span>
                )}
            </div>
        </div>
    );
}

export default HighlightedEmail;
