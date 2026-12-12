import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  EditIcon,
  ExternalLinkIcon,
  EyeIcon,
  EyeOffIcon,
  TrashIcon,
} from "../components/Icons";
import { evaluatePasswordStrength } from "../utils/passwordUtils";

function CredentialDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [credential, setCredential] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    api
      .get(`/credentials/${id}`)
      .then((res) => {
        if (active) setCredential(res.data.credential);
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setError(err.response?.data?.message || "Failed to load credential.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleCopy = async (field, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${credential?.title}" permanently from your vault?`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await api.delete(`/credentials/${id}`);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to delete credential.");
      setDeleting(false);
    }
  };

  const formatTimestamp = (ts) => {
    if (!ts) return "—";
    return new Date(ts).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="empty-state">
        <p style={{ margin: 0 }}>Decrypting credential...</p>
      </div>
    );
  }

  if (error || !credential) {
    return (
      <div>
        <div className="back-bar">
          <Link to="/dashboard" className="btn-secondary">
            <ArrowLeftIcon size={15} />
            <span>Back to Vault</span>
          </Link>
        </div>
        <div className="alert alert-error">{error || "Credential not found."}</div>
      </div>
    );
  }

  const strength = evaluatePasswordStrength(credential.password);
  const catClass = credential.category
    ? `cat-${credential.category.toLowerCase()}`
    : "";

  return (
    <div>
      <div className="back-bar">
        <Link to="/dashboard" className="btn-secondary">
          <ArrowLeftIcon size={15} />
          <span>Back to Vault</span>
        </Link>
      </div>

      <div className="details-card">
        <div className="details-header">
          <div className="vault-card-identity">
            <div className="vault-avatar" style={{ width: 48, height: 48, fontSize: "1.2rem" }}>
              {credential.title ? credential.title.charAt(0).toUpperCase() : "K"}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <h1 className="page-title" style={{ fontSize: "1.5rem", margin: 0 }}>
                  {credential.title}
                </h1>
                {credential.category && (
                  <span className={`category-badge ${catClass}`}>
                    {credential.category}
                  </span>
                )}
              </div>
              {credential.url && (
                <a
                  href={credential.url}
                  target="_blank"
                  rel="noreferrer"
                  className="vault-card-url"
                  style={{ maxWidth: "none", marginTop: "4px" }}
                >
                  <span>{credential.url}</span>
                  <ExternalLinkIcon size={12} />
                </a>
              )}
            </div>
          </div>

          <div className="detail-actions">
            <Link to={`/edit-credential/${credential.id}`} className="btn-secondary">
              <EditIcon size={15} />
              <span>Edit</span>
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              className="btn-danger"
              disabled={deleting}
            >
              <TrashIcon size={15} />
              <span>{deleting ? "Deleting..." : "Delete"}</span>
            </button>
          </div>
        </div>

        <div className="details-rows">
          <div className="detail-row">
            <div>
              <div className="detail-label">Username / Email</div>
              <div className="detail-value">{credential.username || "—"}</div>
            </div>
            {credential.username && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleCopy("username", credential.username)}
              >
                {copiedField === "username" ? <CheckIcon /> : <CopyIcon />}
                <span>{copiedField === "username" ? "Copied" : "Copy"}</span>
              </button>
            )}
          </div>

          <div className="detail-row">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="detail-label" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span>Decrypted Password</span>
                {strength.label && (
                  <span style={{ color: strength.color, textTransform: "none", letterSpacing: 0 }}>
                    • {strength.label}
                  </span>
                )}
              </div>
              <div className="detail-value mono">
                {showPassword ? credential.password : "••••••••••••••••"}
              </div>
            </div>
            <div className="detail-actions">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                <span>{showPassword ? "Hide" : "Reveal"}</span>
              </button>
              <button
                type="button"
                className="icon-btn accent"
                onClick={() => handleCopy("password", credential.password)}
              >
                {copiedField === "password" ? <CheckIcon /> : <CopyIcon />}
                <span>{copiedField === "password" ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <div className="detail-row">
            <div>
              <div className="detail-label">Website URL</div>
              <div className="detail-value">
                {credential.url ? (
                  <a
                    href={credential.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "var(--accent)", display: "inline-flex", alignItems: "center", gap: "6px" }}
                  >
                    <span>{credential.url}</span>
                    <ExternalLinkIcon size={13} />
                  </a>
                ) : (
                  "—"
                )}
              </div>
            </div>
          </div>

          <div className="detail-row column">
            <div className="detail-label">Notes</div>
            <div className="detail-value" style={{ whiteSpace: "pre-wrap", color: credential.notes ? "var(--text-primary)" : "var(--text-muted)" }}>
              {credential.notes || "No notes recorded."}
            </div>
          </div>
        </div>

        <div className="details-meta">
          <span>Created: {formatTimestamp(credential.created_at)}</span>
          <span>Last Updated: {formatTimestamp(credential.updated_at)}</span>
        </div>
      </div>
    </div>
  );
}

export default CredentialDetails;
