import React from 'react';

interface Props {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const Card = ({ children, className = '', style }: Props) => (
  <div className={`card ${className}`} style={style}>{children}</div>
);

export const CardHeader = ({ children }: { children: React.ReactNode }) => (
  <div className="card-header">{children}</div>
);

export const CardTitle = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div className="card-title" style={style}>{children}</div>
);
