import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { FormGroup } from '../common/FormGroup';
import { Alert } from '../common/Alert';
import { CheckIcon, XIcon, ZapIcon } from '../common/Icons';
import { useApp } from '../../context/AppContext';
import { Interview } from '../../types';
import { generateTeamsLink as genLink } from '../../utils/helpers';

interface Props { open: boolean; onClose: () => void; onSave?: (msg: string) => void; }

export const InterviewModal = ({ open, onClose, onSave }: Props) => {
  const { state, addInterview } = useApp();
  const [form, setForm] = useState({ candidate:'', email:'', jobId:'', type:'Technical Screen', date:'', time:'', duration:'60 mins', interviewers:'', notes:'', teamsLink:'' });
  const [teamsPreview, setTeamsPreview] = useState('');
  const set = (k: string, v: string) => setForm(p => ({...p,[k]:v}));

  const handleGenTeams = () => { const l = genLink(); set('teamsLink',l); setTeamsPreview(l); };

  const handleSave = () => {
    if (!form.candidate || !form.email || !form.date) { alert('Candidate, email and date required.'); return; }
    const selJob = state.jobs.find(j => String(j.id) === form.jobId) || state.jobs[0];
    addInterview({
      id: Date.now(), ...form,
      job: selJob ? `${selJob.title} @ ${selJob.company}` : '',
      jobId: selJob ? String(selJob.id) : '',
      status: 'scheduled', inviteSent: !!form.teamsLink,
    } as Interview);
    onSave?.(form.teamsLink ? `📧 Teams invite sent to ${form.email}!` : `📅 Interview scheduled for ${form.candidate}`);
    setForm({ candidate:'', email:'', jobId:'', type:'Technical Screen', date:'', time:'', duration:'60 mins', interviewers:'', notes:'', teamsLink:'' });
    setTeamsPreview('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}
      title={<>📅 Schedule Interview</>}
      footer={<><Button onClick={handleSave}><CheckIcon /> Schedule</Button><Button variant="ghost" onClick={onClose}><XIcon /> Cancel</Button></>}
    >
      <div className="form-row">
        <FormGroup label="Candidate Name *"><input value={form.candidate} onChange={e=>set('candidate',e.target.value)} placeholder="Full name"/></FormGroup>
        <FormGroup label="Email *"><input type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="candidate@email.com"/></FormGroup>
      </div>
      <div className="form-row">
        <FormGroup label="Job Position *">
          <select value={form.jobId} onChange={e=>set('jobId',e.target.value)}>
            <option value="">Select job…</option>
            {state.jobs.map(j => <option key={j.id} value={String(j.id)}>{j.title} @ {j.company}</option>)}
          </select>
        </FormGroup>
        <FormGroup label="Interview Type">
          <select value={form.type} onChange={e=>set('type',e.target.value)}>
            {['Technical Screen','HR Round','Hiring Manager','Panel Interview','Final Round','Culture Fit'].map(t=><option key={t}>{t}</option>)}
          </select>
        </FormGroup>
      </div>
      <div className="form-row">
        <FormGroup label="Date *"><input type="date" value={form.date} onChange={e=>set('date',e.target.value)}/></FormGroup>
        <FormGroup label="Time *"><input type="time" value={form.time} onChange={e=>set('time',e.target.value)}/></FormGroup>
      </div>
      <div className="form-row">
        <FormGroup label="Duration">
          <select value={form.duration} onChange={e=>set('duration',e.target.value)}>
            {['30 mins','45 mins','60 mins','90 mins'].map(d=><option key={d}>{d}</option>)}
          </select>
        </FormGroup>
        <FormGroup label="Interviewers"><input value={form.interviewers} onChange={e=>set('interviewers',e.target.value)} placeholder="John, Jane"/></FormGroup>
      </div>
      <FormGroup label="Notes"><textarea style={{ minHeight:65 }} value={form.notes} onChange={e=>set('notes',e.target.value)} placeholder="Topics, prep notes…"/></FormGroup>
      <div className="teams-block">
        <div className="teams-block-title">🟦 Microsoft Teams Meeting</div>
        <FormGroup label="Meeting Link" style={{ marginBottom:9 }}><input value={form.teamsLink} onChange={e=>set('teamsLink',e.target.value)} placeholder="https://teams.microsoft.com/l/meetup-join/…"/></FormGroup>
        <div style={{ display:'flex',alignItems:'center',gap:9 }}>
          <Button variant="teams" size="sm" onClick={handleGenTeams}><ZapIcon /> Auto-Generate</Button>
          <span style={{ fontSize:'.7rem',color:'var(--muted)' }}>Invite emailed to candidate</span>
        </div>
        {teamsPreview && <div style={{ marginTop:9,padding:'8px 11px',background:'rgba(88,101,242,0.1)',borderRadius:7,fontSize:'.72rem',color:'#818cf8',wordBreak:'break-all' }}>🟦 <strong>Link generated!</strong><br/>{teamsPreview}</div>}
      </div>
    </Modal>
  );
};
