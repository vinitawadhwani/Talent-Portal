import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { StatusPill } from '../components/common/Badge';
import { TabBar } from '../components/common/TabBar';
import { OfferModal } from '../components/modals/OfferModal';
import { Toast } from '../components/common/Toast';
import { PlusIcon, SendIcon, CheckIcon, XIcon } from '../components/common/Icons';
import { fmtDate } from '../utils/helpers';

export const Offers = () => {
  const { state, updateOfferStatus } = useApp();
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const list = filter === 'all' ? state.offers : state.offers.filter(o => o.status === filter);

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left"><div className="ptitle">Offers</div><div className="psub">Create, send & track job offers</div></div>
        <Button onClick={() => setModalOpen(true)}><PlusIcon /> Create Offer</Button>
      </div>
      <div className="divider" />
      <TabBar tabs={[{label:'All',value:'all'},{label:'Drafts',value:'draft'},{label:'Sent',value:'sent'},{label:'Accepted',value:'accepted'},{label:'Declined',value:'declined'}]} active={filter} onChange={setFilter} />

      {list.length === 0 ? (
        <div className="empty-state"><div className="ei">📄</div><p>No {filter === 'all' ? '' : filter} offers.<br/>Click <strong style={{ color:'var(--accent-bright)' }}>+ Create Offer</strong>.</p></div>
      ) : [...list].reverse().map(o => (
        <div key={o.id} className="offer-card">
          <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:12 }}>
            <div>
              <div style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'.92rem',color:'#fff' }}>{o.candidate}</div>
              <div style={{ color:'var(--muted)',fontSize:'.74rem',marginTop:2 }}>{o.job}{o.dept ? ` · ${o.dept}` : ''}</div>
            </div>
            <StatusPill status={o.status} />
          </div>
          <div className="offer-meta-grid">
            <div className="offer-meta-item"><div className="oml">Salary</div><div className="omv" style={{ color:'var(--success)' }}>{o.salary} {o.currency}/yr</div></div>
            <div className="offer-meta-item"><div className="oml">Type</div><div className="omv">{o.empType}</div></div>
            <div className="offer-meta-item"><div className="oml">Start Date</div><div className="omv">{fmtDate(o.startDate)||'TBD'}</div></div>
            <div className="offer-meta-item"><div className="oml">Expires</div><div className="omv" style={{ color:'var(--warn)' }}>{fmtDate(o.expiry)||'—'}</div></div>
          </div>
          {o.benefits && <div style={{ marginTop:9,fontSize:'.74rem',color:'var(--muted)' }}>🎁 {o.benefits}</div>}
          <div style={{ display:'flex',gap:6,marginTop:12,flexWrap:'wrap' }}>
            {o.status === 'draft' && <Button variant="primary" size="sm" onClick={() => { updateOfferStatus(o.id,'sent'); setToast(`📧 Offer sent to ${o.email}!`); }}><SendIcon /> Send</Button>}
            {o.status === 'sent' && <>
              <Button variant="success" size="sm" onClick={() => { updateOfferStatus(o.id,'accepted'); setToast(`🎉 Offer accepted by ${o.candidate}!`); }}><CheckIcon /> Accepted</Button>
              <Button variant="danger" size="sm" onClick={() => { updateOfferStatus(o.id,'declined'); setToast(`❌ Offer declined.`); }}><XIcon /> Declined</Button>
            </>}
          </div>
        </div>
      ))}

      <OfferModal open={modalOpen} onClose={() => setModalOpen(false)} onSave={setToast} />
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </>
  );
};
