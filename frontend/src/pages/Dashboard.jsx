import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import {
  CheckIcon,
  CopyIcon,
  EditIcon,
  ExternalLinkIcon,
  EyeIcon,
  KeyIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "../components/Icons";
import { CATEGORIES } from "../utils/passwordUtils";

function Dashboard() {
  const [credentials, setCredentials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchCredentials();
  }, []);

  const fetchCredentials = async () => {
    try {
      setError("");
      setLoading(true);
      const response = await api.get("/credentials");
      setCredentials(response.data.credentials || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUsername = async (id, username) => {
    if (!username) return;
    try {
      await navigator.clipboard.writeText(username);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  const handleDelete = async (id, title) => {
    const confirmed = window.confirm(
      `Delete "${title}" permanently from your vault?`
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await api.delete(`/credentials/${id}`);
      setCredentials((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to delete credential.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredCredentials = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return credentials.filter((cred) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (cred.category || "Other").toLowerCase() ===
          selectedCategory.toLowerCase();

      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        cred.title?.toLowerCase().includes(query) ||
        cred.username?.toLowerCase().includes(query) ||
        cred.url?.toLowerCase().includes(query) ||
        cred.category?.toLowerCase().includes(query) ||
        cred.notes?.toLowerCase().includes(query)
      );
    });
  }, [credentials, searchQuery, selectedCategory]);

  const uniqueCategoriesCount = useMemo(() => {
    const set = new Set(credentials.map((c) => c.category).filter(Boolean));
    return set.size;
  }, [credentials]);

  const lastUpdatedLabel = useMemo(() => {
    if (credentials.length === 0) return "—";
    const latest = credentials.reduce((max, item) => {
      const time = new Date(item.updated_at || item.created_at).getTime();
      return time > max ? time : max;
    }, 0);
    return latest
      ? new Date(latest).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "—";
  }, [credentials]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Your Vault</h1>
          <p className="page-subtitle">
            Manage, search, and decrypt your stored credentials securely.
          </p>
        </div>

        <Link to="/add-credential" className="btn-primary">
          <PlusIcon size={16} />
          <span>Add Credential</span>
        </Link>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">Stored Entries</span>
          <span className="stat-value">{credentials.length}</span>
          <span className="stat-meta">Encrypted with AES-256-GCM</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Categories Used</span>
          <span className="stat-value">{uniqueCategoriesCount}</span>
          <span className="stat-meta">Across {CATEGORIES.length} vault groups</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Last Activity</span>
          <span className="stat-value" style={{ fontSize: "1.25rem" }}>
            {lastUpdatedLabel}
          </span>
          <span className="stat-meta">Most recent entry update</span>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">
            <SearchIcon size={16} />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Search by title, username, URL, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-pills">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="empty-state">
          <p style={{ margin: 0 }}>Decrypting vault index...</p>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && credentials.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">
            <KeyIcon size={24} />
          </div>
          <h3>Your vault is empty</h3>
          <p>Add your first login credential to store it securely.</p>
          <Link to="/add-credential" className="btn-primary">
            <PlusIcon size={16} />
            <span>Add First Credential</span>
          </Link>
        </div>
      )}

      {!loading &&
        !error &&
        credentials.length > 0 &&
        filteredCredentials.length === 0 && (
          <div className="empty-state">
            <h3>No matching credentials</h3>
            <p>Try adjusting your search query or category filter.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
            >
              Clear Filters
            </button>
          </div>
        )}

      {!loading && !error && filteredCredentials.length > 0 && (
        <div className="vault-grid">
          {filteredCredentials.map((cred) => {
            const catClass = cred.category
              ? `cat-${cred.category.toLowerCase()}`
              : "";
            const initial = cred.title ? cred.title.charAt(0).toUpperCase() : "K";

            return (
              <article key={cred.id} className="vault-card">
                <div className="vault-card-top">
                  <div className="vault-card-identity">
                    <div className="vault-avatar">{initial}</div>
                    <div style={{ minWidth: 0 }}>
                      <h3 className="vault-card-title">{cred.title}</h3>
                      {cred.url ? (
                        <a
                          href={cred.url}
                          target="_blank"
                          rel="noreferrer"
                          className="vault-card-url"
                          title={cred.url}
                        >
                          <span>{cred.url.replace(/^https?:\/\//, "")}</span>
                          <ExternalLinkIcon size={12} />
                        </a>
                      ) : (
                        <span className="vault-card-url">No website URL</span>
                      )}
                    </div>
                  </div>

                  {cred.category && (
                    <span className={`category-badge ${catClass}`}>
                      {cred.category}
                    </span>
                  )}
                </div>

                <div className="vault-card-field">
                  <span title={cred.username || "No username"}>
                    {cred.username || "No username"}
                  </span>
                  {cred.username && (
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ padding: "4px 9px", fontSize: "0.75rem" }}
                      onClick={() => handleCopyUsername(cred.id, cred.username)}
                      title="Copy username"
                    >
                      {copiedId === cred.id ? (
                        <>
                          <CheckIcon size={13} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <CopyIcon size={13} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="vault-card-actions">
                  <Link
                    to={`/credentials/${cred.id}`}
                    className="btn-secondary"
                    style={{ padding: "7px 12px", fontSize: "0.8rem" }}
                  >
                    <EyeIcon size={14} />
                    <span>View &amp; Decrypt</span>
                  </Link>

                  <div className="vault-card-action-group">
                    <Link
                      to={`/edit-credential/${cred.id}`}
                      className="icon-btn accent"
                      style={{ padding: "7px 10px" }}
                      title="Edit credential"
                    >
                      <EditIcon size={14} />
                    </Link>

                    <button
                      type="button"
                      className="icon-btn danger"
                      style={{ padding: "7px 10px" }}
                      onClick={() => handleDelete(cred.id, cred.title)}
                      disabled={deletingId === cred.id}
                      title="Delete credential"
                    >
                      <TrashIcon size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
