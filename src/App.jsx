import { useEffect, useMemo, useState } from "react";
import Login from "./components/Login.jsx";
import Dashboard from "./components/Dashboard.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import Header from "./components/Header.jsx";
import { fetchDashboardData } from "./lib/data.js";
import { isAdminName, normalizeName } from "./lib/analytics.js";

const STORAGE_KEY = "smart-crm-session";

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [session, setSession] = useState(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    let mounted = true;
    fetchDashboardData()
      .then((payload) => {
        if (mounted) {
          setData(payload);
          setError("");
        }
      })
      .catch(() => {
        if (mounted) {
          setError("Не удалось загрузить JSON-данные.");
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = (name, password) => {
    if (!data) {
      return { ok: false, message: "Данные еще загружаются." };
    }
    const normalized = normalizeName(name);
    let entry = data.verification?.find(
      (item) => normalizeName(item["Сотрудник"]) === normalized
    );
    if (!entry && isAdminName(name)) {
      entry = data.verification?.find((item) =>
        isAdminName(item["Сотрудник"])
      );
    }
    if (!entry) {
      return { ok: false, message: "Сотрудник не найден." };
    }
    const storedPassword = String(entry["Пароль"] ?? "");
    if (storedPassword !== password) {
      return { ok: false, message: "Неверный пароль." };
    }
    const canonicalName = entry["Сотрудник"] || name;
    const nextSession = {
      name: canonicalName,
      role: isAdminName(canonicalName) ? "admin" : "user",
    };
    setSession(nextSession);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    return { ok: true };
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  useEffect(() => {
    if (!data || !session) {
      return;
    }
    const exists = data.verification?.some(
      (entry) => normalizeName(entry["Сотрудник"]) === normalizeName(session.name)
    );
    if (!exists) {
      handleLogout();
    }
  }, [data, session]);

  const employees = useMemo(() => {
    return (data?.employees || []).filter(
      (row) => Number(row["Месяц"]) >= 11
    );
  }, [data]);
  const userRows = useMemo(() => {
    if (!session) {
      return [];
    }
    return employees.filter(
      (row) => normalizeName(row["Менеджер"]) === normalizeName(session.name)
    );
  }, [employees, session]);

  if (!session) {
    return (
      <Login
        onLogin={handleLogin}
        isLoading={loading}
        errorMessage={error}
      />
    );
  }

  if (loading || error) {
    return (
      <div className="app-shell">
        <Header
          user={session.name}
          role={session.role}
          generatedAt={data?.generated_at}
          onLogout={handleLogout}
        />
        <main className="app-main">
          <div className="panel">
            <h3>{loading ? "Загрузка данных..." : "Ошибка загрузки"}</h3>
            <p>
              {loading
                ? "Подождите, данные обновляются."
                : "Проверьте наличие файла public/data.json."}
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Header
        user={session.name}
        role={session.role}
        generatedAt={data?.generated_at}
        onLogout={handleLogout}
      />
      <main className="app-main">
        {session.role === "admin" ? (
          <AdminPanel rows={employees} />
        ) : (
          <Dashboard user={session.name} rows={userRows} allRows={employees} />
        )}
      </main>
    </div>
  );
}
