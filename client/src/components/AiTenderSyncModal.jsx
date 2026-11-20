import { useState } from "react";
import {
  Sparkles,
  X,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Key,
  Layers,
  HelpCircle
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

function AiTenderSyncModal({ isOpen, onClose, onSyncComplete }) {
  const [provider, setProvider] = useState("gemini");
  const [apiKey, setApiKey] = useState("");
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showGuide, setShowGuide] = useState(false);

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
          provider,
          apiKey: apiKey.trim() || undefined,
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
              <Sparkles size={20} />
            </div>
            <div>
              <h3>Sync Live Indian Govt Tenders</h3>
              <p>Powered by Google Gemini &amp; xAI Grok E-Procurement Engine</p>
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
              <strong>Official Indian Procurement Opportunities</strong>
              <p>
                Pulls or generates active tenders across GeM (Government e-Marketplace),
                CPPP, Indian Railways (IREPS), and state e-procurement portals.
              </p>
            </div>
          </div>

          <form onSubmit={handleSync}>
            <div className="form-group">
              <label>AI Provider / Source Engine</label>
              <div className="provider-selector">
                <button
                  type="button"
                  className={`provider-pill ${provider === "gemini" ? "active" : ""}`}
                  onClick={() => setProvider("gemini")}
                >
                  <Sparkles size={15} />
                  <span>Google Gemini API</span>
                </button>
                <button
                  type="button"
                  className={`provider-pill ${provider === "grok" ? "active" : ""}`}
                  onClick={() => setProvider("grok")}
                >
                  <Layers size={15} />
                  <span>xAI Grok API</span>
                </button>
                <button
                  type="button"
                  className={`provider-pill ${provider === "auto" ? "active" : ""}`}
                  onClick={() => setProvider("auto")}
                >
                  <ShieldCheck size={15} />
                  <span>GeM Official Catalog</span>
                </button>
              </div>
            </div>

            {provider !== "auto" && (
              <div className="form-group">
                <div className="label-with-help">
                  <label htmlFor="ai-api-key">
                    <Key size={14} /> {provider === "gemini" ? "Gemini" : "Grok"} API Key (Optional)
                  </label>
                  <button
                    type="button"
                    className="help-link"
                    onClick={() => setShowGuide(!showGuide)}
                  >
                    <HelpCircle size={13} /> {showGuide ? "Hide Guide" : "How to get key?"}
                  </button>
                </div>

                <input
                  id="ai-api-key"
                  type="password"
                  placeholder={
                    provider === "gemini"
                      ? "AIzaSy... (Leave empty to use server .env or official catalog)"
                      : "xai-... (Leave empty to use server .env or official catalog)"
                  }
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="modal-input"
                />

                {showGuide && (
                  <div className="api-key-guide-box">
                    <h4>How to get your free API key:</h4>
                    {provider === "gemini" ? (
                      <ul>
                        <li>
                          Visit{" "}
                          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">
                            Google AI Studio (aistudio.google.com) <ExternalLink size={12} />
                          </a>
                        </li>
                        <li>Sign in with your Google account and click "Create API key".</li>
                        <li>Paste it here, or save as <code>GEMINI_API_KEY=your_key</code> in <code>server/.env</code>.</li>
                      </ul>
                    ) : (
                      <ul>
                        <li>
                          Visit{" "}
                          <a href="https://console.x.ai" target="_blank" rel="noreferrer">
                            xAI Developer Console (console.x.ai) <ExternalLink size={12} />
                          </a>
                        </li>
                        <li>Generate a Grok API key and paste it here.</li>
                        <li>Or save as <code>GROK_API_KEY=your_key</code> in <code>server/.env</code>.</li>
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="form-row-2">
              <div className="form-group">
                <label>Target Category (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. IT Services, Solar, Healthcare"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="modal-input"
                />
              </div>

              <div className="form-group">
                <label>State / Region (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Punjab, Delhi, Maharashtra"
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
                    Processed: {result.details?.totalProcessed || 0} tenders |{" "}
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
                <span>{loading ? "Synchronizing Tenders..." : "Fetch & Sync Live Tenders"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AiTenderSyncModal;
