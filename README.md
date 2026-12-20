<div align="center">

<img src="frontend/public/favicon.svg" alt="MailGuard.AI Logo" width="72" height="72" />

# MailGuard.AI

**Know What's Safe. Avoid What's Spam.**

A clean, easy-to-use web app that checks emails for spam, shows clear Spam and Safe percentages, highlights the exact words that influenced the decision, and keeps every user's checked history strictly private.

[![Python](https://img.shields.io/badge/Python-3.10%2B-0f2547?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-0d9488?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-2563eb?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-7c3aed?logo=vite&logoColor=white)](https://vite.dev/)
[![Scikit-learn](https://img.shields.io/badge/Scikit--learn-TF--IDF%20%2B%20LR-f59e0b?logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![SQLite](https://img.shields.io/badge/SQLite-Local%20DB-334155?logo=sqlite&logoColor=white)](https://www.sqlite.org/)

</div>

---

## 📌 What is MailGuard.AI?

**MailGuard.AI** is a full-stack email spam detection platform built for everyday people—no technical background needed.

Just sign up, paste the sender email address, subject, and message body, and click **Check Email**. In moments, MailGuard.AI tells you whether the message looks like **SPAM** or **SAFE / NOT SPAM**, shows both probabilities adding up to **100%**, and highlights the actual words and phrases that shaped the result.

Every user gets their own account and private history, so no one else can ever see the emails you check.

---

## ✨ Features

- **Public Landing Page** — Welcoming product page introducing MailGuard.AI before sign-in, with clear *Get Started* and *Login* actions.
- **User Accounts & Secure Auth** — Register, log in, log out, and view your profile on **My Account**. Passwords are securely hashed using **PBKDF2-SHA256** (200,000 iterations with per-user random salt) and never stored in plain text.
- **Strict User Privacy** — Every analyzed email is tied to your unique user ID in SQLite. Backend ownership checks ensure you can only view or update your own emails—never anyone else's.
- **Simple Message Checker** — Clean 3-field form (**Email Address**, **Email Subject**, **Email Body**) with **Check Email**, **Try Sample**, and **Clear** buttons.
- **Clear Spam / Safe Results** — Easy-to-read verdict banner (**SPAM** or **SAFE / NOT SPAM**) with balanced Spam and Safe percentages guaranteed to add up to **100%**.
- **Word-by-Word Explanation** — Highlights suspicious and safe cues directly inside the email preview and lists the words that influenced the model's prediction.
- **Dashboard & Visual Analytics** — Four real summary cards (*Total Checked*, *Spam Detected*, *Safe Emails*, *Model Accuracy*), a **Spam vs Safe** donut chart, a **Most Common Spam Words** horizontal bar chart, and a **Classification Summary** grid.
- **Personal History & Feedback** — Search and filter your past checks, click any row to inspect the full saved result, and use **Wrong Result?** to flag mistakes.
- **Interactive About Us Page** — Colorful overview featuring a **7-step visual pipeline diagram** explaining exactly how MailGuard.AI processes an email.
- **Responsive Design** — Works smoothly across desktops, laptops, tablets, and mobile phones with a collapsible sidebar and mobile navigation.

---

## 🧠 How Does It Work?

Every email you submit follows this exact 7-step pipeline in the backend:

```mermaid
flowchart LR
    A["1. Email Input<br/>(Sender, Subject, Body)"] --> B["2. Text Preprocessing<br/>(Clean HTML, URLs & noise)"]
    B --> C["3. Feature Extraction<br/>(TF-IDF Vectorizer)"]
    C --> D["4. ML Classification<br/>(Logistic Regression)"]
    D --> E["5. Probability Calc<br/>(Spam % + Safe % = 100%)"]
    E --> F["6. Explanation<br/>(Influential words & phrases)"]
    F --> G["7. Result & History<br/>(Saved privately in SQLite)"]
```

1. **Email Input:** You enter the sender's email address, subject, and message body.
2. **Text Preprocessing (`preprocessing.py`):** Decodes HTML, removes tags, converts text to lowercase, replaces links with `URL` and email addresses with `EMAIL`, and removes extra noise.
3. **Feature Extraction (`TfidfVectorizer`):** Converts cleaned words and short phrases (unigrams and bigrams, up to 30,000 features) into numerical values the model can understand.
4. **ML Classification (`LogisticRegression`):** The trained model evaluates the features and predicts `SPAM` or `SAFE / NOT SPAM`.
5. **Probability Calculation:** Computes real `predict_proba()` scores rounded so **Spam % + Safe % = 100%**.
6. **Explanation (`explain.py`):** Uses each word's TF-IDF value × learned model weight to surface the words and known suspicious phrases that pushed the prediction.
7. **Result & History (`storage.py`):** Displays the result with highlighted text and saves it privately to your personal SQLite history.

---

## 📊 Model Performance

The model was trained on the **SpamAssassin Public Mail Corpus** (`dataset/emails.csv`) using an **80 / 20 stratified train-test split**.

| Metric | Value |
| --- | --- |
| Total labeled emails | **3,169** (`2,717` Safe / `452` Spam) |
| Held-out validation test set | **634** emails |
| Overall validation accuracy | **98.26%** |
| Spam precision | **91.58%** |
| Spam recall | **96.67%** |
| Spam F1-score | **94.05%** |

### Validation Confusion Matrix (634 test emails)

| Outcome | Count |
| --- | --- |
| Correctly detected spam | **87** |
| Correctly detected safe emails | **536** |
| Spam incorrectly classified as safe | **3** |
| Safe emails incorrectly classified as spam | **8** |

> **Note:** *Model Accuracy (98.26%)* measures overall performance on the test dataset—it is **not** a guarantee for any individual email. Always stay cautious with unexpected links or requests for sensitive information.

---

## 🛠️ Tech Stack

| Layer | Technology | What It Does |
| --- | --- | --- |
| **Language** | Python | Powers the backend API and machine learning pipeline |
| **Data** | Pandas & NumPy | Loads, cleans, and prepares email datasets |
| **ML & NLP** | Scikit-learn (TF-IDF + Logistic Regression) | Converts text into features and classifies Spam vs Safe |
| **Model Storage** | Joblib | Saves and loads the trained `spam_model.pkl` pipeline |
| **Backend API** | FastAPI + Uvicorn | Serves prediction, analytics, and auth endpoints |
| **Database** | SQLite | Stores users, hashed passwords, sessions, and private history |
| **Frontend** | React 19 + JSX + CSS | Builds the landing page, dashboard, charts, and responsive UI |
| **Build Tool** | Vite 6 | Fast development server and production bundler |

---

## 📂 Project Structure

```text
MailGuard.AI/
├── backend/
│   ├── .env.example          # Environment variable template
│   ├── auth.py               # Password hashing, session tokens & validation
│   ├── explain.py            # Feature contributions & suspicious phrase checks
│   ├── main.py               # FastAPI server, auth routes & protected endpoints
│   ├── metrics.py            # Real model evaluation & dataset word counts
│   ├── model_metrics.json    # Cached real validation metrics
│   ├── preprocessing.py      # Text cleaning & subject/body combiner
│   ├── requirements.txt      # Python dependencies
│   ├── spam_model.pkl        # Trained TF-IDF + Logistic Regression model
│   ├── storage.py            # SQLite schema & user-scoped queries
│   └── train_model.py        # Script to retrain the model
├── dataset/
│   ├── raw/                  # Raw SpamAssassin mail archives
│   ├── emails.csv            # Prepared labeled dataset
│   └── prepare_dataset.py    # Dataset extraction script
├── frontend/
│   ├── public/
│   │   └── favicon.svg       # MailGuard.AI shield favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnalysisResult.jsx    # Verdict, probabilities & word explanation
│   │   │   ├── AnalyticsCharts.jsx   # Donut, bar chart & classification summary
│   │   │   ├── HighlightedEmail.jsx  # Inline highlighted email preview
│   │   │   ├── Icons.jsx             # Clean inline SVG icons
│   │   │   ├── MessageChecker.jsx    # 3-field email analysis form
│   │   │   ├── PublicLayout.jsx      # Public navbar & footer
│   │   │   └── Sidebar.jsx           # Collapsible sidebar & account dropdown
│   │   ├── pages/
│   │   │   ├── AboutPage.jsx         # Colorful About page & 7-step workflow
│   │   │   ├── AccountPage.jsx       # My Account profile & private stats
│   │   │   ├── AuthPages.jsx         # Login & Registration pages
│   │   │   ├── CheckerPage.jsx       # Focused Message Checker view
│   │   │   ├── Dashboard.jsx         # Main overview, checker & analytics
│   │   │   ├── HistoryPage.jsx       # Filterable private history & feedback
│   │   │   └── LandingPage.jsx       # Public homepage
│   │   ├── api.js            # API client & Bearer token helpers
│   │   ├── App.jsx           # Public/protected routing & app state
│   │   ├── index.css         # Complete responsive design system
│   │   └── main.jsx          # React entry point
│   ├── index.html            # HTML shell, favicon & page title
│   ├── package.json          # Frontend dependencies & scripts
│   └── vite.config.js        # Vite configuration
├── .gitignore
└── README.md
```

---

## ⚙️ Setup & Installation

### 1. Prerequisites

- **Python 3.10+**
- **Node.js 18+** and **npm**

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `backend/.env` file (you can copy `backend/.env.example`) so your login sessions stay active across server restarts:

```bash
# Generate a strong random secret key:
python -c "import secrets; print(secrets.token_hex(32))"
```

Add it to `backend/.env`:

```env
MAILGUARD_SECRET_KEY=paste-your-generated-secret-key-here
MAILGUARD_SESSION_DAYS=7
```

*(SQLite creates `backend/mailguard.db` automatically the first time you run the backend—no separate database setup is needed.)*

### 3. Frontend Setup

```bash
cd frontend
npm install
```

*(Optional)* If your backend runs on a custom URL, create `frontend/.env` with:

```env
VITE_API_URL=http://127.0.0.1:8000
```

---

## ▶️ Running the App

Open **two terminals**:

**Terminal 1 — Start the Backend (FastAPI):**

```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

The API runs at `http://127.0.0.1:8000` (interactive docs at `http://127.0.0.1:8000/docs`).

**Terminal 2 — Start the Frontend (React + Vite):**

```bash
cd frontend
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## 🌐 Pages & Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing Page |
| `/about` | Public & Logged-in | About Us & 7-step ML workflow diagram |
| `/login` | Public | User login |
| `/register` | Public | Create a new account |
| `/dashboard` | Login Required | Welcome banner, KPIs, Message Checker, Analytics & Recent Checks |
| `/checker` | Login Required | Focused Message Checker page |
| `/history` | Login Required | Searchable, filterable personal email history |
| `/account` | Login Required | Profile details & private activity summary |

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | API status & model loaded info |
| `GET` | `/health` | Public | Health check |
| `POST` | `/auth/register` | Public | Create account & start session |
| `POST` | `/auth/login` | Public | Sign in & receive session token |
| `POST` | `/auth/logout` | Optional | Revoke current session token |
| `GET` | `/auth/me` | Required | Current user profile & counts |
| `POST` | `/analyze` | Required | Classify email & save to user's history |
| `GET` | `/stats` | Required | User-specific stats & real model metrics |
| `GET` | `/history` | Required | List current user's analyzed emails |
| `GET` | `/history/{id}` | Required | Get one saved email (owner only) |
| `POST` | `/history/{id}/feedback` | Required | Toggle `wrong_result` feedback (owner only) |

---

## 🔄 Retraining the Model (Optional)

The repository already includes a trained `backend/spam_model.pkl` and cached `backend/model_metrics.json`. If you ever update `dataset/emails.csv` and want to retrain:

```bash
cd backend
python train_model.py
```

---

## 🔒 Security & Limitations

- **Password Security:** Passwords are salted and hashed with PBKDF2-SHA256 before being stored. Raw passwords and password hashes are never returned by the API.
- **Session Handling:** Session tokens are hashed with HMAC-SHA256 using `MAILGUARD_SECRET_KEY` before being saved in SQLite, and revoked immediately on logout.
- **Privacy:** All history, feedback, and dashboard queries are scoped to the authenticated user on the backend.
- **Model Scope:** Trained on a historical email corpus (SpamAssassin). Newer phishing styles may look different, so treat predictions as a helpful second opinion—not a 100% guarantee of safety.
- **Local Development:** Keep `backend/.env` and `backend/mailguard.db` private (both are already listed in `.gitignore`).

---

## 📄 License

This project is built as an educational and portfolio full-stack NLP web application. Feel free to explore, learn from, and customize it.

