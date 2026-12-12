// Seasons last 4 weeks. Demo season 03 starts Monday 23 Nov 2026.
const SEASON_START = new Date("2026-11-23T00:00:00");
const SEASON_DAYS = 28;

export function seasonInfo(now = new Date()) {
  const elapsed = Math.floor((now.getTime() - SEASON_START.getTime()) / 86_400_000);
  const dayInSeason = ((elapsed % SEASON_DAYS) + SEASON_DAYS) % SEASON_DAYS;
  const number = 3 + Math.floor(elapsed / SEASON_DAYS);
  return {
    number,
    week: Math.floor(dayInSeason / 7) + 1,
    daysLeft: SEASON_DAYS - dayInSeason,
  };
}
