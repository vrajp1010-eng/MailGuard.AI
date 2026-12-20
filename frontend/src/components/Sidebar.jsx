import { useState, useEffect, useRef } from "react";
import {
    ShieldLogoIcon,
    DashboardIcon,
    MailCheckIcon,
    HistoryIcon,
    InfoIcon,
    CloseIcon,
    UserIcon,
    LogOutIcon,
    ChevronUpDownIcon,
} from "./Icons";

const NAV_ITEMS = [
    { id: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
    { id: "/checker", label: "Message Checker", Icon: MailCheckIcon },
    { id: "/history", label: "History", Icon: HistoryIcon },
    { id: "/about", label: "About MailGuard", Icon: InfoIcon },
];

export function getInitials(fullName) {
    if (!fullName) return "U";
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Sidebar({ currentPath, onNavigate, mobileOpen, onCloseMobile, user, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    function handleSelect(path) {
        setMenuOpen(false);
        onNavigate(path);
        onCloseMobile();
    }

    const displayName = user?.full_name || "Account";
    const initials = getInitials(displayName);

    return (
        <>
            {mobileOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={onCloseMobile}
                    aria-hidden="true"
                />
            )}

            <aside className={`sidebar ${mobileOpen ? "open" : ""}`} aria-label="Primary navigation">
                <div className="sidebar-top">
                    <button
                        type="button"
                        className="brand-button"
                        onClick={() => handleSelect("/dashboard")}
                    >
                        <div className="brand-logo">
                            <ShieldLogoIcon size={19} />
                        </div>
                        <div className="brand-copy">
                            <span className="brand-name">MailGuard.AI</span>
                            <span className="brand-tagline">Email Safety</span>
                        </div>
                    </button>

                    <button
                        type="button"
                        className="sidebar-close-btn"
                        onClick={onCloseMobile}
                        aria-label="Close navigation menu"
                    >
                        <CloseIcon size={18} />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    <span className="sidebar-section-label">Menu</span>
                    {NAV_ITEMS.map(({ id, label, Icon }) => {
                        const isActive = currentPath === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                className={`nav-item ${isActive ? "active" : ""}`}
                                onClick={() => handleSelect(id)}
                                aria-current={isActive ? "page" : undefined}
                            >
                                <span className="nav-item-icon">
                                    <Icon size={18} />
                                </span>
                                <span className="nav-item-label">{label}</span>
                            </button>
                        );
                    })}
                </nav>

                {/* User Account Section replacing Scanner Connected */}
                <div className="sidebar-account" ref={menuRef}>
                    {menuOpen && (
                        <div className="account-dropdown" role="menu" aria-label="Account menu">
                            <button
                                type="button"
                                className="account-dropdown-item"
                                role="menuitem"
                                onClick={() => handleSelect("/account")}
                            >
                                <UserIcon size={15} />
                                <span>My Account</span>
                            </button>
                            <div className="account-dropdown-divider" />
                            <button
                                type="button"
                                className="account-dropdown-item danger"
                                role="menuitem"
                                onClick={() => {
                                    setMenuOpen(false);
                                    onCloseMobile();
                                    onLogout();
                                }}
                            >
                                <LogOutIcon size={15} />
                                <span>Logout</span>
                            </button>
                        </div>
                    )}

                    <button
                        type="button"
                        className={`account-trigger ${menuOpen || currentPath === "/account" ? "active" : ""}`}
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-expanded={menuOpen}
                        aria-haspopup="menu"
                    >
                        <span className="user-avatar-circle" aria-hidden="true">
                            {initials}
                        </span>
                        <span className="account-trigger-meta">
                            <span className="account-trigger-name">{displayName}</span>
                            <span className="account-trigger-sub">Account</span>
                        </span>
                        <span className="account-trigger-chevron">
                            <ChevronUpDownIcon size={15} />
                        </span>
                    </button>
                </div>
            </aside>
        </>
    );
}

export default Sidebar;
