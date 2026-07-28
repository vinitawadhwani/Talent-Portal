import React from 'react';

interface Props { children: React.ReactNode; className?: string; style?: React.CSSProperties; }

export const Tag = ({ children, color = 'purple' }: { children: React.ReactNode; color?: string }) => (
  <span className={`tag tag-${color}`}>{children}</span>
);

export const ScoreBadge = ({ score }: { score: number }) => {
  const cls = score >= 75 ? 'score-high' : score >= 50 ? 'score-med' : 'score-low';
  return <span className={`score-badge ${cls}`}>⚡ {score}%</span>;
};

export const StatusPill = ({ status }: { status: string }) => (
  <span className={`status-pill sp-${status}`}>
    {status.charAt(0).toUpperCase() + status.slice(1)}
  </span>
);

export const Stars = ({ rating }: { rating: number }) => (
  <span className="stars" style={{ color: 'var(--warn)', letterSpacing: '1px', fontSize: '.84rem' }}>
    {[1,2,3,4,5].map(i => (
      <span key={i} style={{ opacity: i <= Math.round(rating) ? 1 : 0.15 }}>★</span>
    ))}
  </span>
);

export const SkillChip = ({ children }: { children: string }) => (
  <span className="chip">{children}</span>
);

export const TeamsBadge = () => (
  <span className="teams-badge">🟦 Set</span>
);
