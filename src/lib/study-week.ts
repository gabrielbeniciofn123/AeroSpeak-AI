export function studyWeek(demo: boolean, offset = 0) {
  const dateString = demo
    ? "2026-12-01"
    : new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Sao_Paulo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
  const today = new Date(dateString + "T12:00:00Z");
  const day = (today.getUTCDay() + 6) % 7;
  const monday = new Date(today);
  monday.setUTCDate(today.getUTCDate() - day + offset * 7);
  return { monday, day, weekKey: monday.toISOString().slice(0, 10) };
}
