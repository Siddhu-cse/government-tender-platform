import { useState } from "react";
import {
  Search,
  Building2,
  FileText,
  Target,
  ArrowRight,
  CheckCircle,
  ExternalLink,
  TrendingUp,
  Users
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

function Home() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/tenders?search=${encodeURIComponent(query.trim())}`);
    } else {
      navigate("/tenders");
    }
  };

  return (
    <>
      <section className="hero" id="about">
        <div className="hero-content">
          <span className="hero-tag">
            Empowering Indian MSMEs
          </span>

          <h1>
            Find the Right Government
            <span> Tenders for Your Business</span>
          </h1>

          <p>
            Discover relevant government tender opportunities.
            Match tenders with your business profile and
            manage your opportunities in one place.
          </p>

          <form className="search-box" onSubmit={handleSearch}>
            <Search size={22} />
            <input
              type="text"
              placeholder="Search tenders, products or services..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="hero-note">
            <CheckCircle size={17} />
            Discover opportunities that match your business
          </div>
        </div>

        <div className="hero-image">
          <div className="hero-card">
            <div className="hero-card-icon">
              <Building2 size={30} />
            </div>
            <h3>Smart Tender Discovery</h3>
            <p>Find opportunities suited to your business.</p>

            <div className="match-score">
              <Target size={20} />
              <span>Business Matching</span>
              <strong>85%</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="stat-card">
          <Building2 size={30} />
          <h2>MSMEs</h2>
          <p>Business-focused platform</p>
        </div>

        <div className="stat-card">
          <FileText size={30} />
          <h2>Tenders</h2>
          <p>Centralized opportunities</p>
          <Link className="stat-card-link" to="/tenders">
            Browse tenders and view details
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="stat-card">
          <Target size={30} />
          <h2>Matching</h2>
          <p>Profile-based discovery</p>
        </div>

        <div className="stat-card">
          <TrendingUp size={30} />
          <h2>Tracking</h2>
          <p>Monitor your opportunities</p>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="section-heading">
          <span>Simple Process</span>
          <h2>How Our Platform Works</h2>
          <p>Follow each step from setting up your business to the official tender notice.</p>
        </div>

        <ol className="steps-grid">
          <li className="step-card">
            <span className="step-number">STEP 01</span>
            <div className="step-icon">
              <Users size={30} />
            </div>
            <h3>Create Your Profile</h3>
            <p>
              Register your business and add the products, services, and location
              that help identify relevant opportunities.
            </p>
          </li>

          <li className="step-card">
            <span className="step-number">STEP 02</span>
            <div className="step-icon">
              <Search size={30} />
            </div>
            <h3>Find Relevant Tenders</h3>
            <p>
              Browse opportunities and narrow the list by keyword, business
              category, or location.
            </p>
          </li>

          <li className="step-card">
            <span className="step-number">STEP 03</span>
            <div className="step-icon">
              <FileText size={30} />
            </div>
            <h3>Review Tender Details</h3>
            <p>
              Check the department, estimated value, submission deadline, and
              listed requirements before deciding to proceed.
            </p>
          </li>

          <li className="step-card">
            <span className="step-number">STEP 04</span>
            <div className="step-icon">
              <ExternalLink size={30} />
            </div>
            <h3>Continue to the Official Source</h3>
            <p>
              Open the issuing authority's tender notice to verify the latest
              information and follow its application instructions.
            </p>
          </li>
        </ol>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <span>Platform Benefits</span>
          <h2>Everything Your Business Needs</h2>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <Search size={30} />
            <h3>Smart Search</h3>
            <p>Search tenders using keywords and filters.</p>
          </div>

          <div className="feature-card">
            <Target size={30} />
            <h3>Tender Matching</h3>
            <p>Discover opportunities based on your profile.</p>
          </div>

          <div className="feature-card">
            <FileText size={30} />
            <h3>Tender Details</h3>
            <p>Review deadlines and tender requirements.</p>
          </div>

          <div className="feature-card">
            <TrendingUp size={30} />
            <h3>Track Progress</h3>
            <p>Save opportunities and monitor their status.</p>
          </div>

          <div className="feature-card">
            <Building2 size={30} />
            <h3>Business Profile</h3>
            <p>Maintain your business information in one place.</p>
          </div>

          <div className="feature-card">
            <CheckCircle size={30} />
            <h3>Deadline Alerts</h3>
            <p>Keep track of important tender closing dates.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to Discover New Opportunities?</h2>
        <p>Create your MSME profile and start exploring tenders.</p>
        <Link to="/register" className="cta-button">
          Get Started <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}

export default Home;