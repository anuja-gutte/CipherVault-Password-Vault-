import { ShieldLockIcon } from "./Icons";

function AuthLayout({ subtitle = "Zero-knowledge inspired encrypted vault", children }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <ShieldLockIcon size={24} />
          </div>
          <h1 className="app-title">CipherVault</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>

        {children}
      </div>
    </div>
  );
}

export default AuthLayout;
