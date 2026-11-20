import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Building2,
  IndianRupee,
  FileText,
  Bookmark,
  BookmarkCheck,
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  Check
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
}

function TenderDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchTender = async () => {
      setLoading(true);
      setError("");
      setTender(null);

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/tenders/${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Tender not found.");
        }

        if (!data.tender || typeof data.tender !== "object") {
          throw new Error("The server returned invalid tender details.");
        }

        setTender(data.tender);
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "Failed to fetch tender details."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTender();

    return () => controller.abort();
  }, [id]);

  // Check if tender is already saved by current user
  useEffect(() => {
    if (!user || !id) return;

    let active = true;
    const checkSavedStatus = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/saved-tenders/check/${encodeURIComponent(id)}`,
          { credentials: "include" }
        );
        if (response.ok) {
          const data = await response.json();
          if (active && data.success) {
            setIsSaved(Boolean(data.saved));
          }
        }
      } catch {
        // Silently catch check error
      }
    };

    checkSavedStatus();
    return () => { active = false; };
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!user) {
      setFeedback({
        type: "error",
        text: "Please login to bookmark and save tenders."
      });
      return;
    }

    setSavingAction(true);
    setFeedback(null);

    try {
      if (isSaved) {
        // Unsave
        const response = await fetch(
          `${API_BASE_URL}/api/saved-tenders/${encodeURIComponent(id)}`,
          {
            method: "DELETE",
            credentials: "include"
          }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to remove saved tender.");
        }
        setIsSaved(false);
        setFeedback({
          type: "success",
          text: "Tender removed from your saved list."
        });
      } else {
        // Save
        const response = await fetch(`${API_BASE_URL}/api/saved-tenders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tenderId: id })
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Failed to save tender.");
        }
        setIsSaved(true);
        setFeedback({
          type: "success",
          text: "Tender saved to your bookmarks successfully!"
        });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Action failed."
      });
    } finally {
      setSavingAction(false);
    }
  };

  if (loading) {
    return (
      <div className="tender-detail-loading">
        <div className="spinner" />
        <p>Retrieving tender specification...</p>
      </div>
    );
  }

  if (error || !tender) {
    return (
      <div className="tender-not-found">
        <h2>{error || "Tender not found."}</h2>
        <p>The opportunity you are looking for may have been archived or does not exist.</p>
        <Link to="/tenders" className="back-link-btn">Back to Tenders</Link>
      </div>
    );
  }

  const estimatedValue = Number(tender.estimatedValue);
  const formattedValue = Number.isFinite(estimatedValue)
    ? `₹${estimatedValue.toLocaleString("en-IN")}`
    : "Not specified";
  const requirements = Array.isArray(tender.requirements)
    ? tender.requirements
    : [];

  return (
    <div className="tender-detail-page">
      <div className="detail-top-nav">
        <Link to="/tenders" className="back-link">
          <ArrowLeft size={16} /> Back to All Tenders
        </Link>
        <div className="tender-breadcrumb">
          <span>Tenders</span> / <span>{tender.category}</span> / <span className="active-breadcrumb">{tender.id}</span>
        </div>
      </div>

      <div className="detail-header">
        <div className="detail-header-tags">
          <span className="tender-category">{tender.category}</span>
          <span className={`status-badge-pill ${tender.status?.toLowerCase() || 'open'}`}>
            ● {tender.status || 'Open'}
          </span>
          <span className="source-pill">
            <ShieldCheck size={13} /> {tender.sourceType === 'official' ? 'Official Portal' : 'Demonstration'}
          </span>
        </div>

        <h1>{tender.title}</h1>
        <p className="tender-dept-subtitle">
          <Building2 size={18} /> {tender.department}
        </p>

        {tender.sourceType === "demo" && (
          <div className="demo-notice-bar">
            <span>ℹ️ Demonstration notice — verified live opportunities will have an "Official Portal" badge.</span>
          </div>
        )}
      </div>

      <div className="detail-layout">
        <main className="detail-main">
          <section className="detail-card">
            <h2><FileText size={20} /> Tender Scope &amp; Specifications</h2>
            <p className="tender-full-description">{tender.description}</p>

            <div className="overview-grid">
              <div className="overview-item">
                <Building2 size={19} className="item-icon" />
                <div>
                  <span>Issuing Department</span>
                  <strong>{tender.department}</strong>
                </div>
              </div>
              <div className="overview-item">
                <MapPin size={19} className="item-icon" />
                <div>
                  <span>Location / State</span>
                  <strong>{tender.location}</strong>
                </div>
              </div>
              <div className="overview-item">
                <IndianRupee size={19} className="item-icon" />
                <div>
                  <span>Estimated Contract Value</span>
                  <strong>{formattedValue}</strong>
                </div>
              </div>
              <div className="overview-item">
                <Calendar size={19} className="item-icon" />
                <div>
                  <span>Published Date</span>
                  <strong>{formatDate(tender.publishDate)}</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="detail-card">
            <h2>Mandatory Bidder Requirements &amp; Eligibility</h2>
            <p className="section-subtext">Review qualifications before preparing your bid submission documents.</p>

            {requirements.length > 0 ? (
              <ul className="requirement-list">
                {requirements.map((requirement, index) => (
                  <li key={`${requirement}-${index}`}>
                    <CheckCircle size={18} className="req-check-icon" />
                    <span>{requirement}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Standard Central/State Public Procurement guidelines apply.</p>
            )}
          </section>

          <section className="detail-card">
            <h2>Important Bidder Instructions</h2>
            <p>
              Under the Public Procurement Policy for Micro and Small Enterprises (MSEs) Order,
              registered MSMEs are entitled to exemption from payment of Earnest Money Deposit (EMD)
              and waiver of tender fee, subject to submission of valid Udyam Registration Certificate.
            </p>
          </section>
        </main>

        <aside className="detail-sidebar">
          <div className="deadline-card">
            <h3>Submission Deadline</h3>
            <strong className="deadline-highlight">{formatDate(tender.closingDate)}</strong>

            <div className="deadline-divider"></div>

            <div className="sidebar-meta-block">
              <span>Estimated Tender Value</span>
              <h2 className="tender-value-large">{formattedValue}</h2>
            </div>

            <div className="sidebar-meta-block">
              <span>Tender Status</span>
              <p className="tender-status-text"><strong>{tender.status || 'Active & Receiving Bids'}</strong></p>
            </div>

            {feedback && (
              <div className={`action-feedback-toast ${feedback.type}`}>
                {feedback.text}
              </div>
            )}

            <button
              type="button"
              className={`save-tender-button ${isSaved ? "saved" : ""}`}
              onClick={handleToggleSave}
              disabled={savingAction}
            >
              {savingAction ? (
                <span>Updating bookmark...</span>
              ) : isSaved ? (
                <>
                  <BookmarkCheck size={18} />
                  <span>★ Saved in Opportunities (Click to Unsave)</span>
                </>
              ) : (
                <>
                  <Bookmark size={18} />
                  <span>Save to My Opportunities</span>
                </>
              )}
            </button>

            <a
              href={tender.sourceUrl || "https://gem.gov.in"}
              target="_blank"
              rel="noopener noreferrer"
              className="official-link"
            >
              <span>Visit Official E-Tender Portal</span>
              <ExternalLink size={15} />
            </a>

            <p className="official-link-note">
              Bids must be submitted digitally through the designated government portal using a Class 3 DSC.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default TenderDetails;
