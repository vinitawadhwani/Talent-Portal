import React from 'react';

interface Tab { label: string; value: string; }
interface Props {
  tabs: Tab[];
  active: string;
  onChange: (val: string) => void;
  style?: React.CSSProperties;
}

export const TabBar = ({ tabs, active, onChange, style }: Props) => (
  <div className="tab-bar" style={style}>
    {tabs.map(t => (
      <button
        key={t.value}
        className={`tab-btn ${active === t.value ? 'active' : ''}`}
        onClick={() => onChange(t.value)}
      >
        {t.label}
      </button>
    ))}
  </div>
);
