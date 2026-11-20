import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Building2,
  Menu,
  X,
  User,
  LogOut,
  Bookmark,
  Bell,
  ShieldCheck,
  ChevronDown,
  LayoutDashboard,
  FileText,
  CheckCircle2,
  Lock
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

function Navbar() {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      setDropdownOpen(false);
      setMobileMenuOpen(false);
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const getInitials = (name) => {
    if (!name) return "MS";
    const parts = name.trim().split(" ").filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="site-header">
      {/* Official Government Top Bar */}
      <div className="gov-topbar">
        <div className="gov-topbar-inner">
          <div className="gov-topbar-left">
            <span className="gov-flag-strip" aria-hidden="true"></span>
            <span className="gov-badge-hi">भारत सरकार</span>
            <span className="gov-sep">|</span>
            <span className="gov-badge-en">Government of India</span>
            <span className="gov-sep">|</span>
            <span className="gov-dept">Ministry of Micro, Small &amp; Medium Enterprises</span>
          </div>
          <div className="gov-topbar-right">
            <span className="gov-security-badge">
              <ShieldCheck size={13} /> Official MSME E-Procurement Portal
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="navbar">
        <Link to={user ? "/dashboard" : "/"} className="logo">
          <div className="logo-icon-box">
            <Building2 size={24} />
          </div>
          <div className="logo-text-wrapper">
            <span className="logo-main">MSME<span className="logo-highlight">Tender</span></span>
            <span className="logo-subtext">Government Tender &amp; Procurement Platform</span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/dashboard" className={isActive("/dashboard") ? "active" : ""}>
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
              <Link to="/tenders" className={isActive("/tenders") ? "active" : ""}>
                <FileText size={16} />
                <span>Browse Tenders</span>
              </Link>
              <Link to="/saved-tenders" className={isActive("/saved-tenders") ? "active" : ""}>
                <Bookmark size={16} />
                <span>Saved Tenders</span>
              </Link>
              <Link to="/notifications" className={isActive("/notifications") ? "active" : ""}>
                <Bell size={16} />
                <span>Notifications</span>
              </Link>
              {user.role === "admin" && (
                <Link to="/admin" className={`admin-nav-link ${isActive("/admin") ? "active" : ""}`}>
                  <ShieldCheck size={16} />
                  <span>Admin Portal</span>
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/" className={isActive("/") ? "active" : ""}>Home</Link>
              <Link to="/tenders" className={isActive("/tenders") ? "active" : ""}>Explore Tenders</Link>
              <a href="#about">About</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#features">Features</a>
            </>
          )}
        </div>

        {/* Right Section: Buttons or Profile */}
        <div className="nav-right-section">
          {user ? (
            <div className="nav-auth-profile" ref={dropdownRef}>
              <Link
                to="/notifications"
                className="nav-icon-button"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell size={19} />
                <span className="notification-dot" />
              </Link>

              <button
                type="button"
                className={`profile-trigger-btn ${dropdownOpen ? "open" : ""}`}
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                aria-label="User profile menu"
              >
                <div className="user-avatar-badge">
                  {getInitials(user.fullName)}
                </div>
                <div className="user-text-meta">
                  <span className="user-full-name">{user.fullName || "User Account"}</span>
                  <span className="user-role-badge">
                    <CheckCircle2 size={11} className="verified-icon" />
                    {user.role === "admin" ? "Admin" : "Verified MSME"}
                  </span>
                </div>
                <ChevronDown size={15} className={`chevron-arrow ${dropdownOpen ? "rotated" : ""}`} />
              </button>

              {/* Profile Dropdown Menu */}
              {dropdownOpen && (
                <div className="profile-dropdown-card">
                  <div className="dropdown-profile-header">
                    <div className="dropdown-avatar-circle">
                      {getInitials(user.fullName)}
                    </div>
                    <div className="dropdown-info-text">
                      <h4 className="dropdown-name">{user.fullName || "MSME Enterprise"}</h4>
                      <p className="dropdown-email">{user.email}</p>
                      <span className="dropdown-verified-pill">
                        <ShieldCheck size={12} />
                        {user.role === "admin" ? "Portal Administrator" : "Verified MSME Account"}
                      </span>
                    </div>
                  </div>

                  <div className="dropdown-separator" />

                  <div className="dropdown-menu-list">
                    <Link to="/profile" className="dropdown-menu-item">
                      <User size={16} />
                      <div className="item-text">
                        <span className="item-title">Business Profile</span>
                        <span className="item-desc">Udyam details &amp; preferences</span>
                      </div>
                    </Link>

                    <Link to="/dashboard" className="dropdown-menu-item">
                      <LayoutDashboard size={16} />
                      <div className="item-text">
                        <span className="item-title">Workspace Dashboard</span>
                        <span className="item-desc">Overview &amp; tender matches</span>
                      </div>
                    </Link>

                    <Link to="/tenders" className="dropdown-menu-item">
                      <FileText size={16} />
                      <div className="item-text">
                        <span className="item-title">Search Tenders</span>
                        <span className="item-desc">Live government contracts</span>
                      </div>
                    </Link>

                    <Link to="/saved-tenders" className="dropdown-menu-item">
                      <Bookmark size={16} />
                      <div className="item-text">
                        <span className="item-title">Saved Tenders</span>
                        <span className="item-desc">Shortlisted tenders</span>
                      </div>
                    </Link>

                    <Link to="/notifications" className="dropdown-menu-item">
                      <Bell size={16} />
                      <div className="item-text">
                        <span className="item-title">Notifications</span>
                        <span className="item-desc">Alerts &amp; closing notices</span>
                      </div>
                    </Link>

                    {user.role === "admin" && (
                      <Link to="/admin" className="dropdown-menu-item admin-menu-item">
                        <ShieldCheck size={16} />
                        <div className="item-text">
                          <span className="item-title">Admin Management</span>
                          <span className="item-desc">Tenders &amp; user controls</span>
                        </div>
                      </Link>
                    )}
                  </div>

                  <div className="dropdown-separator" />

                  <button
                    type="button"
                    className="dropdown-menu-item logout-button"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="nav-buttons">
              <Link to="/login" className="login-btn">
                <Lock size={14} />
                <span>Login</span>
              </Link>
              <Link to="/register" className="register-btn">
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          {user ? (
            <div className="mobile-user-card">
              <div className="user-avatar-badge">
                {getInitials(user.fullName)}
              </div>
              <div>
                <strong>{user.fullName}</strong>
                <p>{user.email}</p>
                <span className="user-role-badge">
                  <CheckCircle2 size={11} className="verified-icon" />
                  {user.role === "admin" ? "Admin" : "Verified MSME"}
                </span>
              </div>
            </div>
          ) : null}

          <div className="mobile-links">
            {user ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/tenders">Browse Tenders</Link>
                <Link to="/saved-tenders">Saved Tenders</Link>
                <Link to="/notifications">Notifications</Link>
                <Link to="/profile">Business Profile</Link>
                {user.role === "admin" && <Link to="/admin">Admin Portal</Link>}
                <button type="button" className="mobile-logout-btn" onClick={handleLogout}>
                  <LogOut size={16} /> Log Out
                </button>
              </>
            ) : (
              <>
                <Link to="/">Home</Link>
                <Link to="/tenders">Explore Tenders</Link>
                <a href="#about">About</a>
                <a href="#how-it-works">How It Works</a>
                <a href="#features">Features</a>
                <div className="mobile-auth-actions">
                  <Link to="/login" className="login-btn">Login</Link>
                  <Link to="/register" className="register-btn">Get Started</Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;