import { useState } from "react";
import {
  RefreshCw,
  X,
  CheckCircle2,
  ShieldCheck
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function TenderSyncModal({ isOpen, onClose, onSyncComplete }) {
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSync = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/ai-tenders/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          category: category.trim() || undefined,
          state: state.trim() || undefined
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to synchronize tenders.");
      }

      setResult(data);
      if (onSyncComplete) {
        onSyncComplete();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="ai-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <div className="modal-icon-badge">
              <RefreshCw size={20} />
            </div>
            <div>
              <h3>Sync Official Government Tenders</h3>
              <p>Official Central &amp; State E-Procurement Discovery</p>
            </div>
          </div>

          <button type="button" className="close-modal-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="ai-info-banner">
            <ShieldCheck size={18} className="shield-icon" />
            <div>
              <strong>Government E-Procurement Synchronization</strong>
              <p>
                Retrieves and refreshes open public procurement notices from official
                registries including GeM (Government e-Marketplace), CPPP, Indian Railways (IREPS),
                and State e-tendering portals.
              </p>
            </div>
          </div>

          <form onSubmit={handleSync}>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="sync-category">Industry Sector (Optional)</label>
                <select
                  id="sync-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="modal-input"
                >
                  <option value="">All Sectors</option>
                  <option value="IT Services">IT &amp; Software Services</option>
                  <option value="Solar & Renewable Energy">Solar &amp; Renewable Energy</option>
                  <option value="Healthcare & Medical Equipment">Healthcare &amp; Medical Devices</option>
                  <option value="Telecommunications & IT">Telecommunications &amp; Networking</option>
                  <option value="Railways & Heavy Engineering">Railways &amp; Heavy Engineering</option>
                  <option value="Furniture">Furniture &amp; Fixtures</option>
                  <option value="Construction">Civil &amp; Construction Works</option>
                  <option value="Manufacturing">Manufacturing &amp; Fabrication</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="sync-state">State / Region (Optional)</label>
                <input
                  id="sync-state"
                  type="text"
                  placeholder="e.g. All India, Punjab, Delhi"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="modal-input"
                />
              </div>
            </div>

            {error && (
              <div className="modal-error-box">
                <p>⚠️ {error}</p>
              </div>
            )}

            {result && (
              <div className="modal-success-box">
                <CheckCircle2 size={18} />
                <div>
                  <strong>{result.message}</strong>
                  <p>
                    Processed: {result.details?.totalProcessed || 0} notices |{" "}
                    New: {result.details?.insertedCount || 0} |{" "}
                    Updated: {result.details?.updatedCount || 0}
                  </p>
                </div>
              </div>
            )}

            <div className="modal-footer">
              <button
                type="button"
                className="cancel-btn"
                onClick={onClose}
              >
                Close
              </button>

              <button
                type="submit"
                className="submit-sync-btn"
                disabled={loading}
              >
                <RefreshCw size={16} className={loading ? "spin" : ""} />
                <span>{loading ? "Synchronizing Notices..." : "Fetch & Sync Live Tenders"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default TenderSyncModal;

