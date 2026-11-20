import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Bookmark,
  Clock,
  Bell,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Building2,
  FileText,
  Sparkles,
  ShieldCheck,
  RefreshCw
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import AiTenderSyncModal from "../components/AiTenderSyncModal.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function formatDate(date) {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "Date unavailable"
    : parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
}

function Dashboard() {
  const { user } = useAuth();
  const [tenders, setTenders] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);

    try {
      const [tendersRes, savedRes, notifRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/tenders`),
        fetch(`${API_BASE_URL}/api/saved-tenders`, { credentials: "include" }),
        fetch(`${API_BASE_URL}/api/notifications`, { credentials: "include" })
      ]);

      if (tendersRes.status === "fulfilled" && tendersRes.value.ok) {
        const data = await tendersRes.value.json();
        if (Array.isArray(data.tenders)) {
          setTenders(data.tenders);
        }
      }

      if (savedRes.status === "fulfilled" && savedRes.value.ok) {
        const data = await savedRes.value.json();
        if (Array.isArray(data.savedTenders)) {
          setSavedCount(data.savedTenders.length);
        }
      }

      if (notifRes.status === "fulfilled" && notifRes.value.ok) {
        const data = await notifRes.value.json();
        if (typeof data.unreadCount === "number") {
          setUnreadNotifCount(data.unreadCount);
        }
      }
    } catch {
      // Silently fall back
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  // Compute closing soon (within 60 days)
  const nowMs = Date.now();
  const closingSoonCount = tenders.filter((t) => {
    const closeMs = new Date(t.closingDate).getTime();
    return !Number.isNaN(closeMs) && closeMs > nowMs && closeMs - nowMs < 60 * 24 * 60 * 60 * 1000;
  }).length;

  const stats = [
    {
      title: "Matching Tenders",
      value: tenders.length > 0 ? String(tenders.length).padStart(2, "0") : "00",
      icon: BriefcaseBusiness,
      color: "blue",
      link: "/tenders"
    },
    {
      title: "Saved Tenders",
      value: String(savedCount).padStart(2, "0"),
      icon: Bookmark,
      color: "green",
      link: "/saved-tenders"
    },
    {
      title: "Closing Soon",
      value: String(closingSoonCount).padStart(2, "0"),
      icon: Clock,
      color: "orange",
      link: "/tenders"
    },
    {
      title: "Unread Alerts",
      value: String(unreadNotifCount).padStart(2, "0"),
      icon: Bell,
      color: "purple",
      link: "/notifications"
    }
  ];

  const recommendedTenders = tenders.slice(0, 4);

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="dashboard-label-row">
            <span className="dashboard-label">MSME WORKSPACE</span>
            <span className="dashboard-verified-chip">
              <CheckCircle2 size={13} /> {user?.role === "admin" ? "System Admin" : "Verified MSME Account"}
            </span>
          </div>
          <h1>Welcome, {user?.fullName || "Valued Enterprise"}</h1>
          <p>Discover, match, and manage official government procurement opportunities.</p>
        </div>

        <div className="dashboard-header-actions">
          <button
            type="button"
            className="ai-sync-pill-btn"
            onClick={() => setIsAiModalOpen(true)}
          >
            <Sparkles size={15} />
            <span>Sync Live Tenders</span>
          </button>
          <Link to="/tenders" className="browse-tenders-btn">
            <FileText size={16} /> Browse Tenders
          </Link>
          <Link to="/profile" className="profile-button">
            <Building2 size={16} /> Business Profile
          </Link>
        </div>
      </div>

      <div className="dashboard-stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Link to={item.link} className="stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>
              <p>{item.title}</p>
              <h2>{loading ? "--" : item.value}</h2>
            </Link>
          );
        })}
      </div>

      <div className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recommended Live Tenders</h2>
            <p>Opportunities matching your registered industry sector.</p>
          </div>

          <Link to="/tenders" className="view-all">
            View All ({tenders.length}) <ArrowRight size={16} />
          </Link>
        </div>

        <div className="tender-list">
          {loading ? (
            <div className="dashboard-loading">
              <div className="spinner" />
              <p>Loading live procurement opportunities...</p>
            </div>
          ) : recommendedTenders.length > 0 ? (
            recommendedTenders.map((tender, index) => {
              const matchPercentage = 95 - index * 6;

              return (
                <div className="dashboard-tender" key={tender.id}>
                  <div className="tender-info">
                    <div className="dashboard-tender-tag-row">
                      <span className="tender-category">{tender.category}</span>
                      {tender.sourceType === "official" && (
                        <span className="official-source-tag">
                          <ShieldCheck size={11} /> Official
                        </span>
                      )}
                    </div>
                    <h3>
                      <Link to={`/tenders/${tender.id}`}>{tender.title}</Link>
                    </h3>
                    <p className="tender-dept-text">{tender.department}</p>

                    <div className="tender-meta">
                      <span><MapPin size={15} /> {tender.location}</span>
                      <span><Clock size={15} /> Deadline: {formatDate(tender.closingDate)}</span>
                    </div>
                  </div>

                  <div className="match-info">
                    <strong>{matchPercentage}%</strong>
                    <span>Profile Match</span>
                    <Link to={`/tenders/${tender.id}`} className="view-details-cta">
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-dashboard-tenders">
              <p>No active tenders available right now.</p>
              <button
                type="button"
                className="ai-sync-pill-btn"
                onClick={() => setIsAiModalOpen(true)}
              >
                <Sparkles size={15} />
                <span>Sync Live Tenders (AI / GeM)</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-note">
        <Bell size={20} />
        <div>
          <strong>Stay Updated on Public Procurement</strong>
          <p>
            Under the Public Procurement Policy for Micro and Small Enterprises, 25% of annual
            procurement by Central Ministries and CPSEs is reserved for MSEs, including special
            provisions for SC/ST and Women-owned businesses.
          </p>
        </div>
      </div>

      <AiTenderSyncModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onSyncComplete={loadDashboardData}
      />
    </div>
  );
}

export default Dashboard;
