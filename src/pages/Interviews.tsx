import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { StatusPill, TeamsBadge } from '../components/common/Badge';
import { TabBar } from '../components/common/TabBar';
import { InterviewModal } from '../components/modals/InterviewModal';
import { Toast } from '../components/common/Toast';
import { PlusIcon, CheckIcon, XIcon } from '../components/common/Icons';
import { fmtDateTime } from '../utils/helpers';

export const Interviews = () => {
  const { state, updateInterviewStatus } = useApp();
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const list = filter === 'all' ? state.interviews : state.interviews.filter(i => i.status === filter);
  const sorted = [...list].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left"><div className="ptitle">Interviews</div><div className="psub">Schedule & manage with Microsoft Teams</div></div>
        <Button onClick={() => setModalOpen(true)}><PlusIcon /> Schedule Interview</Button>
      </div>
      <div className="divider" />
      <Alert type="info">🟦 <strong>Microsoft Teams Integration</strong> — Generate meeting links and send calendar invites directly to candidates.</Alert>
      <TabBar tabs={[{label:'All',value:'all'},{label:'Scheduled',value:'scheduled'},{label:'Completed',value:'completed'},{label:'Cancelled',value:'cancelled'}]} active={filter} onChange={setFilter} />

      {sorted.length === 0 ? (
        <div className="empty-state"><div className="ei">📅</div><p>No {filter === 'all' ? '' : filter} interviews.<br/>Click <strong style={{ color:'var(--accent-bright)' }}>+ Schedule Interview</strong> to get started.</p></div>
      ) : sorted.map(iv => (
        <div key={iv.id} className={`iv-card ${iv.teamsLink ? 'has-teams' : ''}`}>
          <div style={{ display:'flex',alignItems:'flex-start',gap:12,justifyContent:'space-between' }}>
            <div style={{ display:'flex',alignItems:'flex-start',gap:12,flex:1 }}>
              <div className="list-icon li-teams" style={{ flexShrink:0,marginTop:2 }}>📅</div>
              <div style={{ flex:1 }}>
                <div style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'.92rem',color:'#fff' }}>{iv.candidate}</div>
                <div style={{ color:'var(--muted)',fontSize:'.74rem',marginTop:2 }}>{iv.job} · {iv.type}</div>
                <div style={{ display:'flex',gap:14,marginTop:7,flexWrap:'wrap' }}>
                  <span style={{ fontSize:'.74rem',color:'var(--text)' }}>📅 {fmtDateTime(iv.date,iv.time)}</span>
                  <span style={{ fontSize:'.74rem',color:'var(--muted)' }}>⏱ {iv.duration}</span>
                  {iv.interviewers && <span style={{ fontSize:'.74rem',color:'var(--muted)' }}>👤 {iv.interviewers}</span>}
                </div>
                {iv.teamsLink && (
                  <div style={{ marginTop:9 }}>
                    <a href={iv.teamsLink} target="_blank" rel="noreferrer" className="teams-join-btn">🟦 Join Teams Meeting</a>
                  </div>
                )}
                {iv.notes && <div style={{ marginTop:8,fontSize:'.76rem',color:'var(--muted)',padding:'8px 10px',background:'rgba(20,12,55,0.5)',borderRadius:7 }}>{iv.notes}</div>}
              </div>
            </div>
            <div style={{ display:'flex',flexDirection:'column',alignItems:'flex-end',gap:7,flexShrink:0 }}>
              <StatusPill status={iv.status} />
              <div style={{ display:'flex',gap:5 }}>
                {iv.status === 'scheduled' && <>
                  <Button variant="success" size="xs" onClick={() => updateInterviewStatus(iv.id,'completed')}><CheckIcon /> Done</Button>
                  <Button variant="danger" size="xs" onClick={() => updateInterviewStatus(iv.id,'cancelled')}><XIcon /></Button>
                </>}
              </div>
            </div>
          </div>
        </div>
      ))}

      <InterviewModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={setToast} />
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  );
};
