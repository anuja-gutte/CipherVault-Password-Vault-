import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

function AddCredential() {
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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
    setLoading(true);

    try {
      await api.post("/credentials", formData);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to save credential.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="back-bar">
        <Link to="/dashboard" className="btn-secondary">
          <ArrowLeftIcon size={15} />
          <span>Back to Vault</span>
        </Link>
      </div>

      <div className="form-card">
        <div style={{ marginBottom: "24px" }}>
          <h1 className="page-title" style={{ fontSize: "1.45rem" }}>
            Add New Credential
          </h1>
          <p className="page-subtitle">
            Passwords are encrypted with AES-256-GCM before storage.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="add-title">Title *</label>
              <input
                id="add-title"
                type="text"
                name="title"
                className="form-control"
                placeholder="e.g. GitHub, Gmail, AWS"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="add-category">Category</label>
              <select
                id="add-category"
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
              <label htmlFor="add-username">Username / Email *</label>
              <input
                id="add-username"
                type="text"
                name="username"
                className="form-control"
                placeholder="you@example.com"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="add-url">Website URL</label>
              <input
                id="add-url"
                type="url"
                name="url"
                className="form-control"
                placeholder="https://example.com"
                value={formData.url}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="add-password">
                <span>Password *</span>
              </label>
              <div className="password-input-container">
                <input
                  id="add-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control mono"
                  placeholder="Enter or generate a strong password"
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
              <label htmlFor="add-notes">Notes</label>
              <textarea
                id="add-notes"
                name="notes"
                className="form-control"
                placeholder="Recovery codes, security questions, or extra details..."
                value={formData.notes}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-actions">
            <Link to="/dashboard" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Encrypting & Saving..." : "Save Credential"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddCredential;
