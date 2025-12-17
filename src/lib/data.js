const REMOTE_DATA_URL =
  "https://script.google.com/macros/s/AKfycbwZPcvi5B3iWtXHe26xfActGvky1HlHJcAMFoH4xg2AYDLH1fH1HPgCL78YITBf4YlbcQ/exec";

export async function fetchDashboardData() {
  const tryFetch = async (url) => {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Не удалось загрузить данные");
    }
    return response.json();
  };

  try {
    return await tryFetch(REMOTE_DATA_URL);
  } catch (error) {
    return tryFetch("/data.json");
  }
}
