export const offers = [
  ["HELLO10", "Welcome discount", 500, 10, 500],
  ["SAVE200", "Flat savings", 1500, 0, 200],
  ["TYPE15", "Switch upgrade", 4000, 15, 800],
  ["DUO900", "Desk refresh", 7500, 0, 900],
  ["STUDIO20", "Studio special", 12000, 20, 3000],
].map(([code, title, min, percent, cap]) => ({
  code,
  title,
  min,
  percent,
  cap,
  expires: "2027-12-31",
}));
export const expiresAt = (o) =>
  Date.parse(o.expires + "T00:00:00+05:30") + 86400000;
export function deal(o, total, now) {
  const shortfall = Math.max(0, o.min - total);
  const reason = now >= expiresAt(o) ? "expired" : shortfall ? "minimum" : null;
  return {
    ...o,
    shortfall,
    reason,
    saving: reason
      ? 0
      : o.percent
        ? Math.min(o.cap, Math.round((total * o.percent) / 100))
        : o.cap,
  };
}
