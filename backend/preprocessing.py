
import re
import html


def clean_text(text):
    if text is None:
        return ""

    text = str(text)

    # Decode HTML entities
    text = html.unescape(text)

    # Remove HTML tags
    text = re.sub(r"<[^>]+>", " ", text)

    # Convert text to lowercase
    text = text.lower()

    # Replace URLs
    text = re.sub(r"https?://\S+|www\.\S+", " URL ", text)

    # Replace email addresses
    text = re.sub(r"\S+@\S+", " EMAIL ", text)

    # Keep letters, numbers, and basic punctuation
    text = re.sub(r"[^a-z0-9\s!?$%]", " ", text)

    # Remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text


def combine_email(subject, body):
    subject = clean_text(subject)
    body = clean_text(body)

    return f"subject {subject} body {body}"
