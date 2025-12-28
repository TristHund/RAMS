// Formatting utility functions

export const formatCurrency = (v) => {
  if (v >= 1000000) return `€${(v / 1000000).toFixed(2)}M`;
  if (v >= 1000) return `€${(v / 1000).toFixed(1)}K`;
  return `€${v.toFixed(0)}`;
};

export const formatNines = (a) => {
  if (a >= 0.99999) return '5 nines';
  if (a >= 0.9999) return '4 nines';
  if (a >= 0.999) return '3 nines';
  if (a >= 0.99) return '2 nines';
  return `${(a * 100).toFixed(2)}%`;
};

export const formatDowntime = (u) => {
  const h = u * 8760;
  return h < 1 ? `${(h * 60).toFixed(1)}min/yr` : `${h.toFixed(1)}hrs/yr`;
};
