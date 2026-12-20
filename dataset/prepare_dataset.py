
import urllib.request
import tarfile
import email
import email.policy
import pandas as pd
import re

from pathlib import Path


BASE_URL = "https://spamassassin.apache.org/old/publiccorpus/"

DATA_DIR = Path(__file__).parent
RAW_DIR = DATA_DIR / "raw"

RAW_DIR.mkdir(exist_ok=True)


FILES = {
    "20030228_easy_ham.tar.bz2": "ham",
    "20030228_hard_ham.tar.bz2": "ham",
    "20030228_spam.tar.bz2": "spam"
}


def download_file(filename):

    filepath = RAW_DIR / filename

    if filepath.exists():
        print(f"Already downloaded: {filename}")
        return filepath

    url = BASE_URL + filename

    print(f"Downloading {filename}...")

    urllib.request.urlretrieve(url, filepath)

    return filepath


def extract_text(message):

    if message.is_multipart():

        parts = []

        for part in message.walk():

            if part.get_content_type() == "text/plain":

                if part.get_content_disposition() == "attachment":
                    continue

                try:
                    parts.append(part.get_content())

                except Exception:
                    continue

        return "\n".join(parts)

    try:
        return message.get_content()

    except Exception:
        return ""


def parse_email(raw_email):

    message = email.message_from_bytes(
        raw_email,
        policy=email.policy.default
    )

    sender = message.get("From", "")

    subject = message.get("Subject", "")

    body = extract_text(message)

    body = re.sub(r"\s+", " ", body).strip()

    return sender, subject, body


def prepare_dataset():

    records = []

    for filename, label in FILES.items():

        archive_path = download_file(filename)

        print(f"Extracting {filename}...")

        with tarfile.open(
            archive_path,
            mode="r:bz2"
        ) as archive:

            for member in archive.getmembers():

                if not member.isfile():
                    continue

                file_object = archive.extractfile(member)

                if file_object is None:
                    continue

                raw_email = file_object.read()

                try:

                    sender, subject, body = parse_email(
                        raw_email
                    )

                    if not body.strip() and not subject.strip():
                        continue

                    records.append({
                        "label": label,
                        "sender": sender,
                        "subject": subject,
                        "body": body
                    })

                except Exception as error:

                    print("Skipping email:", error)


    df = pd.DataFrame(records)

    df = df.drop_duplicates(
        subset=["subject", "body"]
    )

    df = df[
        (df["subject"].str.strip() != "") |
        (df["body"].str.strip() != "")
    ]

    output_path = DATA_DIR / "emails.csv"

    df.to_csv(output_path, index=False)

    print("\nDataset created successfully!")

    print("Total emails:", len(df))

    print("\nLabel distribution:")

    print(df["label"].value_counts())

    print("\nSaved to:", output_path)


if __name__ == "__main__":

    prepare_dataset()
