export default function Header({ user, role, generatedAt, onLogout }) {
  return (
    <header className="app-header">
      <div className="brand-block">
        <img className="brand-logo" src="/logo.png" alt="SmartHub" />
        <div>
          <div className="brand">Smart CRM</div>
          <div className="subline">
            Данные обновлены:{" "}
            {generatedAt
              ? new Date(generatedAt).toLocaleString("ru-RU")
              : "—"}
          </div>
        </div>
      </div>
      <div className="header-meta">
        <div className="user-chip">
          <span>{user}</span>
          <span className="role-pill">
            {role === "admin" ? "ADMIN" : "USER"}
          </span>
        </div>
        <button className="ghost-button" onClick={onLogout}>
          Выйти
        </button>
      </div>
    </header>
  );
}
