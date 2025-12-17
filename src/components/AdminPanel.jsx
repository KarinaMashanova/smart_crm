import { useMemo, useState } from "react";
import Leaderboard from "./Leaderboard.jsx";
import {
  aggregateByManager,
  formatCurrency,
  formatNumber,
  getUniqueManagers,
  getUniqueMonths,
  toNumber,
} from "../lib/analytics.js";

export default function AdminPanel({ rows }) {
  const months = useMemo(() => getUniqueMonths(rows), [rows]);
  const managers = useMemo(() => getUniqueManagers(rows), [rows]);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedManager, setSelectedManager] = useState("all");

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const monthMatch =
        selectedMonth === "all" || row["Месяц"] === Number(selectedMonth);
      const managerMatch =
        selectedManager === "all" || row["Менеджер"] === selectedManager;
      return monthMatch && managerMatch;
    });
  }, [rows, selectedMonth, selectedManager]);

  const rowsForLeaders = useMemo(() => {
    if (selectedMonth === "all") {
      return rows;
    }
    return rows.filter((row) => row["Месяц"] === Number(selectedMonth));
  }, [rows, selectedMonth]);

  const leaderboardBase = useMemo(
    () => aggregateByManager(rowsForLeaders),
    [rowsForLeaders]
  );

  const topMargin = useMemo(
    () =>
      leaderboardBase
        .slice()
        .sort((a, b) => b.margin - a.margin)
        .slice(0, 5)
        .map((row) => ({ manager: row.manager, value: row.margin })),
    [leaderboardBase]
  );

  const topSalary = useMemo(
    () =>
      leaderboardBase
        .slice()
        .sort((a, b) => b.salary - a.salary)
        .slice(0, 5)
        .map((row) => ({ manager: row.manager, value: row.salary })),
    [leaderboardBase]
  );

  const topShifts = useMemo(
    () =>
      leaderboardBase
        .slice()
        .sort((a, b) => b.shifts - a.shifts)
        .slice(0, 5)
        .map((row) => ({ manager: row.manager, value: row.shifts })),
    [leaderboardBase]
  );

  return (
    <div className="admin-panel">
      <section className="admin-head">
        <div>
          <div className="hero-kicker">Административная панель</div>
          <h2>Сводка по всем сотрудникам</h2>
          <p>Фильтруйте по месяцу и менеджеру, сравнивайте лидеров.</p>
        </div>
        <div className="filters">
          <label>
            Месяц
            <select
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            >
              <option value="all">Все</option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>
          </label>
          <label>
            Менеджер
            <select
              value={selectedManager}
              onChange={(event) => setSelectedManager(event.target.value)}
            >
              <option value="all">Все</option>
              {managers.map((manager) => (
                <option key={manager} value={manager}>
                  {manager}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="leaderboard-grid">
        <Leaderboard title="Топ по марже" rows={topMargin} format="currency" />
        <Leaderboard title="Топ по зарплате" rows={topSalary} format="currency" />
        <Leaderboard title="Топ по сменам" rows={topShifts} format="number" />
      </section>

      <section className="panel table-panel">
        <div className="panel-header">
          <h3>Таблица показателей</h3>
          <span className="panel-chip">детализация</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Менеджер</th>
                <th>Месяц</th>
                <th>Маржа</th>
                <th>ЗП с бонусами</th>
                <th>Остаток</th>
                <th>Смены</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, index) => {
                const remaining = toNumber(
                  row["Остаток по ЗП с учетом штрафов и выплат"]
                );
                return (
                  <tr key={`${row["Менеджер"]}-${row["Месяц"]}-${index}`}>
                    <td>{row["Менеджер"]}</td>
                    <td>{row["Месяц"]}</td>
                    <td>{formatCurrency(row["Маржа общая"])}</td>
                    <td>{formatCurrency(row["Общая ЗП с бонусами"])}</td>
                    <td className={remaining < 0 ? "negative" : ""}>
                      {formatCurrency(row["Остаток по ЗП с учетом штрафов и выплат"])}
                    </td>
                    <td>{formatNumber(row["Кол-во смен"])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!filteredRows.length && (
            <div className="table-empty">Нет данных для выбранных фильтров.</div>
          )}
        </div>
      </section>
    </div>
  );
}
