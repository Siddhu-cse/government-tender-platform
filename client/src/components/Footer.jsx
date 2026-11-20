import { Building2 } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div>
          <h2><Building2 size={23} /> MSME Tender</h2>
          <p>
            Helping MSMEs discover relevant government
            procurement opportunities.
          </p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <a href="/">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
        </div>

        <div>
          <h3>Support</h3>
          <a href="#contact">Contact</a>
          <a href="#faq">FAQs</a>
        </div>
      </div>

      <div className="footer-bottom">
        © 2026 MSME Tender Matchmaking Platform.
        Independent discovery platform, not a government portal.
      </div>
    </footer>
  );
}

export default Footer;