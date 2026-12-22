export function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatNumber(value) {
  return Number(value ?? 0).toLocaleString();
}

export function getUsagePercent(used, limit) {
  const safeLimit = Number(limit ?? 0);
  if (safeLimit <= 0) return 0;
  return Math.min(100, Math.round((Number(used ?? 0) / safeLimit) * 100));
}
