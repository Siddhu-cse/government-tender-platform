import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Sparkles,
  ShieldCheck,
  RefreshCw
} from "lucide-react";
import AiTenderSyncModal from "../components/AiTenderSyncModal.jsx";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

const emptyForm = {
  title: "",
  department: "",
  category: "IT Services",
  location: "",
  deadline: "",
  value: "",
  description: "",
  sourceUrl: "https://gem.gov.in"
};

function AdminDashboard() {
  const [tenders, setTenders] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  const fetchTenders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/tenders`);
      const data = await response.json();
      if (response.ok && Array.isArray(data.tenders)) {
        setTenders(data.tenders);
      }
    } catch (err) {
      console.error("Failed to fetch tenders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenders();
  }, []);

  const filteredTenders = tenders.filter((tender) =>
    tender.title?.toLowerCase().includes(search.toLowerCase()) ||
    tender.department?.toLowerCase().includes(search.toLowerCase())
  );

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage(null);
  };

  const openEditForm = (tender) => {
    setEditingId(tender.id);
    const dateStr = tender.closingDate
      ? new Date(tender.closingDate).toISOString().split("T")[0]
      : "";

    setForm({
      title: tender.title || "",
      department: tender.department || "",
      category: tender.category || "IT Services",
      location: tender.location || "",
      deadline: dateStr,
      value: tender.estimatedValue || "",
      description: tender.description || "",
      sourceUrl: tender.sourceUrl || "https://gem.gov.in"
    });
    setShowForm(true);
    setMessage(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);

    const payload = {
      title: form.title,
      department: form.department,
      category: form.category,
      location: form.location,
      closingDate: new Date(form.deadline).toISOString(),
      estimatedValue: Number(form.value) || 0,
      description: form.description || `Procurement notice for ${form.title}`,
      sourceUrl: form.sourceUrl || "https://gem.gov.in",
      requirements: ["Udyam MSME Registration Certificate", "GST Registration", "Valid PAN Card"],
      sourceType: "official",
      status: "Open"
    };

    try {
      if (editingId !== null) {
        // Update
        const response = await fetch(`${API_BASE_URL}/api/tenders/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to update tender.");

        setMessage({ type: "success", text: "Tender updated successfully." });
      } else {
        // Create
        const response = await fetch(`${API_BASE_URL}/api/tenders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to create tender.");

        setMessage({ type: "success", text: "Tender published successfully." });
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await fetchTenders();
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Submission failed." });
    } finally {
      setSubmitting(false);
    }
  };

  const deleteTender = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this tender notice?")) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/tenders/${id}`, {
        method: "DELETE",
        credentials: "include"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to delete tender.");

      setTenders((previous) => previous.filter((item) => item.id !== id));
      setMessage({ type: "success", text: "Tender deleted successfully." });
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Delete failed." });
    }
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <h2>MSME Admin</h2>
        <div className="admin-menu active">
          <LayoutDashboard size={19} /> Dashboard
        </div>
        <div className="admin-menu">
          <BriefcaseBusiness size={19} /> Manage Tenders
        </div>
        <div className="admin-menu">
          <Users size={19} /> Users &amp; MSMEs
        </div>
        <p className="admin-sidebar-note">OFFICIAL ADMIN PANEL</p>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <p className="dashboard-label">ADMINISTRATION</p>
            <h1>Admin Management Portal</h1>
            <p>Publish, update, and manage government tender opportunities.</p>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              className="ai-sync-admin-btn"
              onClick={() => setIsAiModalOpen(true)}
            >
              <Sparkles size={16} /> Sync Live Tenders
            </button>
            <button className="add-tender-button" onClick={openAddForm}>
              <Plus size={18} /> Add New Tender
            </button>
          </div>
        </div>

        {message && (
          <div className={`action-feedback-toast ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="admin-stats">
          <div className="admin-stat-card">
            <BriefcaseBusiness size={24} />
            <p>Total Tenders</p>
            <h2>{loading ? "--" : tenders.length}</h2>
          </div>
          <div className="admin-stat-card">
            <Users size={24} />
            <p>Active Portal Users</p>
            <h2>Verified</h2>
          </div>
          <div className="admin-stat-card">
            <ShieldCheck size={24} />
            <p>Platform Status</p>
            <h2>Live Production</h2>
          </div>
        </div>

        <section className="admin-tender-section">
          <div className="admin-section-heading">
            <h2>Manage Tenders ({filteredTenders.length})</h2>
            <div className="admin-search">
              <Search size={18} />
              <input
                placeholder="Search tenders..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tender Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Deadline</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTenders.map((tender) => (
                  <tr key={tender.id}>
                    <td>
                      <strong>{tender.title}</strong>
                      <p className="table-sub-dept">{tender.department}</p>
                    </td>
                    <td>{tender.category}</td>
                    <td>{tender.location}</td>
                    <td>
                      {tender.closingDate
                        ? new Date(tender.closingDate).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          className="edit-action"
                          onClick={() => openEditForm(tender)}
                          title="Edit tender"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          className="delete-action"
                          onClick={() => deleteTender(tender.id)}
                          title="Delete tender"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && filteredTenders.length === 0 && (
              <p className="admin-empty">No tenders found.</p>
            )}
          </div>
        </section>

        {showForm && (
          <div className="admin-modal-overlay">
            <div className="admin-modal">
              <div className="admin-modal-header">
                <h2>{editingId !== null ? "Edit Tender Notice" : "Publish New Tender Notice"}</h2>
                <button onClick={() => setShowForm(false)} aria-label="Close form">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <label htmlFor="admin-title">Tender Title</label>
                <input id="admin-title" name="title" value={form.title} onChange={handleChange} required />

                <label htmlFor="admin-department">Issuing Department / Ministry</label>
                <input id="admin-department" name="department" value={form.department} onChange={handleChange} required />

                <label htmlFor="admin-category">Sector / Category</label>
                <select id="admin-category" name="category" value={form.category} onChange={handleChange}>
                  <option>IT Services</option>
                  <option>Electronics</option>
                  <option>Furniture</option>
                  <option>Solar &amp; Renewable Energy</option>
                  <option>Telecommunications &amp; IT</option>
                  <option>Healthcare &amp; Medical Equipment</option>
                  <option>Railways &amp; Heavy Engineering</option>
                  <option>Construction</option>
                  <option>Manufacturing</option>
                </select>

                <label htmlFor="admin-location">Location / State</label>
                <input id="admin-location" name="location" value={form.location} onChange={handleChange} required />

                <label htmlFor="admin-value">Estimated Value (INR)</label>
                <input id="admin-value" name="value" type="number" min="0" value={form.value} onChange={handleChange} required />

                <label htmlFor="admin-deadline">Closing Date</label>
                <input id="admin-deadline" name="deadline" type="date" value={form.deadline} onChange={handleChange} required />

                <label htmlFor="admin-description">Detailed Description &amp; Scope</label>
                <textarea
                  id="admin-description"
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Detailed tender description..."
                  className="admin-textarea"
                />

                <label htmlFor="admin-sourceUrl">Official Portal Link</label>
                <input
                  id="admin-sourceUrl"
                  name="sourceUrl"
                  value={form.sourceUrl}
                  onChange={handleChange}
                  placeholder="https://gem.gov.in"
                />

                <div className="admin-modal-actions">
                  <button type="button" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting}>
                    {submitting
                      ? "Saving..."
                      : editingId !== null
                      ? "Update Notice"
                      : "Publish Notice"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <AiTenderSyncModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          onSyncComplete={fetchTenders}
        />
      </main>
    </div>
  );
}

export default AdminDashboard;
