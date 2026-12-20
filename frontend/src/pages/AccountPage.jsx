import { getInitials } from "../components/Sidebar";
import { LockIcon, MailCheckIcon, LogOutIcon, ArrowRightIcon } from "../components/Icons";

function formatJoinedDate(iso) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

function AccountPage({ user, stats, onNavigate, onLogout }) {
    const initials = getInitials(user?.full_name);
    const historyStats = stats?.history || {
        total_checked: 0,
        spam_count: 0,
        safe_count: 0,
    };

    return (
        <div className="page-stack fade-in narrow-container">
            <div className="page-intro">
                <h1 className="page-hero-title">My Account</h1>
                <p className="page-hero-subtitle">
                    View your registered account details and private email-checking summary.
                </p>
            </div>

            <section className="card account-profile-card">
                <div className="account-profile-header">
                    <div className="account-avatar-large" aria-hidden="true">
                        {initials}
                    </div>
                    <div className="account-profile-identity">
                        <h2>{user?.full_name || "MailGuard User"}</h2>
                        <p>{user?.email || "—"}</p>
                    </div>
                </div>

                <div className="account-details-grid">
                    <div className="account-detail-box">
                        <span className="account-detail-label">Full Name</span>
                        <strong className="account-detail-value">{user?.full_name || "—"}</strong>
                    </div>
                    <div className="account-detail-box">
                        <span className="account-detail-label">Registered Email</span>
                        <strong className="account-detail-value">{user?.email || "—"}</strong>
                    </div>
                    <div className="account-detail-box">
                        <span className="account-detail-label">Member Since</span>
                        <strong className="account-detail-value">{formatJoinedDate(user?.created_at)}</strong>
                    </div>
                    <div className="account-detail-box">
                        <span className="account-detail-label">Account ID</span>
                        <strong className="account-detail-value">#{user?.id ?? "—"}</strong>
                    </div>
                </div>
            </section>

            <section className="card account-summary-card">
                <div className="card-header">
                    <h3 className="card-title">Your Activity Summary</h3>
                    <p className="card-subtitle">Private statistics calculated only from emails you checked.</p>
                </div>

                <div className="account-stats-row">
                    <div className="account-stat-tile">
                        <span>Total Checked</span>
                        <strong>{historyStats.total_checked}</strong>
                    </div>
                    <div className="account-stat-tile spam">
                        <span>Spam Detected</span>
                        <strong>{historyStats.spam_count}</strong>
                    </div>
                    <div className="account-stat-tile safe">
                        <span>Safe Emails</span>
                        <strong>{historyStats.safe_count}</strong>
                    </div>
                </div>

                <div className="account-privacy-note">
                    <LockIcon size={16} />
                    <span>
                        Your emails and history are strictly private to your account. Passwords are stored as secure hashes and are never displayed.
                    </span>
                </div>

                <div className="account-actions">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onNavigate("/checker")}
                    >
                        <MailCheckIcon size={16} />
                        <span>Check an Email</span>
                        <ArrowRightIcon size={15} />
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onLogout}
                    >
                        <LogOutIcon size={16} />
                        <span>Logout</span>
                    </button>
                </div>
            </section>
        </div>
    );
}

export default AccountPage;

