import { useState, useEffect, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import PublicLayout from "./components/PublicLayout";
import LandingPage from "./pages/LandingPage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import Dashboard from "./pages/Dashboard";
import CheckerPage from "./pages/CheckerPage";
import HistoryPage from "./pages/HistoryPage";
import AboutPage from "./pages/AboutPage";
import AccountPage from "./pages/AccountPage";
import { MenuIcon } from "./components/Icons";
import {
    getStoredToken,
    setStoredToken,
    setUnauthorizedHandler,
    fetchMeApi,
    logoutApi,
    analyzeEmailApi,
    fetchStatsApi,
    fetchHistoryApi,
    updateFeedbackApi,
} from "./api";

const PUBLIC_PATHS = new Set(["/", "/about", "/login", "/register"]);
const PROTECTED_PATHS = new Set(["/dashboard", "/checker", "/history", "/account"]);

const PAGE_TITLES = {
    "/dashboard": "Dashboard",
    "/checker": "Message Checker",
    "/history": "History",
    "/about": "About MailGuard",
    "/account": "My Account",
};

function normalizePath(pathname) {
    if (!pathname || pathname === "/") return "/";
    const cleaned = pathname.replace(/\/+$/, "");
    if (PUBLIC_PATHS.has(cleaned) || PROTECTED_PATHS.has(cleaned)) {
        return cleaned;
    }
    return "/";
}

function App() {
    const [currentPath, setCurrentPath] = useState(() =>
        normalizePath(window.location.pathname)
    );
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const [user, setUser] = useState(null);
    const [authChecking, setAuthChecking] = useState(() => Boolean(getStoredToken()));

    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [latestResult, setLatestResult] = useState(null);
    const [checking, setChecking] = useState(false);
    const [checkError, setCheckError] = useState("");
    const [feedbackLoadingId, setFeedbackLoadingId] = useState(null);

    const navigate = useCallback((to, { replace = false } = {}) => {
        const next = normalizePath(to);
        if (window.location.pathname !== next) {
            if (replace) {
                window.history.replaceState({}, "", next);
            } else {
                window.history.pushState({}, "", next);
            }
        }
        setCurrentPath(next);
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const clearSessionData = useCallback(() => {
        setStoredToken("");
        setUser(null);
        setStats(null);
        setHistory([]);
        setLatestResult(null);
        setCheckError("");
    }, []);

    const handleLogout = useCallback(async () => {
        await logoutApi();
        clearSessionData();
        navigate("/login", { replace: true });
    }, [clearSessionData, navigate]);

    const loadUserData = useCallback(async () => {
        try {
            const [statsData, historyData] = await Promise.all([
                fetchStatsApi(),
                fetchHistoryApi(),
            ]);
            setStats(statsData);
            setHistory(historyData.items || []);
        } catch {
            // Handled by unauthorizedHandler if 401
        }
    }, []);

    // Global 401 handler — instantly clears private data and sends user to login
    useEffect(() => {
        setUnauthorizedHandler(() => {
            clearSessionData();
            navigate("/login", { replace: true });
        });
    }, [clearSessionData, navigate]);

    // Browser back/forward navigation support
    useEffect(() => {
        function handlePopState() {
            setCurrentPath(normalizePath(window.location.pathname));
        }
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    // Restore session on initial page load
    useEffect(() => {
        let cancelled = false;
        async function restoreSession() {
            const token = getStoredToken();
            if (!token) {
                setAuthChecking(false);
                return;
            }
            try {
                const profile = await fetchMeApi();
                if (!cancelled) {
                    setUser(profile);
                    await loadUserData();
                }
            } catch {
                if (!cancelled) {
                    clearSessionData();
                }
            } finally {
                if (!cancelled) {
                    setAuthChecking(false);
                }
            }
        }
        restoreSession();
        return () => {
            cancelled = true;
        };
    }, [clearSessionData, loadUserData]);

    // Route protection: redirect unauthenticated visitors from private pages to /login
    useEffect(() => {
        if (authChecking) return;
        if (!user && PROTECTED_PATHS.has(currentPath)) {
            navigate("/login", { replace: true });
        } else if (user && (currentPath === "/login" || currentPath === "/register")) {
            navigate("/dashboard", { replace: true });
        }
    }, [authChecking, user, currentPath, navigate]);

    async function handleAuthSuccess(token, authenticatedUser) {
        setStoredToken(token);
        setUser(authenticatedUser);
        setStats(null);
        setHistory([]);
        setLatestResult(null);
        setCheckError("");
        navigate("/dashboard", { replace: true });
        await loadUserData();
    }

    async function handleCheckEmail(payload) {
        setChecking(true);
        setCheckError("");
        setLatestResult(null);

        try {
            const data = await analyzeEmailApi(payload);
            setLatestResult(data);
            await loadUserData();
        } catch (err) {
            const msg = err?.message || "";
            if (msg.toLowerCase().includes("failed to fetch") || msg.toLowerCase().includes("network")) {
                setCheckError(
                    "Could not connect to the MailGuard backend. Please make sure the FastAPI server is running on port 8000."
                );
            } else {
                setCheckError(msg || "Something went wrong while checking this email.");
            }
        } finally {
            setChecking(false);
        }
    }

    async function handleToggleFeedback(item) {
        const nextFeedback = item.feedback === "wrong_result" ? null : "wrong_result";
        setFeedbackLoadingId(item.id);
        try {
            const updated = await updateFeedbackApi(item.id, nextFeedback);
            setHistory((prev) =>
                prev.map((row) => (row.id === updated.id ? updated : row))
            );
            await loadUserData();
        } catch {
            // Leave existing state unchanged if request fails
        } finally {
            setFeedbackLoadingId(null);
        }
    }

    if (authChecking) {
        return (
            <div className="auth-boot-screen">
                <div className="spinner-lg" aria-hidden="true" />
                <p>Loading MailGuard.AI...</p>
            </div>
        );
    }

    // Public Pages (Landing, Login, Register, and unauthenticated About Us)
    if (
        currentPath === "/" ||
        currentPath === "/login" ||
        currentPath === "/register" ||
        (currentPath === "/about" && !user)
    ) {
        return (
            <PublicLayout
                currentPath={currentPath}
                onNavigate={navigate}
                user={user}
                onLogout={handleLogout}
            >
                {currentPath === "/" && (
                    <LandingPage onNavigate={navigate} user={user} />
                )}
                {currentPath === "/about" && (
                    <AboutPage inDashboard={false} />
                )}
                {currentPath === "/login" && (
                    <LoginPage
                        onAuthSuccess={handleAuthSuccess}
                        onNavigate={navigate}
                    />
                )}
                {currentPath === "/register" && (
                    <RegisterPage
                        onAuthSuccess={handleAuthSuccess}
                        onNavigate={navigate}
                    />
                )}
            </PublicLayout>
        );
    }

    // Guard against flashing protected content before redirect effect fires
    if (!user) {
        return null;
    }

    // Protected Dashboard Shell
    return (
        <div className="app-shell">
            <Sidebar
                currentPath={currentPath}
                onNavigate={navigate}
                mobileOpen={mobileMenuOpen}
                onCloseMobile={() => setMobileMenuOpen(false)}
                user={user}
                onLogout={handleLogout}
            />

            <div className="app-main">
                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            type="button"
                            className="mobile-menu-btn"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-label="Open navigation menu"
                        >
                            <MenuIcon size={20} />
                        </button>
                        <div className="topbar-title-group">
                            <span className="topbar-breadcrumb">MailGuard.AI</span>
                            <span className="topbar-sep">/</span>
                            <span className="topbar-page-title">
                                {PAGE_TITLES[currentPath] || "Dashboard"}
                            </span>
                        </div>
                    </div>

                    <div className="topbar-right">
                        {currentPath !== "/checker" && (
                            <button
                                type="button"
                                className="topbar-cta"
                                onClick={() => navigate("/checker")}
                            >
                                Check an Email
                            </button>
                        )}
                    </div>
                </header>

                <main className="main-content">
                    {currentPath === "/dashboard" && (
                        <Dashboard
                            stats={stats}
                            history={history}
                            latestResult={latestResult}
                            loading={checking}
                            error={checkError}
                            onCheckEmail={handleCheckEmail}
                            onClearResult={() => {
                                setLatestResult(null);
                                setCheckError("");
                            }}
                            onNavigate={navigate}
                        />
                    )}

                    {currentPath === "/checker" && (
                        <CheckerPage
                            latestResult={latestResult}
                            loading={checking}
                            error={checkError}
                            onCheckEmail={handleCheckEmail}
                            onClearResult={() => {
                                setLatestResult(null);
                                setCheckError("");
                            }}
                        />
                    )}

                    {currentPath === "/history" && (
                        <HistoryPage
                            history={history}
                            onToggleFeedback={handleToggleFeedback}
                            onNavigate={navigate}
                            feedbackLoadingId={feedbackLoadingId}
                        />
                    )}

                    {currentPath === "/account" && (
                        <AccountPage
                            user={user}
                            stats={stats}
                            onNavigate={navigate}
                            onLogout={handleLogout}
                        />
                    )}

                    {currentPath === "/about" && <AboutPage inDashboard={true} />}
                </main>
            </div>
        </div>
    );
}

export default App;
