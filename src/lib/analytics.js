const ADMIN_NAMES = new Set(["ADMIN", "АДМИН"]);

export const normalizeName = (value = "") =>
  value.toString().trim().replace(/\s+/g, " ").toUpperCase();

export const isAdminName = (value = "") => ADMIN_NAMES.has(normalizeName(value));

export const toNumber = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === "string") {
    const cleaned = value
      .replace(/\s+/g, "")
      .replace(",", ".")
      .replace(/[^0-9.-]/g, "");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(toNumber(value));

export const formatNumber = (value) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(
    toNumber(value)
  );

export const summarizeRows = (rows) => {
  return rows.reduce(
    (acc, row) => {
      acc.margin += toNumber(row["Маржа общая"]);
      acc.salary += toNumber(row["Общая ЗП с бонусами"]);
      acc.remaining += toNumber(
        row["Остаток по ЗП с учетом штрафов и выплат"]
      );
      acc.shifts += toNumber(row["Кол-во смен"]);
      return acc;
    },
    { margin: 0, salary: 0, remaining: 0, shifts: 0 }
  );
};

export const groupByMonth = (rows) => {
  const map = new Map();
  rows.forEach((row) => {
    const month = row["Месяц"];
    if (!map.has(month)) {
      map.set(month, { month, margin: 0, salary: 0, remaining: 0, shifts: 0 });
    }
    const entry = map.get(month);
    entry.margin += toNumber(row["Маржа общая"]);
    entry.salary += toNumber(row["Общая ЗП с бонусами"]);
    entry.remaining += toNumber(
      row["Остаток по ЗП с учетом штрафов и выплат"]
    );
    entry.shifts += toNumber(row["Кол-во смен"]);
  });
  return Array.from(map.values()).sort((a, b) => a.month - b.month);
};

export const aggregateByManager = (rows) => {
  const map = new Map();
  rows.forEach((row) => {
    const manager = row["Менеджер"] || "Без имени";
    if (!map.has(manager)) {
      map.set(manager, {
        manager,
        margin: 0,
        salary: 0,
        remaining: 0,
        shifts: 0,
        months: new Set(),
      });
    }
    const entry = map.get(manager);
    entry.margin += toNumber(row["Маржа общая"]);
    entry.salary += toNumber(row["Общая ЗП с бонусами"]);
    entry.remaining += toNumber(
      row["Остаток по ЗП с учетом штрафов и выплат"]
    );
    entry.shifts += toNumber(row["Кол-во смен"]);
    entry.months.add(row["Месяц"]);
  });
  return Array.from(map.values()).map((entry) => ({
    ...entry,
    months: Array.from(entry.months).sort((a, b) => a - b),
  }));
};

export const buildInsights = (userRows, allRows) => {
  const insights = [];
  if (!userRows.length) {
    return ["Пока нет данных по выбранному сотруднику."];
  }

  const userSummary = summarizeRows(userRows);
  const monthly = groupByMonth(userRows);
  const leaderboard = aggregateByManager(allRows).sort(
    (a, b) => b.margin - a.margin
  );
  const userName = userRows[0]["Менеджер"];
  const userRank = leaderboard.findIndex(
    (item) => normalizeName(item.manager) === normalizeName(userName)
  );
  const totalMarginAll = leaderboard.reduce((sum, item) => sum + item.margin, 0);
  const averageMarginAll =
    leaderboard.length > 0 ? totalMarginAll / leaderboard.length : 0;
  const marginShare =
    totalMarginAll > 0 ? (userSummary.margin / totalMarginAll) * 100 : 0;

  if (userRank > -1 && userRank < 3) {
    insights.push("Вы входите в топ-3 сотрудников по общей марже.");
  } else if (userRank > -1) {
    insights.push(`Ваше место в рейтинге по марже: ${userRank + 1}.`);
  }

  const salaryRank = leaderboard
    .slice()
    .sort((a, b) => b.salary - a.salary)
    .findIndex((item) => normalizeName(item.manager) === normalizeName(userName));
  if (salaryRank > -1 && salaryRank < 3) {
    insights.push("Вы в топ-3 по общей зарплате с бонусами.");
  }

  if (averageMarginAll > 0) {
    const diff = ((userSummary.margin - averageMarginAll) / averageMarginAll) * 100;
    insights.push(
      diff >= 0
        ? `Маржа выше среднего по команде на ${diff.toFixed(1)}%.`
        : `Маржа ниже среднего по команде на ${Math.abs(diff).toFixed(1)}%.`
    );
  }

  if (marginShare > 0) {
    insights.push(`Вклад в общую маржу команды: ${marginShare.toFixed(1)}%.`);
  }

  if (monthly.length >= 2) {
    const last = monthly[monthly.length - 1];
    const prev = monthly[monthly.length - 2];
    const marginChange =
      prev.margin === 0 ? 0 : ((last.margin - prev.margin) / prev.margin) * 100;
    const salaryChange =
      prev.salary === 0 ? 0 : ((last.salary - prev.salary) / prev.salary) * 100;
    if (marginChange > 5) {
      insights.push(
        `Маржа выросла на ${marginChange.toFixed(1)}% по сравнению с прошлым месяцем.`
      );
    } else if (marginChange < -5) {
      insights.push(
        `Маржа снизилась на ${Math.abs(marginChange).toFixed(
          1
        )}% по сравнению с прошлым месяцем.`
      );
    } else {
      insights.push("Маржа стабильна относительно прошлого месяца.");
    }
    if (salaryChange > 5) {
      insights.push(
        `Зарплата выросла на ${salaryChange.toFixed(1)}% к прошлому месяцу.`
      );
    } else if (salaryChange < -5) {
      insights.push(
        `Зарплата снизилась на ${Math.abs(salaryChange).toFixed(
          1
        )}% к прошлому месяцу.`
      );
    }
  }

  const bestMonth = monthly
    .slice()
    .sort((a, b) => b.margin - a.margin)[0];
  const worstMonth = monthly
    .slice()
    .sort((a, b) => a.margin - b.margin)[0];
  if (bestMonth && worstMonth && monthly.length > 1) {
    insights.push(
      `Лучший месяц по марже: ${bestMonth.month}, худший: ${worstMonth.month}.`
    );
  }

  const totalCashMargin = userRows.reduce(
    (sum, row) => sum + toNumber(row["Маржа нал"]),
    0
  );
  const totalCardMargin = userRows.reduce(
    (sum, row) => sum + toNumber(row["Маржа безнал"]),
    0
  );
  const cashShare =
    totalCashMargin + totalCardMargin > 0
      ? (totalCashMargin / (totalCashMargin + totalCardMargin)) * 100
      : 0;
  if (totalCashMargin + totalCardMargin > 0) {
    insights.push(`Доля наличной маржи: ${cashShare.toFixed(1)}%.`);
  }

  const totalBonus = userRows.reduce(
    (sum, row) =>
      sum +
      (toNumber(row["Общая ЗП с бонусами"]) - toNumber(row["ЗП"])),
    0
  );
  if (totalBonus !== 0) {
    insights.push(`Сумма бонусов за период: ${formatCurrency(totalBonus)}.`);
  }

  const totalPaid = userRows.reduce(
    (sum, row) => sum + toNumber(row["Выплата зарплаты"]),
    0
  );
  const totalFines = userRows.reduce(
    (sum, row) => sum + toNumber(row["Штрафы"]),
    0
  );
  if (totalPaid > 0) {
    insights.push(`Фактически выплачено за период: ${formatCurrency(totalPaid)}.`);
  }
  if (totalFines > 0) {
    insights.push(`Сумма штрафов: ${formatCurrency(totalFines)}.`);
  }

  if (userSummary.shifts > 0) {
    const marginPerShift = userSummary.margin / userSummary.shifts;
    insights.push(`Маржа на смену: ${formatCurrency(marginPerShift)}.`);
  }

  if (userSummary.remaining < 0) {
    insights.push("Есть задолженность по выплатам, стоит уточнить детали.");
  } else {
    insights.push("Остаток по зарплате положительный.");
  }

  return insights.slice(0, 8);
};

export const getUniqueMonths = (rows) =>
  Array.from(new Set(rows.map((row) => row["Месяц"])))
    .filter((value) => value !== undefined && value !== null && value !== "")
    .sort((a, b) => a - b);

export const getUniqueManagers = (rows) =>
  Array.from(new Set(rows.map((row) => row["Менеджер"])))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "ru"));
