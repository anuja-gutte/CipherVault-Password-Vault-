import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import {
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  SparklesIcon,
} from "../components/Icons";
import {
  CATEGORIES,
  evaluatePasswordStrength,
  generateStrongPassword,
} from "../utils/passwordUtils";

function EditCredential() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    username: "",
    password: "",
    url: "",
    category: "",
    notes: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setFetching(true);
    setError("");

    api
      .get(`/credentials/${id}`)
      .then((res) => {
        if (!active) return;
        const cred = res.data.credential;
        setFormData({
          title: cred.title || "",
          username: cred.username || "",
          password: cred.password || "",
          url: cred.url || "",
          category: cred.category || "",
          notes: cred.notes || "",
        });
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setError(err.response?.data?.message || "Failed to load credential.");
        }
      })
      .finally(() => {
        if (active) setFetching(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const strength = evaluatePasswordStrength(formData.password);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGeneratePassword = () => {
    const generated = generateStrongPassword(16);
    setFormData((prev) => ({ ...prev, password: generated }));
    setShowPassword(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      await api.put(`/credentials/${id}`, formData);
      navigate(`/credentials/${id}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update credential.");
    } finally {
      setSaving(false);
    }
  };

  if (fetching) {
    return (
      <div className="empty-state">
        <p style={{ margin: 0 }}>Loading credential for editing...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="back-bar">
        <Link to={`/credentials/${id}`} className="btn-secondary">
          <ArrowLeftIcon size={15} />
          <span>Back to Details</span>
        </Link>
      </div>

      <div className="form-card">
        <div style={{ marginBottom: "24px" }}>
          <h1 className="page-title" style={{ fontSize: "1.45rem" }}>
            Edit Credential
          </h1>
          <p className="page-subtitle">
            Update details and re-encrypt your password with a fresh IV.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="edit-title">Title *</label>
              <input
                id="edit-title"
                type="text"
                name="title"
                className="form-control"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-category">Category</label>
              <select
                id="edit-category"
                name="category"
                className="form-control"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="">Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="edit-username">Username / Email *</label>
              <input
                id="edit-username"
                type="text"
                name="username"
                className="form-control"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-url">Website URL</label>
              <input
                id="edit-url"
                type="url"
                name="url"
                className="form-control"
                placeholder="https://example.com"
                value={formData.url}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="edit-password">Password *</label>
              <div className="password-input-container">
                <input
                  id="edit-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control mono"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="icon-btn"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
                <button
                  type="button"
                  onClick={handleGeneratePassword}
                  className="icon-btn accent"
                  title="Generate strong 16-character password"
                >
                  <SparklesIcon />
                  <span>Generate</span>
                </button>
              </div>
              {formData.password && (
                <div className="strength-meter">
                  <div className="strength-track">
                    <div
                      className="strength-fill"
                      style={{
                        width: strength.width,
                        backgroundColor: strength.color,
                      }}
                    />
                  </div>
                  <span
                    className="strength-label"
                    style={{ color: strength.color }}
                  >
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="form-group full-width">
              <label htmlFor="edit-notes">Notes</label>
              <textarea
                id="edit-notes"
                name="notes"
                className="form-control"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-actions">
            <Link to={`/credentials/${id}`} className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditCredential;
