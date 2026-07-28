export const fmtDate = (d?: string): string => {
  if (!d) return '—';
  const dt = new Date(d);
  return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const fmtDateTime = (d?: string, t?: string): string =>
  `${fmtDate(d)}${t ? ' at ' + t : ''}`;

export const generateTeamsLink = (): string => {
  const uid = () => Math.random().toString(36).substr(2, 9);
  return `https://teams.microsoft.com/l/meetup-join/19%3ameeting_${uid()}${uid()}%40thread.v2/0?context=%7b%22Tid%22%3a%22${uid()}%22%7d`;
};

export const getScoreClass = (score: number): string =>
  score >= 75 ? 'score-high' : score >= 50 ? 'score-med' : 'score-low';

export const getStatusClass = (status: string): string => `sp-${status}`;

export const getRatingBadgeClass = (rating: number): string => {
  const s = Math.round((rating / 5) * 100);
  return s >= 75 ? 'rb-high' : s >= 50 ? 'rb-med' : 'rb-low';
};

export const ratingToPercent = (rating: number): number =>
  Math.round((rating / 5) * 100);

export const JOB_EMOJIS = ['💻','🤖','📈','🎨','🔬','📊','🏗️','⚙️','🎯','💡','🧬','🌐'];
export const randomEmoji = () => JOB_EMOJIS[Math.floor(Math.random() * JOB_EMOJIS.length)];
