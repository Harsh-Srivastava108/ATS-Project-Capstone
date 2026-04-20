export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {children}
      </div>
    </div>
  );
}