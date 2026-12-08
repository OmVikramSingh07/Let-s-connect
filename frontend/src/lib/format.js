/**
 * Format an estimated trip budget in Indian Rupees (INR).
 */
export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export const SEASON_OPTIONS = [
  { value: '3-season', label: '3-season (Spring, Summer, Autumn)' },
  { value: '4-season', label: '4-season (Winter & Snow)' },
  { value: 'All-season', label: 'All-season (Year-round)' },
];

export function formatSeasonLabel(season) {
  const match = SEASON_OPTIONS.find((item) => item.value === season);
  return match ? match.label : season;
}
