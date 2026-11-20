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
  FileText
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const stats = [
  {
    title: "Matching Tenders",
    value: "12",
    icon: BriefcaseBusiness,
    color: "blue"
  },
  {
    title: "Saved Tenders",
    value: "05",
    icon: Bookmark,
    color: "green"
  },
  {
    title: "Closing Soon",
    value: "03",
    icon: Clock,
    color: "orange"
  },
  {
    title: "Notifications",
    value: "04",
    icon: Bell,
    color: "purple"
  }
];

const tenders = [
  {
    id: 1,
    title: "Website Development and Maintenance",
    department: "Department of Information Technology",
    location: "Punjab",
    category: "IT Services",
    deadline: "20 November 2026",
    match: "92%"
  },
  {
    id: 2,
    title: "Supply of Computer Equipment",
    department: "Government Education Department",
    location: "Delhi",
    category: "Electronics",
    deadline: "25 November 2026",
    match: "85%"
  },
  {
    id: 3,
    title: "Software Development Services",
    department: "Public Sector Department",
    location: "Andhra Pradesh",
    category: "IT Services",
    deadline: "30 November 2026",
    match: "78%"
  }
];

function Dashboard() {
  const { user } = useAuth();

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
            <div className="stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>
              <p>{item.title}</p>
              <h2>{item.value}</h2>
            </div>
          );
        })}
      </div>

      <div className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recommended Tenders</h2>
            <p>Opportunities that may match your business profile.</p>
          </div>

          <Link to="/tenders" className="view-all">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="tender-list">
          {tenders.map((tender) => (
            <div className="dashboard-tender" key={tender.id}>
              <div className="tender-info">
                <span className="tender-category">
                  {tender.category}
                </span>
                <h3>{tender.title}</h3>
                <p>{tender.department}</p>

                <div className="tender-meta">
                  <span><MapPin size={15} /> {tender.location}</span>
                  <span><Clock size={15} /> {tender.deadline}</span>
                </div>
              </div>

              <div className="match-info">
                <strong>{tender.match}</strong>
                <span>Profile Match</span>
                <Link to={`/tenders/${tender.id}`}>
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-note">
        <Bell size={20} />
        <div>
          <strong>Stay Updated</strong>
          <p>Monitor tender deadlines and check your saved opportunities regularly.</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
