import { useState } from "react";
import { ShieldLogoIcon, MenuIcon, CloseIcon } from "./Icons";

function PublicLayout({ currentPath, onNavigate, user, onLogout, children }) {
    const [menuOpen, setMenuOpen] = useState(false);

    function go(path) {
        setMenuOpen(false);
        onNavigate(path);
    }

    return (
        <div className="public-shell">
            <header className="public-nav">
                <div className="public-nav-inner">
                    <button
                        type="button"
                        className="brand-button"
                        onClick={() => go("/")}
                    >
                        <div className="brand-logo">
                            <ShieldLogoIcon size={19} />
                        </div>
                        <div className="brand-copy">
                            <span className="brand-name">MailGuard.AI</span>
                        </div>
                    </button>

                    <nav className={`public-nav-links ${menuOpen ? "open" : ""}`} aria-label="Public navigation">
                        <button
                            type="button"
                            className={`pub-link ${currentPath === "/" ? "active" : ""}`}
                            onClick={() => go("/")}
                        >
                            Home
                        </button>
                        <button
                            type="button"
                            className={`pub-link ${currentPath === "/about" ? "active" : ""}`}
                            onClick={() => go("/about")}
                        >
                            About Us
                        </button>

                        {user ? (
                            <div className="pub-nav-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => go("/dashboard")}
                                >
                                    Dashboard
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        onLogout();
                                    }}
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="pub-nav-actions">
                                <button
                                    type="button"
                                    className={`btn btn-ghost btn-sm ${currentPath === "/login" ? "active-text" : ""}`}
                                    onClick={() => go("/login")}
                                >
                                    Login
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => go("/register")}
                                >
                                    Get Started
                                </button>
                            </div>
                        )}
                    </nav>

                    <button
                        type="button"
                        className="public-menu-toggle"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                    >
                        {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
                    </button>
                </div>
            </header>

            <main className="public-main">{children}</main>

            <footer className="public-footer">
                <div className="public-footer-inner">
                    <div className="footer-brand-block">
                        <button
                            type="button"
                            className="brand-button"
                            onClick={() => go("/")}
                        >
                            <div className="brand-logo small">
                                <ShieldLogoIcon size={16} />
                            </div>
                            <span className="brand-name">MailGuard.AI</span>
                        </button>
                        <p className="footer-tagline">
                            Know What&apos;s Safe. Avoid What&apos;s Spam.
                        </p>
                    </div>

                    <div className="footer-nav-links">
                        <button type="button" onClick={() => go("/about")}>
                            About Us
                        </button>
                        <button type="button" onClick={() => go("/login")}>
                            Login
                        </button>
                        <button type="button" onClick={() => go("/register")}>
                            Get Started
                        </button>
                    </div>

                    <p className="footer-copyright">
                        &copy; {new Date().getFullYear()} MailGuard.AI. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}

export default PublicLayout;

