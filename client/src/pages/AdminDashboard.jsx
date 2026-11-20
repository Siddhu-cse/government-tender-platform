import { useState } from "react";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X
} from "lucide-react";

const initialTenders = [
  {
    id: 1,
    title: "Website Development and Maintenance",
    department: "Department of IT",
    category: "IT Services",
    location: "Punjab",
    deadline: "2026-11-20",
    value: "500000"
  },
  {
    id: 2,
    title: "Supply of Computer Equipment",
    department: "Education Department",
    category: "Electronics",
    location: "Delhi",
    deadline: "2026-11-25",
    value: "800000"
  },
  {
    id: 3,
    title: "Software Development Services",
    department: "Public Sector Department",
    category: "IT Services",
    location: "Andhra Pradesh",
    deadline: "2026-11-30",
    value: "1200000"
  }
];

const emptyForm = {
  title: "",
  department: "",
  category: "IT Services",
  location: "",
  deadline: "",
  value: ""
};

function AdminDashboard() {
  const [tenders, setTenders] = useState(initialTenders);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredTenders = tenders.filter((tender) =>
    tender.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (tender) => {
    setEditingId(tender.id);
    setForm({
      title: tender.title,
      department: tender.department,
      category: tender.category,
      location: tender.location,
      deadline: tender.deadline,
      value: tender.value
    });
    setShowForm(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (editingId !== null) {
      setTenders((previous) =>
        previous.map((item) =>
          item.id === editingId ? { ...form, id: editingId } : item
        )
      );
    } else {
      setTenders((previous) => [
        ...previous,
        { ...form, id: Date.now() }
      ]);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const deleteTender = (id) => {
    if (window.confirm("Are you sure you want to delete this tender?")) {
      setTenders((previous) => previous.filter((item) => item.id !== id));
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
          <Users size={19} /> Users
        </div>
        <p className="admin-sidebar-note">ADMIN PANEL</p>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <p className="dashboard-label">ADMINISTRATION</p>
            <h1>Admin Dashboard</h1>
            <p>Manage your platform&apos;s tender opportunities.</p>
          </div>
          <button className="add-tender-button" onClick={openAddForm}>
            <Plus size={18} /> Add New Tender
          </button>
        </div>

        <div className="admin-stats">
          <div className="admin-stat-card">
            <BriefcaseBusiness size={24} />
            <p>Total Tenders</p>
            <h2>{tenders.length}</h2>
          </div>
          <div className="admin-stat-card">
            <Users size={24} />
            <p>Registered Users</p>
            <h2>25</h2>
          </div>
          <div className="admin-stat-card">
            <LayoutDashboard size={24} />
            <p>Platform Status</p>
            <h2>Demo</h2>
          </div>
        </div>

        <section className="admin-tender-section">
          <div className="admin-section-heading">
            <h2>Manage Tenders</h2>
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
                    <td>{tender.title}</td>
                    <td>{tender.category}</td>
                    <td>{tender.location}</td>
                    <td>{tender.deadline}</td>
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
            {filteredTenders.length === 0 && (
              <p className="admin-empty">No tenders found.</p>
            )}
          </div>
        </section>

        {showForm && (
          <div className="admin-modal-overlay">
            <div className="admin-modal">
              <div className="admin-modal-header">
                <h2>{editingId !== null ? "Edit Tender" : "Add New Tender"}</h2>
                <button onClick={() => setShowForm(false)} aria-label="Close form">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <label htmlFor="admin-title">Tender Title</label>
                <input id="admin-title" name="title" value={form.title} onChange={handleChange} required />
                <label htmlFor="admin-department">Department</label>
                <input id="admin-department" name="department" value={form.department} onChange={handleChange} required />
                <label htmlFor="admin-category">Category</label>
                <select id="admin-category" name="category" value={form.category} onChange={handleChange}>
                  <option>IT Services</option>
                  <option>Electronics</option>
                  <option>Furniture</option>
                  <option>Manufacturing</option>
                  <option>Construction</option>
                  <option>Healthcare</option>
                </select>
                <label htmlFor="admin-location">Location</label>
                <input id="admin-location" name="location" value={form.location} onChange={handleChange} required />
                <label htmlFor="admin-value">Estimated Value (INR)</label>
                <input id="admin-value" name="value" type="number" min="0" value={form.value} onChange={handleChange} required />
                <label htmlFor="admin-deadline">Closing Date</label>
                <input id="admin-deadline" name="deadline" type="date" value={form.deadline} onChange={handleChange} required />
                <div className="admin-modal-actions">
                  <button type="button" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button type="submit">
                    {editingId !== null ? "Update Tender" : "Save Tender"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
