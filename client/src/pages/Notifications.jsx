import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Calendar,
  BriefcaseBusiness,
  CheckCheck,
  Trash2,
  ExternalLink,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  RefreshCw
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function formatTimeAgo(dateString) {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "Recently";

  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours === 1) return "1 hour ago";
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}

function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const fetchNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications`, {
        credentials: "include"
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load notifications.");
      }

      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const markAllRead = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/notifications/read-all`, {
        method: "PATCH",
        credentials: "include"
      });
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true }))
      );
    } catch {
      // Silently ignore or update locally
      setNotifications((previous) =>
        previous.map((item) => ({ ...item, read: true }))
      );
    }
  };

  const markOneRead = async (id) => {
    try {
      await fetch(`${API_BASE_URL}/api/notifications/${id}/read`, {
        method: "PATCH",
        credentials: "include"
      });
      setNotifications((previous) =>
        previous.map((item) => (item.id === id ? { ...item, read: true } : item))
      );
    } catch {
      // Ignore
    }
  };

  const handleNotificationClick = async (item) => {
    if (!item.read) {
      markOneRead(item.id);
    }

    // Direct navigation to tender or target link
    if (item.tenderId) {
      navigate(`/tenders/${item.tenderId}`);
    } else if (item.link) {
      navigate(item.link);
    }
  };

  const removeNotification = async (e, id) => {
    e.stopPropagation(); // Don't trigger card navigation

    try {
      const response = await fetch(`${API_BASE_URL}/api/notifications/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      if (response.ok) {
        setNotifications((previous) =>
          previous.filter((item) => item.id !== id)
        );
      }
    } catch {
      // Local fallback
      setNotifications((previous) =>
        previous.filter((item) => item.id !== id)
      );
    }
  };

  const getIcon = (type) => {
    if (type === "deadline") return <Calendar size={20} />;
    if (type === "profile") return <BriefcaseBusiness size={20} />;
    if (type === "match") return <Sparkles size={20} />;
    return <Bell size={20} />;
  };

  return (
    <div className="notification-page">
      <div className="notification-header">
        <div>
          <p className="dashboard-label">PROCUREMENT ALERTS</p>
          <h1>Notifications &amp; Tender Updates</h1>
          <p>Real-time alerts on matching tenders, closing deadlines, and compliance updates.</p>
        </div>

        <div className="notification-header-actions">
          <button
            type="button"
            className="refresh-btn"
            onClick={fetchNotifications}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            <span>Refresh</span>
          </button>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="mark-read-button"
            >
              <CheckCheck size={16} />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>
      </div>

      <div className="notification-summary">
        <div className="notification-summary-icon">
          <Bell size={24} />
        </div>
        <div>
          <strong>{unreadCount}</strong>
          <span>Unread Notifications ({notifications.length} Total)</span>
        </div>
      </div>

      {loading ? (
        <div className="notification-loading">
          <div className="spinner" />
          <p>Loading your alerts...</p>
        </div>
      ) : error ? (
        <div className="notification-error">
          <p>{error}</p>
          <button onClick={fetchNotifications}>Retry</button>
        </div>
      ) : (
        <div className="notification-list">
          {notifications.length > 0 ? (
            notifications.map((item) => {
              const isClickable = Boolean(item.tenderId || item.link);

              return (
                <div
                  key={item.id}
                  className={`notification-card ${!item.read ? "unread" : ""} ${isClickable ? "clickable" : ""}`}
                  onClick={() => handleNotificationClick(item)}
                  title={isClickable ? "Click to open tender opportunity directly" : ""}
                  role={isClickable ? "button" : "article"}
                  tabIndex={isClickable ? 0 : undefined}
                >
                  <div className={`notification-icon ${item.type || 'tender'}`}>
                    {getIcon(item.type)}
                  </div>

                  <div className="notification-content">
                    <div className="notification-title-row">
                      <h3>{item.title}</h3>
                      {item.tenderId && (
                        <span className="direct-tender-badge">
                          <span>View Tender</span>
                          <ArrowRight size={13} />
                        </span>
                      )}
                    </div>
                    <p>{item.message}</p>
                    <span className="notification-time">{formatTimeAgo(item.createdAt)}</span>
                  </div>

                  <div className="notification-actions">
                    {!item.read && <span className="unread-dot" title="Unread"></span>}

                    <button
                      type="button"
                      className="delete-notif-btn"
                      onClick={(e) => removeNotification(e, item.id)}
                      title="Dismiss notification"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-notifications">
              <div className="empty-icon-box">
                <Bell size={40} />
              </div>
              <h3>No Notifications</h3>
              <p>You are all caught up! New tender matches and deadline reminders will appear here.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Notifications;
