import { useEffect, useState } from "react";
import {
  Bookmark,
  MapPin,
  Calendar,
  Trash2,
  ArrowRight,
  Building2,
  IndianRupee,
  RefreshCw,
  ExternalLink
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
}

function SavedTenders() {
  const { user } = useAuth();
  const [savedTenders, setSavedTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fetchSavedTenders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/saved-tenders`, {
        credentials: "include"
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load saved tenders.");
      }

      setSavedTenders(Array.isArray(data.savedTenders) ? data.savedTenders : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load saved tenders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedTenders();
  }, []);

  const handleRemoveTender = async (targetTender) => {
    const removeId = targetTender.savedId || targetTender.id;
    setRemovingId(removeId);
    setFeedback(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/saved-tenders/${encodeURIComponent(removeId)}`,
        {
          method: "DELETE",
          credentials: "include"
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove saved tender.");
      }

      setSavedTenders((previous) =>
        previous.filter((item) => (item.savedId || item.id) !== removeId && item.id !== targetTender.id)
      );

      setFeedback({
        type: "success",
        text: `Removed "${targetTender.title}" from saved opportunities.`
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete saved tender."
      });
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="saved-page">
      <div className="saved-header">
        <div>
          <p className="dashboard-label">MY OPPORTUNITIES</p>
          <h1>Saved Tenders</h1>
          <p>Review, track, and manage government procurement notices you have bookmarked.</p>
        </div>

        <button
          type="button"
          className="refresh-btn"
          onClick={fetchSavedTenders}
          disabled={loading}
          title="Refresh saved tenders"
        >
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {feedback && (
        <div className={`action-feedback-toast ${feedback.type}`}>
          {feedback.text}
        </div>
      )}

      <div className="saved-summary">
        <div className="saved-summary-icon">
          <Bookmark size={24} />
        </div>
        <div>
          <strong>{savedTenders.length}</strong>
          <span>Bookmarked Tender Opportunities</span>
        </div>
      </div>

      {loading ? (
        <div className="saved-loading">
          <div className="spinner" />
          <p>Loading your saved opportunities...</p>
        </div>
      ) : error ? (
        <div className="saved-error">
          <p>{error}</p>
          <button onClick={fetchSavedTenders}>Retry</button>
        </div>
      ) : savedTenders.length > 0 ? (
        <div className="saved-list">
          {savedTenders.map((tender) => {
            const isRemoving = (tender.savedId || tender.id) === removingId;
            const formattedVal = tender.estimatedValue
              ? `₹${Number(tender.estimatedValue).toLocaleString("en-IN")}`
              : null;

            return (
              <div className="saved-card" key={tender.savedId || tender.id}>
                <div className="saved-card-content">
                  <div className="saved-card-top">
                    <span className="tender-category">{tender.category}</span>
                    <span className="status-badge-small">{tender.status || "Open"}</span>
                  </div>

                  <h3>{tender.title}</h3>
                  <p className="saved-dept">
                    <Building2 size={15} />
                    {tender.department}
                  </p>

                  <div className="saved-meta">
                    <span><MapPin size={15} /> {tender.location}</span>
                    <span><Calendar size={15} /> Closes: {formatDate(tender.closingDate || tender.deadline)}</span>
                    {formattedVal && (
                      <span><IndianRupee size={15} /> {formattedVal}</span>
                    )}
                  </div>

                  <div className="saved-actions-row">
                    <Link to={`/tenders/${tender.id}`} className="view-details-link">
                      <span>View Specifications</span>
                      <ArrowRight size={15} />
                    </Link>

                    {tender.sourceUrl && (
                      <a
                        href={tender.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="source-quick-link"
                      >
                        <span>Official Source</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>

                <div className="saved-card-aside">
                  <button
                    type="button"
                    className="remove-saved-btn"
                    onClick={() => handleRemoveTender(tender)}
                    disabled={isRemoving}
                    title="Remove from saved tenders"
                  >
                    <Trash2 size={16} />
                    <span>{isRemoving ? "Removing..." : "Remove"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-saved">
          <div className="empty-icon-box">
            <Bookmark size={40} />
          </div>
          <h3>No Saved Tenders Yet</h3>
          <p>
            When you find relevant tenders on the portal, click "Save to My Opportunities"
            to shortlist and monitor them here.
          </p>
          <Link to="/tenders" className="explore-tenders-btn">
            Browse Live Tenders
          </Link>
        </div>
      )}
    </div>
  );
}

export default SavedTenders;
