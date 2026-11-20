import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: ""
  });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData((currentFormData) => ({
      ...currentFormData,
      [event.target.name]: event.target.value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage({
        type: "success",
        text: "Registration successful! You can now login."
      });
      setFormData({
        fullName: "",
        email: "",
        password: ""
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Registration failed."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <Building2 size={40} className="auth-icon" />

        <h2>Create Your Account</h2>
        <p>Join our MSME Tender platform</p>

        <label htmlFor="register-full-name">Full Name</label>
        <input
          id="register-full-name"
          type="text"
          name="fullName"
          placeholder="Enter your name"
          value={formData.fullName}
          onChange={handleChange}
          autoComplete="name"
          required
        />

        <label htmlFor="register-email">Email Address</label>
        <input
          id="register-email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />

        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          type="password"
          name="password"
          placeholder="Create password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
          required
          minLength={8}
        />

        <label htmlFor="register-account-type">Account Type</label>
        <select id="register-account-type" required defaultValue="MSME">
          <option value="MSME">MSME Business</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>

        {message && (
          <p role={message.type === "error" ? "alert" : "status"}>
            {message.text}
          </p>
        )}

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;