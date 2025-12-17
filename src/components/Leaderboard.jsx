import { formatCurrency, formatNumber } from "../lib/analytics.js";

const formatterByType = {
  currency: formatCurrency,
  number: formatNumber,
};

export default function Leaderboard({ title, rows, format = "currency" }) {
  const formatter = formatterByType[format] || formatNumber;
  return (
    <div className="panel leaderboard">
      <div className="panel-header">
        <h3>{title}</h3>
        <span className="panel-chip">лидеры</span>
      </div>
      <ol>
        {rows.map((row, index) => (
          <li
            key={`${row.manager}-${index}`}
            className={index < 3 ? "leader-top" : ""}
          >
            <span className="leader-name">{row.manager}</span>
            <span className="leader-value">{formatter(row.value)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
