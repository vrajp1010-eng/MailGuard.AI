const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const TOKEN_KEY = "mailguard_auth_token";

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

export function getStoredToken() {
    try {
        return localStorage.getItem(TOKEN_KEY) || "";
    } catch {
        return "";
    }
}

export function setStoredToken(token) {
    try {
        if (token) {
            localStorage.setItem(TOKEN_KEY, token);
        } else {
            localStorage.removeItem(TOKEN_KEY);
        }
    } catch {
        // Ignore storage errors
    }
}

function authHeaders(extra = {}) {
    const token = getStoredToken();
    const headers = { ...extra };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    return headers;
}

async function parseError(response, fallback) {
    try {
        const data = await response.json();
        if (data && data.detail) return data.detail;
    } catch {
        // Ignore JSON parse errors
    }
    return fallback;
}

async function handleResponse(response, fallback, triggerAuthReset = true) {
    if (response.status === 401 && triggerAuthReset && unauthorizedHandler) {
        unauthorizedHandler();
    }
    if (!response.ok) {
        throw new Error(await parseError(response, fallback));
    }
    return response.json();
}

// ---------- Auth Endpoints ----------
export async function registerApi({ full_name, email, password, confirm_password }) {
    const response = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, email, password, confirm_password }),
    });
    return handleResponse(response, "Unable to create your account right now.", false);
}

export async function loginApi({ email, password }) {
    const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    return handleResponse(response, "Invalid email address or password.", false);
}

export async function logoutApi() {
    const token = getStoredToken();
    if (!token) return;
    try {
        await fetch(`${API_BASE}/auth/logout`, {
            method: "POST",
            headers: authHeaders(),
        });
    } catch {
        // Clear client session even if network call fails
    }
}

export async function fetchMeApi() {
    const response = await fetch(`${API_BASE}/auth/me`, {
        headers: authHeaders(),
    });
    return handleResponse(response, "Unable to load your account profile.", true);
}

// ---------- Protected App Endpoints ----------
export async function analyzeEmailApi({ sender, subject, body }) {
    const response = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ sender, subject, body }),
    });
    return handleResponse(response, "Unable to analyze this email right now.", true);
}

export async function fetchStatsApi() {
    const response = await fetch(`${API_BASE}/stats`, {
        headers: authHeaders(),
    });
    return handleResponse(response, "Unable to load dashboard stats.", true);
}

export async function fetchHistoryApi() {
    const response = await fetch(`${API_BASE}/history`, {
        headers: authHeaders(),
    });
    return handleResponse(response, "Unable to load history.", true);
}

export async function updateFeedbackApi(recordId, feedback) {
    const response = await fetch(`${API_BASE}/history/${recordId}/feedback`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ feedback }),
    });
    return handleResponse(response, "Could not save feedback.", true);
}
