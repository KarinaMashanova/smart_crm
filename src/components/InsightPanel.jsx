export default function InsightPanel({ insights }) {
  return (
    <div className="panel insights">
      <div className="panel-header">
        <h3>Инсайты</h3>
        <span className="panel-chip">автоматический анализ</span>
      </div>
      <ul>
        {insights.map((item, index) => (
          <li key={`${item}-${index}`}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
