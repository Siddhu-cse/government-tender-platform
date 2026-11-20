import { useEffect, useState } from "react";
import { Building2, MapPin, Briefcase } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function BusinessProfile() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    businessName: "",
    ownerName: user?.fullName || "",
    email: user?.email || "",
    phone: "",
    category: "",
    products: "",
    state: "",
    city: "",
    udyamNumber: "",
    description: ""
  });
  const [profileExists, setProfileExists] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileLoadFailed, setProfileLoadFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/business/me`, {
          credentials: "include"
        });

        if (response.status === 404) {
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load business profile.");
        }

        if (active) {
          setFormData({
            businessName: data.profile.businessName || "",
            ownerName: data.profile.ownerName || "",
            email: data.profile.email || "",
            phone: data.profile.phone || "",
            category: data.profile.category || "",
            products: Array.isArray(data.profile.products)
              ? data.profile.products.join(", ")
              : data.profile.products || "",
            state: data.profile.state || "",
            city: data.profile.city || "",
            udyamNumber: data.profile.udyamNumber || "",
            description: data.profile.description || ""
          });
          setProfileExists(true);
        }
      } catch (error) {
        if (active) {
          setProfileLoadFailed(true);
          setMessage({
            type: "error",
            text: error instanceof Error
              ? error.message
              : "Failed to load business profile."
          });
        }
      } finally {
        if (active) {
          setLoadingProfile(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const response = await fetch(
        profileExists
          ? `${API_BASE_URL}/api/business/me`
          : `${API_BASE_URL}/api/business`,
        {
          method: profileExists ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify(formData)
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save business profile.");
      }

      setProfileExists(true);
      setMessage({
        type: "success",
        text: data.message === "Business profile updated successfully."
          ? "Business profile updated successfully!"
          : "Business profile saved successfully!"
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error
          ? error.message
          : "Failed to save business profile."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <h1>Create Your Business Profile</h1>
        <p>
          Provide your business information to discover
          relevant government tender opportunities.
        </p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        {message && (
          <p role={message.type === "error" ? "alert" : "status"}>
            {message.text}
          </p>
        )}

        <h2><Building2 /> Business Information</h2>

        <div className="profile-grid">
          <div className="form-group">
            <label>Business Name *</label>
            <input
              name="businessName"
              value={formData.businessName}
              onChange={handleChange}
              required
              placeholder="Enter business name"
            />
          </div>

          <div className="form-group">
            <label>Owner Name *</label>
            <input
              name="ownerName"
              value={formData.ownerName}
              onChange={handleChange}
              required
              placeholder="Enter owner name"
            />
          </div>

          <div className="form-group">
            <label>Business Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="business@example.com"
            />
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              pattern="[0-9]{10}"
              maxLength="10"
              placeholder="10 digit phone number"
            />
          </div>
        </div>

        <h2><Briefcase /> Business Category</h2>

        <div className="profile-grid">
          <div className="form-group">
            <label>Business Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              <option value="IT Services">IT Services</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Construction">Construction</option>
              <option value="Electrical">Electrical</option>
              <option value="Furniture">Furniture</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Products / Services *</label>
            <input
              name="products"
              value={formData.products}
              onChange={handleChange}
              required
              placeholder="Enter products or services"
            />
          </div>
        </div>

        <h2><MapPin /> Business Location</h2>

        <div className="profile-grid">
          <div className="form-group">
            <label>State *</label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
            >
              <option value="">Select State</option>
              <option>Andhra Pradesh</option>
              <option>Telangana</option>
              <option>Punjab</option>
              <option>Karnataka</option>
              <option>Maharashtra</option>
              <option>Tamil Nadu</option>
              <option>Delhi</option>
              <option>Uttar Pradesh</option>
            </select>
          </div>

          <div className="form-group">
            <label>City *</label>
            <input
              name="city"
              value={formData.city}
              onChange={handleChange}
              required
              placeholder="Enter city"
            />
          </div>
        </div>

        <h2>Additional Information</h2>

        <div className="form-group">
          <label>Udyam Registration Number (Optional)</label>
          <input
            name="udyamNumber"
            value={formData.udyamNumber}
            onChange={handleChange}
            placeholder="Enter Udyam registration number"
          />
        </div>

        <div className="form-group">
          <label>Business Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your business..."
            rows="4"
          />
        </div>

        <button
          type="submit"
          className="profile-submit"
          disabled={loading || loadingProfile || profileLoadFailed}
        >
          {loadingProfile
            ? "Loading Profile..."
            : loading
              ? "Saving..."
              : profileExists
                ? "Update Business Profile"
                : "Save Business Profile"}
        </button>
      </form>
    </div>
  );
}

export default BusinessProfile;
