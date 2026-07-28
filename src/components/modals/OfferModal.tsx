import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { FormGroup } from '../common/FormGroup';
import { SendIcon, XIcon } from '../common/Icons';
import { useApp } from '../../context/AppContext';
import { Offer } from '../../types';

interface Props { open: boolean; onClose: () => void; onSave?: (msg: string) => void; }

export const OfferModal = ({ open, onClose, onSave }: Props) => {
  const { state, addOffer } = useApp();
  const [form, setForm] = useState({ candidate:'', email:'', jobId:'', dept:'', salary:'', currency:'USD', startDate:'', expiry:'', empType:'Full-time', benefits:'', notes:'', status:'draft' });
  const set = (k: string, v: string) => setForm(p => ({...p,[k]:v}));

  const handleSave = () => {
    if (!form.candidate || !form.email || !form.salary) { alert('Candidate, email and salary required.'); return; }
    const selJob = state.jobs.find(j => String(j.id) === form.jobId) || state.jobs[0];
    addOffer({ id: Date.now(), ...form, job: selJob ? `${selJob.title} @ ${selJob.company}` : '', createdAt: new Date().toISOString() } as Offer);
    onSave?.(form.status === 'sent' ? `📧 Offer sent to ${form.email}!` : `📄 Draft saved for ${form.candidate}`);
    setForm({ candidate:'', email:'', jobId:'', dept:'', salary:'', currency:'USD', startDate:'', expiry:'', empType:'Full-time', benefits:'', notes:'', status:'draft' });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose}
      title={<>📄 Create Job Offer</>}
      footer={<><Button onClick={handleSave}><SendIcon /> Create Offer</Button><Button variant="ghost" onClick={onClose}><XIcon /> Cancel</Button></>}
    >
      <div className="form-row">
        <FormGroup label="Candidate Name *"><input value={form.candidate} onChange={e=>set('candidate',e.target.value)} placeholder="Full name"/></FormGroup>
        <FormGroup label="Email *"><input type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="candidate@email.com"/></FormGroup>
      </div>
      <div className="form-row">
        <FormGroup label="Job Position *">
          <select value={form.jobId} onChange={e=>set('jobId',e.target.value)}>
            <option value="">Select job…</option>
            {state.jobs.map(j=><option key={j.id} value={String(j.id)}>{j.title} @ {j.company}</option>)}
          </select>
        </FormGroup>
        <FormGroup label="Department"><input value={form.dept} onChange={e=>set('dept',e.target.value)} placeholder="Engineering, Product…"/></FormGroup>
      </div>
      <div className="form-row">
        <FormGroup label="Base Salary *"><input value={form.salary} onChange={e=>set('salary',e.target.value)} placeholder="$120,000"/></FormGroup>
        <FormGroup label="Currency">
          <select value={form.currency} onChange={e=>set('currency',e.target.value)}>
            {['USD','GBP','EUR','INR','AED','SGD'].map(c=><option key={c}>{c}</option>)}
          </select>
        </FormGroup>
      </div>
      <div className="form-row">
        <FormGroup label="Start Date"><input type="date" value={form.startDate} onChange={e=>set('startDate',e.target.value)}/></FormGroup>
        <FormGroup label="Offer Expiry"><input type="date" value={form.expiry} onChange={e=>set('expiry',e.target.value)}/></FormGroup>
      </div>
      <div className="form-row">
        <FormGroup label="Employment Type">
          <select value={form.empType} onChange={e=>set('empType',e.target.value)}>
            {['Full-time','Part-time','Contract','Remote'].map(t=><option key={t}>{t}</option>)}
          </select>
        </FormGroup>
        <FormGroup label="Benefits"><input value={form.benefits} onChange={e=>set('benefits',e.target.value)} placeholder="Health, Stock, WFH…"/></FormGroup>
      </div>
      <FormGroup label="Offer Message"><textarea style={{ minHeight:70 }} value={form.notes} onChange={e=>set('notes',e.target.value)} placeholder="Dear [Candidate], we are pleased to offer…"/></FormGroup>
      <FormGroup label="Status">
        <select value={form.status} onChange={e=>set('status',e.target.value)}>
          <option value="draft">Save as Draft</option>
          <option value="sent">Send Now</option>
        </select>
      </FormGroup>
    </Modal>
  );
};
