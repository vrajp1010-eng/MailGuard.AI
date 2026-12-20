import { useState } from "react";
import { ShieldLogoIcon, AlertTriangleIcon, ArrowRightIcon } from "../components/Icons";
import { loginApi, registerApi } from "../api";

export function LoginPage({ onAuthSuccess, onNavigate }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter both your email address and password.");
            return;
        }

        setLoading(true);
        try {
            const data = await loginApi({
                email: email.trim(),
                password,
            });
            onAuthSuccess(data.token, data.user);
        } catch (err) {
            const msg = err?.message || "";
            if (msg.toLowerCase().includes("failed to fetch")) {
                setError("Could not reach the server. Please make sure the backend API is running.");
            } else {
                setError(msg || "Invalid email address or password.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page fade-in">
            <div className="auth-card">
                <div className="auth-card-head">
                    <div className="auth-logo-wrap">
                        <ShieldLogoIcon size={22} />
                    </div>
                    <h1>Welcome back</h1>
                    <p>Log in to access your MailGuard.AI dashboard and private history.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="field-group">
                        <label htmlFor="login-email" className="field-label">
                            Email Address
                        </label>
                        <input
                            id="login-email"
                            type="email"
                            className="field-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="login-password" className="field-label">
                            Password
                        </label>
                        <input
                            id="login-password"
                            type="password"
                            className="field-input"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <div className="inline-alert error" role="alert">
                            <AlertTriangleIcon size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-sm" aria-hidden="true" />
                                <span>Logging in...</span>
                            </>
                        ) : (
                            <>
                                <span>Login</span>
                                <ArrowRightIcon size={16} />
                            </>
                        )}
                    </button>
                </form>

                <p className="auth-switch-text">
                    Don&apos;t have an account?{" "}
                    <button
                        type="button"
                        className="auth-switch-link"
                        onClick={() => onNavigate("/register")}
                    >
                        Create one
                    </button>
                </p>
            </div>
        </div>
    );
}

export function RegisterPage({ onAuthSuccess, onNavigate }) {
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (fullName.trim().length < 2) {
            setError("Please enter your full name (at least 2 characters).");
            return;
        }
        if (!email.trim() || !email.includes("@")) {
            setError("Please enter a valid email address.");
            return;
        }
        if (password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Password and Confirm Password do not match.");
            return;
        }

        setLoading(true);
        try {
            const data = await registerApi({
                full_name: fullName.trim(),
                email: email.trim(),
                password,
                confirm_password: confirmPassword,
            });
            onAuthSuccess(data.token, data.user);
        } catch (err) {
            const msg = err?.message || "";
            if (msg.toLowerCase().includes("failed to fetch")) {
                setError("Could not reach the server. Please make sure the backend API is running.");
            } else {
                setError(msg || "Unable to create your account. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page fade-in">
            <div className="auth-card">
                <div className="auth-card-head">
                    <div className="auth-logo-wrap">
                        <ShieldLogoIcon size={22} />
                    </div>
                    <h1>Create your account</h1>
                    <p>Get your own private space to check emails and track your history.</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="field-group">
                        <label htmlFor="reg-name" className="field-label">
                            Full Name
                        </label>
                        <input
                            id="reg-name"
                            type="text"
                            className="field-input"
                            placeholder="Jane Doe"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            autoComplete="name"
                            required
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="reg-email" className="field-label">
                            Email Address
                        </label>
                        <input
                            id="reg-email"
                            type="email"
                            className="field-input"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="reg-password" className="field-label">
                            Password
                        </label>
                        <input
                            id="reg-password"
                            type="password"
                            className="field-input"
                            placeholder="At least 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="reg-confirm" className="field-label">
                            Confirm Password
                        </label>
                        <input
                            id="reg-confirm"
                            type="password"
                            className="field-input"
                            placeholder="Re-enter your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    {error && (
                        <div className="inline-alert error" role="alert">
                            <AlertTriangleIcon size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="btn btn-primary auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-sm" aria-hidden="true" />
                                <span>Creating Account...</span>
                            </>
                        ) : (
                            <>
                                <span>Get Started</span>
                                <ArrowRightIcon size={16} />
                            </>
                        )}
                    </button>
                </form>

                <p className="auth-switch-text">
                    Already have an account?{" "}
                    <button
                        type="button"
                        className="auth-switch-link"
                        onClick={() => onNavigate("/login")}
                    >
                        Log in
                    </button>
                </p>
            </div>
        </div>
    );
}

