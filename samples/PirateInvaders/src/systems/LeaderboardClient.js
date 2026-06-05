const BASE_URL = window.location.origin + '/pirate-invaders/api';
const NAME_RE = /^[A-Z0-9 _\-]{1,12}$/;
const MAX_SCORE = 999999999;

const LeaderboardClient = {
  async getScores() {
    try {
      const res = await fetch(`${BASE_URL}/scores`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  },

  async submitScore(name, score, wave) {
    const sanitizedName = String(name || '').replace(/[^A-Z0-9 _\-]/g, '').slice(0, 12);
    const safeScore = Math.max(0, Math.min(MAX_SCORE, Math.floor(Number(score) || 0)));
    const safeWave = Math.max(1, Math.min(9999, Math.floor(Number(wave) || 1)));

    if (!NAME_RE.test(sanitizedName)) return null;

    try {
      const res = await fetch(`${BASE_URL}/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: sanitizedName, score: safeScore, wave: safeWave }),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },
};

export default LeaderboardClient;
