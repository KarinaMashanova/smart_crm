import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import StatCard from "./StatCard.jsx";
import InsightPanel from "./InsightPanel.jsx";
import {
  buildInsights,
  formatCurrency,
  formatNumber,
  getUniqueMonths,
  groupByMonth,
  summarizeRows,
} from "../lib/analytics.js";

const monthLabel = (month) =>
  new Intl.DateTimeFormat("ru-RU", { month: "short" }).format(
    new Date(2024, Number(month) - 1, 1)
  );

export default function Dashboard({ user, rows, allRows }) {
  const months = useMemo(() => getUniqueMonths(rows), [rows]);
  const [selectedMonth, setSelectedMonth] = useState("all");

  const filteredRows = useMemo(() => {
    if (selectedMonth === "all") {
      return rows;
    }
    return rows.filter((row) => row["Месяц"] === Number(selectedMonth));
  }, [rows, selectedMonth]);

  const comparisonRows = useMemo(() => {
    if (selectedMonth === "all") {
      return allRows;
    }
    return allRows.filter((row) => row["Месяц"] === Number(selectedMonth));
  }, [allRows, selectedMonth]);

  const summary = useMemo(
    () => summarizeRows(filteredRows),
    [filteredRows]
  );
  const monthly = useMemo(
    () =>
      groupByMonth(filteredRows).map((item) => ({
        ...item,
        label: monthLabel(item.month),
      })),
    [filteredRows]
  );
  const insights = useMemo(
    () => buildInsights(filteredRows, comparisonRows),
    [filteredRows, comparisonRows]
  );

  if (!rows.length) {
    return (
      <div className="dashboard empty-state">
        <div className="panel">
          <h2>Данных пока нет</h2>
          <p>Мы не нашли записи по сотруднику {user}.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <section className="hero">
        <div>
          <div className="hero-kicker">Персональная аналитика</div>
          <h2>Добро пожаловать, {user}.</h2>
          <p>
            Все ключевые показатели, динамика по месяцам и автоматические
            инсайты собраны на одном экране.
          </p>
        </div>
        <div className="hero-highlight">
          <div className="hero-metric">
            <span>Итоговая маржа</span>
            <strong>{formatCurrency(summary.margin)}</strong>
          </div>
          <div className="hero-metric">
            <span>Общая зарплата</span>
            <strong>{formatCurrency(summary.salary)}</strong>
          </div>
        </div>
      </section>

      <section className="month-switcher">
        <span>Период</span>
        <div className="month-buttons">
          <button
            type="button"
            className={selectedMonth === "all" ? "active" : ""}
            onClick={() => setSelectedMonth("all")}
          >
            Все
          </button>
          {months.map((month) => (
            <button
              key={month}
              type="button"
              className={selectedMonth === String(month) ? "active" : ""}
              onClick={() => setSelectedMonth(String(month))}
            >
              {monthLabel(month)}
            </button>
          ))}
        </div>
      </section>

      <section className="stat-grid">
        <StatCard
          title="Общая маржа"
          value={formatCurrency(summary.margin)}
          hint="Сумма по всем месяцам"
        />
        <StatCard
          title="Общая ЗП с бонусами"
          value={formatCurrency(summary.salary)}
          hint="Включая премии и надбавки"
        />
        <StatCard
          title="Остаток по ЗП"
          value={formatCurrency(summary.remaining)}
          hint="С учетом выплат и штрафов"
        />
        <StatCard
          title="Количество смен"
          value={formatNumber(summary.shifts)}
          hint="Всего за период"
        />
      </section>

      <section className="chart-grid">
        <div className="panel chart-panel">
          <div className="panel-header">
            <h3>Маржа по месяцам</h3>
            <span className="panel-chip">столбчатый</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e7e3dc" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                labelFormatter={(label) => `Месяц: ${label}`}
              />
              <Bar dataKey="margin" fill="#ff6a3d" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel chart-panel">
          <div className="panel-header">
            <h3>Зарплата с бонусами</h3>
            <span className="panel-chip">линия</span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e7e3dc" />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                labelFormatter={(label) => `Месяц: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="salary"
                stroke="#00a77a"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="insight-grid">
        <InsightPanel insights={insights} />
        <div className="panel summary-panel">
          <div className="panel-header">
            <h3>Сводка по месяцам</h3>
            <span className="panel-chip">тренды</span>
          </div>
          <div className="summary-list">
            {monthly.map((item) => (
              <div className="summary-row" key={item.month}>
                <div className="summary-month">{item.label}</div>
                <div className="summary-values">
                  <span>{formatCurrency(item.margin)}</span>
                  <span>{formatCurrency(item.salary)}</span>
                  <span>{formatNumber(item.shifts)} смен</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
