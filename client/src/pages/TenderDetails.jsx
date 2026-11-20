import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Building2,
  IndianRupee,
  FileText,
  Bookmark,
  ArrowLeft,
  CheckCircle
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-IN");
}

function TenderDetails() {
  const { id } = useParams();
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) {
    return <p role="status">Loading tender details...</p>;
  }

  if (error || !tender) {
    return (
      <div className="tender-not-found">
        <h2>{error || "Tender not found."}</h2>
        <Link to="/tenders">Back to Tenders</Link>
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
      <Link to="/tenders" className="back-link">
        <ArrowLeft size={17} /> Back to Tenders
      </Link>

      <div className="detail-header">
        <span className="tender-category">{tender.category}</span>
        <h1>{tender.title}</h1>
        <p>{tender.department}</p>
        {tender.sourceType === "demo" && (
          <p role="note">Demonstration tender — not a live government opportunity.</p>
        )}
      </div>

      <div className="detail-layout">
        <main className="detail-main">
          <section className="detail-card">
            <h2><FileText size={20} /> Tender Overview</h2>
            <p>{tender.description}</p>

            <div className="overview-grid">
              <div>
                <Building2 size={19} />
                <span>Department</span>
                <strong>{tender.department}</strong>
              </div>
              <div>
                <MapPin size={19} />
                <span>Location</span>
                <strong>{tender.location}</strong>
              </div>
              <div>
                <IndianRupee size={19} />
                <span>Estimated Value</span>
                <strong>{formattedValue}</strong>
              </div>
              <div>
                <Calendar size={19} />
                <span>Published Date</span>
                <strong>{formatDate(tender.publishDate)}</strong>
              </div>
            </div>
          </section>

          <section className="detail-card">
            <h2>Requirements to Review</h2>
            <p>Check the tender source for exact eligibility conditions.</p>

            {requirements.length > 0 ? (
              <ul className="requirement-list">
                {requirements.map((requirement, index) => (
                  <li key={`${requirement}-${index}`}>
                    <CheckCircle size={18} />
                    {requirement}
                  </li>
                ))}
              </ul>
            ) : (
              <p>No requirements listed.</p>
            )}
          </section>

          <section className="detail-card">
            <h2>Important Information</h2>
            <p>
              Verify the tender notice, eligibility, documents, and deadlines
              with the issuing authority before applying.
            </p>
            <p>Status: {tender.status}</p>
          </section>
        </main>

        <aside className="detail-sidebar">
          <div className="deadline-card">
            <h3>Submission Deadline</h3>
            <strong>{formatDate(tender.closingDate)}</strong>

            <div className="deadline-divider"></div>

            <span>Estimated Tender Value</span>
            <h2>{formattedValue}</h2>

            <a
              href={tender.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="official-link"
            >
              Visit Tender Source ↗
            </a>

            <button
              className="save-tender-button"
              onClick={() => alert("Save functionality will be connected later.")}
            >
              <Bookmark size={17} /> Save Tender
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default TenderDetails;
