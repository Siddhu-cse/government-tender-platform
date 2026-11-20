import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Calendar,
  IndianRupee,
  Filter,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  Building2,
  ArrowRight
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AiTenderSyncModal from "../components/AiTenderSyncModal.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function TenderList() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [tenders, setTenders] = useState([]);
  const [savedTenderIds, setSavedTenderIds] = useState(new Set());
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [location, setLocation] = useState(searchParams.get("state") || searchParams.get("location") || "");
  const [sortBy, setSortBy] = useState("deadline");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const fetchTenders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/tenders`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch tenders.");
      }

      if (!Array.isArray(data.tenders)) {
        throw new Error("The server returned an invalid tender list.");
      }

      setTenders(data.tenders);
    } catch (fetchError) {
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : "Failed to fetch tenders."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedTenderIds = async () => {
    if (!user) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/saved-tenders`, {
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.savedTenders)) {
          const ids = new Set(data.savedTenders.map((item) => item.id || item.tender?.id));
          setSavedTenderIds(ids);
        }
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    fetchTenders();
    fetchSavedTenderIds();
  }, [user]);

  // Handle URL search param changes
  useEffect(() => {
    const q = searchParams.get("search");
    const cat = searchParams.get("category");
    if (q !== null) setSearch(q);
    if (cat !== null) setCategory(cat);
  }, [searchParams]);

  const handleToggleBookmark = async (e, tender) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      setToastMessage({ type: "error", text: "Please log in to save tenders." });
      return;
    }

    const tenderId = tender.id;
    const isCurrentlySaved = savedTenderIds.has(tenderId);
    setSavingId(tenderId);

    try {
      if (isCurrentlySaved) {
        // Unsave
        const res = await fetch(`${API_BASE_URL}/api/saved-tenders/${encodeURIComponent(tenderId)}`, {
          method: "DELETE",
          credentials: "include"
        });
        if (!res.ok) throw new Error("Could not remove tender.");

        setSavedTenderIds((prev) => {
          const next = new Set(prev);
          next.delete(tenderId);
          return next;
        });
        setToastMessage({ type: "success", text: `Removed "${tender.title}" from saved list.` });
      } else {
        // Save
        const res = await fetch(`${API_BASE_URL}/api/saved-tenders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ tenderId })
        });
        if (!res.ok) throw new Error("Could not save tender.");

        setSavedTenderIds((prev) => new Set([...prev, tenderId]));
        setToastMessage({ type: "success", text: `Saved "${tender.title}" to opportunities!` });
      }
    } catch (err) {
      setToastMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Action failed."
      });
    } finally {
      setSavingId(null);
      setTimeout(() => setToastMessage(null), 3500);
    }
  };

  const filteredTenders = tenders.filter((tender) => {
    const normalizedSearch = search.trim().toLowerCase();
    const matchesSearch =
      !normalizedSearch ||
      tender.title?.toLowerCase().includes(normalizedSearch) ||
      tender.department?.toLowerCase().includes(normalizedSearch) ||
      tender.description?.toLowerCase().includes(normalizedSearch) ||
      tender.category?.toLowerCase().includes(normalizedSearch);

    const matchesCategory =
      !category || tender.category?.toLowerCase() === category.toLowerCase();

    const matchesLocation =
      !location || tender.location?.toLowerCase().includes(location.toLowerCase());

    return matchesSearch && matchesCategory && matchesLocation;
  });

  const sortedTenders = [...filteredTenders].sort((first, second) => {
    if (sortBy === "value") {
      return Number(second.estimatedValue || 0) - Number(first.estimatedValue || 0);
    }

    const dateField = sortBy === "published" ? "publishDate" : "closingDate";
    const firstDate = new Date(first[dateField]).getTime();
    const secondDate = new Date(second[dateField]).getTime();

    if (Number.isNaN(firstDate)) return Number.isNaN(secondDate) ? 0 : 1;
    if (Number.isNaN(secondDate)) return -1;

    return sortBy === "published"
      ? secondDate - firstDate
      : firstDate - secondDate;
  });

  const categories = [...new Set(tenders.map((tender) => tender.category).filter(Boolean))].sort();
  const locations = [...new Set(tenders.map((tender) => tender.location).filter(Boolean))].sort();

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime())
      ? "Date unavailable"
      : parsedDate.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric"
        });
  };

  return (
    <div className="tender-page">
      <div className="tender-page-header">
        <div>
          <p className="dashboard-label">GOVERNMENT E-PROCUREMENT OPPORTUNITIES</p>
          <h1>Explore Government Tenders</h1>
          <p>Verified public procurement contracts, tenders, and RFPs for MSMEs across India.</p>
        </div>

        <div className="header-action-buttons">
          <button
            type="button"
            className="ai-sync-trigger-btn"
            onClick={() => setIsAiModalOpen(true)}
          >
            <Sparkles size={16} />
            <span>Sync Live Govt Tenders (AI / GeM)</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className={`action-feedback-toast ${toastMessage.type}`}>
          {toastMessage.text}
        </div>
      )}

      <div className="tender-search-box">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search by tender title, department, product or keywords..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            type="button"
            className="clear-search-btn"
            onClick={() => setSearch("")}
          >
            Clear
          </button>
        )}
      </div>

      <div className="tender-layout">
        <aside className="tender-filters">
          <div className="filters-header">
            <h3><Filter size={18} /> Filter Notices</h3>
            {(category || location || search) && (
              <button
                type="button"
                className="reset-filters-link"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setLocation("");
                }}
              >
                Reset All
              </button>
            )}
          </div>

          <label>Sector / Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories ({categories.length})</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <label>State / Territory</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            <option value="">All Locations ({locations.length})</option>
            {locations.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <div className="filter-summary-card">
            <ShieldCheck size={16} />
            <div>
              <strong>MSME Public Policy</strong>
              <p>25% mandatory annual procurement from MSEs applies to eligible central notices.</p>
            </div>
          </div>
        </aside>

        <section className="tender-results">
          <div className="results-heading">
            <div className="results-count-meta">
              <h2>Available Tenders</h2>
              <span className="count-pill">{loading ? "Refreshing..." : `${filteredTenders.length} Found`}</span>
            </div>

            <label className="tender-sort-control">
              <span>Sort by</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="deadline">Closing Soonest</option>
                <option value="value">Highest Contract Value</option>
                <option value="published">Recently Published</option>
              </select>
            </label>
          </div>

          {loading ? (
            <div className="tenders-loading-box">
              <div className="spinner" />
              <p>Fetching active government tenders...</p>
            </div>
          ) : error ? (
            <div className="tenders-error-box">
              <p>⚠️ {error}</p>
              <button onClick={fetchTenders}>Reload Tenders</button>
            </div>
          ) : sortedTenders.length > 0 ? (
            <div className="tender-cards-grid">
              {sortedTenders.map((tender) => {
                const isSaved = savedTenderIds.has(tender.id);
                const isSaving = savingId === tender.id;
                const formattedVal = Number(tender.estimatedValue);

                return (
                  <div className="tender-card" key={tender.id}>
                    <div className="tender-card-header">
                      <div className="tender-badge-group">
                        <span className="tender-category">{tender.category}</span>
                        <span className={`status-badge-small ${tender.status?.toLowerCase() || 'open'}`}>
                          ● {tender.status || 'Open'}
                        </span>
                        {tender.sourceType === "official" ? (
                          <span className="official-source-tag">
                            <ShieldCheck size={11} /> Official
                          </span>
                        ) : (
                          <span className="tender-demo-label">Demo</span>
                        )}
                      </div>

                      <button
                        type="button"
                        className={`card-bookmark-btn ${isSaved ? "saved" : ""}`}
                        onClick={(e) => handleToggleBookmark(e, tender)}
                        disabled={isSaving}
                        title={isSaved ? "Remove from bookmarks" : "Save this tender"}
                        aria-label="Save tender"
                      >
                        {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                      </button>
                    </div>

                    <h3 className="tender-card-title">
                      <Link to={`/tenders/${tender.id}`}>{tender.title}</Link>
                    </h3>

                    <p className="tender-card-dept">
                      <Building2 size={15} />
                      {tender.department}
                    </p>

                    <div className="tender-details">
                      <span><MapPin size={15} /> {tender.location}</span>
                      <span>
                        <IndianRupee size={15} />
                        {Number.isFinite(formattedVal)
                          ? `₹${formattedVal.toLocaleString("en-IN")}`
                          : "Custom RFP"}
                      </span>
                      <span><Calendar size={15} /> Closes: {formatDate(tender.closingDate)}</span>
                    </div>

                    <div className="tender-card-footer">
                      <Link to={`/tenders/${tender.id}`} className="view-spec-btn">
                        <span>View Specifications</span>
                        <ArrowRight size={14} />
                      </Link>

                      {tender.sourceUrl && (
                        <a
                          href={tender.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="source-external-link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Source Portal ↗
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-tenders">
              <Search size={40} className="no-tenders-icon" />
              <h3>No matching tenders found</h3>
              <p>Try clearing filters or search terms, or synchronize new live tenders.</p>
              <button
                type="button"
                className="ai-sync-small-btn"
                onClick={() => setIsAiModalOpen(true)}
              >
                <Sparkles size={15} />
                <span>Sync Live Tenders Now</span>
              </button>
            </div>
          )}
        </section>
      </div>

      <AiTenderSyncModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onSyncComplete={() => {
          fetchTenders();
          fetchSavedTenderIds();
        }}
      />
    </div>
  );
}

export default TenderList;
