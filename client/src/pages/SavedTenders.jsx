import { useState } from "react";
import { Bookmark, MapPin, Calendar, Trash2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const initialTenders = [
  {
    id: 1,
    title: "Website Development and Maintenance",
    department: "Department of Information Technology",
    category: "IT Services",
    location: "Punjab",
    deadline: "20 November 2026"
  },
  {
    id: 2,
    title: "Supply of Computer Equipment",
    department: "Government Education Department",
    category: "Electronics",
    location: "Delhi",
    deadline: "25 November 2026"
  },
  {
    id: 3,
    title: "Software Development Services",
    department: "Public Sector Department",
    category: "IT Services",
    location: "Andhra Pradesh",
    deadline: "30 November 2026"
  }
];

function SavedTenders() {
  const [savedTenders, setSavedTenders] = useState(initialTenders);

  const removeTender = (id) => {
    setSavedTenders((previous) =>
      previous.filter((tender) => tender.id !== id)
    );
  };

  return (
    <div className="saved-page">
      <div className="saved-header">
        <p className="dashboard-label">MY OPPORTUNITIES</p>
        <h1>Saved Tenders</h1>
        <p>Manage the government tender opportunities you have bookmarked.</p>
      </div>

      <div className="saved-summary">
        <Bookmark size={25} />
        <div>
          <strong>{savedTenders.length}</strong>
          <span>Saved Opportunities</span>
        </div>
      </div>

      <div className="saved-list">
        {savedTenders.length > 0 ? (
          savedTenders.map((tender) => (
            <div className="saved-card" key={tender.id}>
              <div className="saved-card-content">
                <span className="tender-category">{tender.category}</span>
                <h3>{tender.title}</h3>
                <p>{tender.department}</p>

                <div className="saved-meta">
                  <span><MapPin size={16} /> {tender.location}</span>
                  <span><Calendar size={16} /> {tender.deadline}</span>
                </div>

                <Link to={`/tenders/${tender.id}`}>
                  View Details <ArrowRight size={16} />
                </Link>
              </div>

              <button
                className="remove-saved"
                onClick={() => removeTender(tender.id)}
                title="Remove saved tender"
              >
                <Trash2 size={18} />
                Remove
              </button>
            </div>
          ))
        ) : (
          <div className="empty-saved">
            <Bookmark size={40} />
            <h3>No Saved Tenders</h3>
            <p>You have not saved any tender opportunities yet.</p>
            <Link to="/tenders">Explore Tenders</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default SavedTenders;
