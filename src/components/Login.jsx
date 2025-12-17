import { useState } from "react";

export default function Login({ onLogin, isLoading, errorMessage }) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setLocalError("");
    const result = onLogin(name, password);
    if (!result.ok) {
      setLocalError(result.message);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo">
          <img src="/logo.png" alt="SmartHub" />
        </div>
        <div className="login-eyebrow">Smart CRM</div>
        <h1>Вход в аналитику</h1>
        <p className="login-subtitle">
          Используйте ФИО из таблицы и персональный пароль.
        </p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>
            ФИО
            <input
              type="text"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Иванов Иван"
              autoComplete="username"
              required
            />
          </label>
          <label>
            Пароль
            <input
              type="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </label>
          {(localError || errorMessage) && (
            <div className="login-error">{localError || errorMessage}</div>
          )}
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Загрузка данных..." : "Войти"}
          </button>
        </form>
      </div>
      <div className="login-decor">
        <div className="login-orbit" />
        <div className="login-glow" />
      </div>
    </div>
  );
}
