import { Building2 } from "lucide-react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div>
          <h2><Building2 size={23} /> MSMETender</h2>
          <p>
            Empowering Indian MSMEs to discover, track, and
            participate in government procurement opportunities.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/tenders">Browse Tenders</Link>
          <Link to="/register">Register</Link>
        </div>

        <div>
          <h3>Official Portals</h3>
          <a href="https://gem.gov.in" target="_blank" rel="noopener noreferrer">GeM Portal</a>
          <a href="https://eprocure.gov.in" target="_blank" rel="noopener noreferrer">eProcure CPPP</a>
          <a href="https://msme.gov.in" target="_blank" rel="noopener noreferrer">MSME Ministry</a>
        </div>
      </div>

      <div className="footer-bottom">
        © 2026 MSMETender — Independent discovery platform. Not affiliated with any government body.
      </div>
    </footer>
  );
}

export default Footer;