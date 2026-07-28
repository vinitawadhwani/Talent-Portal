import React from 'react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/common/Card';
import { ScoreBadge, Stars, Tag } from '../components/common/Badge';

export const Matches = () => {
  const { state } = useApp();
  const all = [
    ...state.candidates.map(c => ({ ...c, type: 'resume' as const })),
    ...state.linkedIn.map(l => ({ ...l, type: 'linkedin' as const })),
  ];

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left">
          <div className="ptitle">All Matches</div>
          <div className="psub">{all.length} profile{all.length !== 1 ? 's' : ''} analyzed</div>
        </div>
      </div>
      <div className="divider" />

      {all.length === 0 ? (
        <div className="empty-state"><div className="ei">✨</div><p>No matches yet.<br/>Analyze candidates or LinkedIn profiles first.</p></div>
      ) : all.map(p => (
        <Card key={p.id}>
          <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:12 }}>
            <div className="cand-avatar-sm">{p.type === 'linkedin' ? '💼' : '👤'}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700,color:'#fff' }}>{p.name}</div>
              <div style={{ color:'var(--muted)',fontSize:'.74rem',marginTop:2 }}>
                {p.title} · <Tag color={p.type === 'linkedin' ? 'blue' : 'purple'}>{p.type === 'linkedin' ? 'LinkedIn' : 'Resume'}</Tag>
              </div>
            </div>
            <Stars rating={p.rating||0} />
          </div>
          {p.matches?.length ? p.matches.map((m,i) => (
            <div key={i} className="list-row">
              <div className="list-body">
                <div className="list-title">{m.job?.title}</div>
                <div className="list-meta">{m.job?.company}</div>
              </div>
              <div className="match-bar-wrap" style={{ width:100,margin:'0 12px' }}>
                <div className="match-bar-fill" style={{ width:`${m.score}%` }} />
              </div>
              <ScoreBadge score={m.score} />
            </div>
          )) : <div style={{ color:'var(--muted)',fontSize:'.8rem' }}>No matches found.</div>}
        </Card>
      ))}
    </>
  );
};
