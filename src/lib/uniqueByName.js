// Keeps the first truck for each name, so a truck with two records shows once per rail.
export const uniqueByName = trucks => {
  const seen = new Set();
  return trucks.filter(t => {
    const key = (t.name || t.id).trim().toLowerCase();
    return !seen.has(key) && seen.add(key);
  });
};
