import re

SUSPICIOUS_PHRASES = [
    "claim your reward",
    "verify your account",
    "click here",
    "limited time offer",
    "act now",
    "you have won",
    "free money",
    "urgent action",
    "account suspended",
    "password expired",
    "immediate attention required",
    "confirm your identity",
    "wire transfer",
    "security alert",
    "unauthorized login",
    "reset your password",
    "exclusive deal",
    "winner",
    "lottery",
    "free gift",
    "risk-free",
    "congratulations",
    "urgent",
    "100% free"
]


def explain_prediction(model, email_text):
    vectorizer = model.named_steps["tfidf"]
    classifier = model.named_steps["classifier"]

    transformed_text = vectorizer.transform([email_text])
    feature_names = vectorizer.get_feature_names_out()

    # In binary LogisticRegression, coef_[0] corresponds to the class at index 1
    classes = list(classifier.classes_)
    is_spam_positive = classes[1] == "spam" if len(classes) > 1 else True
    coefficients = classifier.coef_[0] if is_spam_positive else -classifier.coef_[0]

    values = transformed_text.toarray()[0]
    contributions = values * coefficients

    important_features = []
    wrapper_tokens = {"subject", "body", "subject body", "url", "email"}

    for index, contribution in enumerate(contributions):
        if contribution == 0:
            continue
        word = str(feature_names[index]).strip()
        if word.lower() in wrapper_tokens or len(word) <= 1:
            continue
        important_features.append({
            "word": word,
            "contribution": float(contribution)
        })

    important_features.sort(
        key=lambda item: abs(item["contribution"]),
        reverse=True
    )

    spam_signals = []
    ham_signals = []

    for item in important_features:
        if item["contribution"] > 0:
            spam_signals.append(item)
        else:
            ham_signals.append(item)

    suspicious_phrases = []
    text_lower = email_text.lower()

    for phrase in SUSPICIOUS_PHRASES:
        if phrase in text_lower:
            suspicious_phrases.append(phrase)

    return {
        "spam_signals": spam_signals[:10],
        "ham_signals": ham_signals[:10],
        "suspicious_phrases": suspicious_phrases
    }


def analyze_sender(sender):
    if not sender or not isinstance(sender, str):
        return {
            "domain": "Not Provided",
            "signals": ["No sender email address provided for validation."],
            "risk": "Neutral"
        }

    sender = sender.lower().strip()
    signals = []

    if "@" not in sender:
        return {
            "domain": "Invalid",
            "signals": ["Invalid email address format (missing '@')"],
            "risk": "High Risk"
        }

    parts = sender.split("@")
    domain = parts[-1].strip()

    if not domain:
        return {
            "domain": "Missing",
            "signals": ["Domain missing after '@'"],
            "risk": "High Risk"
        }

    if domain.startswith("-") or domain.endswith("-"):
        signals.append("Sender domain starts or ends with a hyphen (-)")

    if domain.count(".") == 0:
        signals.append("Sender domain is missing a top-level domain (.com, .org, etc.)")

    domain_name = domain.split(".")[0]
    if any(char.isdigit() for char in domain_name):
        signals.append("Sender domain prefix contains numerical digits (often seen in disposable/burner domains)")

    if len(domain) > 40:
        signals.append("Unusually long sender domain name (> 40 characters)")

    suspicious_tlds = [".xyz", ".top", ".buzz", ".club", ".work", ".click", ".loan"]
    for tld in suspicious_tlds:
        if domain.endswith(tld):
            signals.append(f"Domain uses high-abuse top level domain '{tld}'")
            break

    common_legit_domains = ["gmail.com", "outlook.com", "yahoo.com", "hotmail.com", "icloud.com"]
    if domain in common_legit_domains:
        signals.append(f"Uses standard public mail provider ({domain})")

    if any("High Risk" in s or "high-abuse" in s or "Invalid" in s for s in signals):
        risk = "High Risk"
    elif len(signals) > 1 and "standard public" not in signals[0]:
        risk = "Needs Review"
    elif any("digits" in s or "long" in s for s in signals):
        risk = "Caution"
    else:
        risk = "Normal"

    return {
        "domain": domain,
        "signals": signals if signals else ["Standard domain format detected."],
        "risk": risk
    }
