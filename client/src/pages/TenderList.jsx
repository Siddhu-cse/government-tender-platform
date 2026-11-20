import { useEffect, useState } from "react";
import { Search, MapPin, Calendar, IndianRupee, Filter } from "lucide-react";
import { Link } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function TenderList() {
  const [tenders, setTenders] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sortBy, setSortBy] = useState("deadline");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchTenders = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/tenders`, {
          signal: controller.signal
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch tenders.");
        }

        if (!Array.isArray(data.tenders)) {
          throw new Error("The server returned an invalid tender list.");
        }

        setTenders(data.tenders);
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "Failed to fetch tenders."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTenders();

    return () => controller.abort();
  }, []);

  const filteredTenders = tenders.filter((tender) => {
    const normalizedSearch = search.trim().toLowerCase();
    const matchesSearch =
      !normalizedSearch ||
      tender.title.toLowerCase().includes(normalizedSearch) ||
      tender.department.toLowerCase().includes(normalizedSearch);

    const matchesCategory =
      !category || tender.category === category;

    const matchesLocation =
      !location || tender.location.toLowerCase().includes(location.toLowerCase());

    return matchesSearch && matchesCategory && matchesLocation;
  });
  const sortedTenders = [...filteredTenders].sort((first, second) => {
    if (sortBy === "value") {
      return Number(second.estimatedValue) - Number(first.estimatedValue);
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
  const categories = [...new Set(tenders.map((tender) => tender.category))].sort();
  const locations = [...new Set(tenders.map((tender) => tender.location))].sort();

  const formatDate = (date) => {
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime())
      ? "Date unavailable"
      : parsedDate.toLocaleDateString("en-IN");
  };

  return (
    <div className="tender-page">
      <div className="tender-page-header">
        <p className="dashboard-label">TENDER DISCOVERY</p>
        <h1>Explore Government Tenders</h1>
        <p>Discover opportunities for your business.</p>
      </div>

      <div className="tender-search-box">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search by tender title or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="tender-layout">
        <aside className="tender-filters">
          <h3><Filter size={18} /> Filters</h3>

          <label>Business Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <label>Location</label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            <option value="">All</option>
            {locations.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <button type="button" onClick={() => {
            setSearch("");
            setCategory("");
            setLocation("");
          }}>
            Clear Filters
          </button>
        </aside>

        <section className="tender-results">
          <div className="results-heading">
            <h2>Available Opportunities</h2>
            <span>{loading ? "Loading..." : `${filteredTenders.length} Tenders Found`}</span>
            <label className="tender-sort-control">
              <span>Sort by</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="deadline">Closing soonest</option>
                <option value="value">Highest value</option>
                <option value="published">Recently published</option>
              </select>
            </label>
          </div>

          {loading ? (
            <p role="status">Loading tenders...</p>
          ) : error ? (
            <p role="alert">{error}</p>
          ) : sortedTenders.length > 0 ? (
            sortedTenders.map((tender) => (
              <div className="tender-card" key={tender.id}>
                <span className="tender-category">{tender.category}</span>
                <h3>{tender.title}</h3>
                <p>{tender.department}</p>

                <div className="tender-details">
                  <span><MapPin size={16} /> {tender.location}</span>
                  <span>
                    <IndianRupee size={16} />
                    {Number(tender.estimatedValue).toLocaleString("en-IN")}
                  </span>
                  <span><Calendar size={16} /> {formatDate(tender.closingDate)}</span>
                </div>

                <Link to={`/tenders/${tender.id}`}>
                  View Tender Details →
                </Link>
                {tender.sourceType === "demo" && (
                  <span className="tender-demo-label">Demo</span>
                )}
              </div>
            ))
          ) : (
            <div className="no-tenders">
              <h3>No matching tenders found.</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </section>
      </div>

      <p className="demo-disclaimer">
        Demo data for development only. These are not verified live government tenders.
      </p>
    </div>
  );
}

export default TenderList;
