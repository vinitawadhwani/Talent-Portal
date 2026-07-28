import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { Tag, StatusPill, TeamsBadge } from '../components/common/Badge';
import { TabBar } from '../components/common/TabBar';
import { PrinterIcon, DownloadIcon, SparklesIcon } from '../components/common/Icons';
import { generateReportNarrative } from '../services/reportGenerator';
import { fmtDate, fmtDateTime } from '../utils/helpers';

const SkillBar = ({ skills }: { skills: string[] }) => {
  const freq: Record<string,number> = {};
  skills.forEach(s => { if (s) freq[s] = (freq[s]||0)+1; });
  const sorted = Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const max = sorted[0]?.[1] || 1;
  if (!sorted.length) return <div className="empty-state" style={{ padding:12 }}><p>No skills data.</p></div>;
  return (
    <div style={{ display:'flex',flexDirection:'column',gap:7 }}>
      {sorted.map(([sk,cnt]) => (
        <div key={sk} style={{ display:'flex',alignItems:'center',gap:10 }}>
          <div style={{ width:120,fontSize:'.78rem',color:'var(--text)',fontWeight:500,flexShrink:0 }}>{sk}</div>
          <div className="rbar" style={{ flex:1,height:7 }}><div className="rbar-fill" style={{ width:`${Math.round(cnt/max*100)}%` }}/></div>
          <div style={{ width:20,textAlign:'right',fontSize:'.74rem',color:'var(--lavender)',fontWeight:700 }}>{cnt}</div>
        </div>
      ))}
    </div>
  );
};

const AIBox = ({ id, children }: { id: string; children?: React.ReactNode }) => (
  <div className="ai-insight-box" id={id}>
    {children || <div style={{ color:'var(--muted)',fontSize:'.79rem' }}>Click <strong style={{ color:'var(--lavender)' }}>✦ AI Insights</strong> to generate narrative analysis.</div>}
  </div>
);

export const Reports = () => {
  const { state } = useApp();
  const [reportType, setReportType] = useState('overview');
  const [aiContent, setAiContent] = useState<Record<string,string>>({});
  const [generating, setGenerating] = useState(false);

  const all = [...state.candidates, ...state.linkedIn];
  const allMatches = all.flatMap(p => (p.matches||[]).map(m => ({ ...m, candidate: p.name, ptype: (p as any).type })));

  const generate = async () => {
    setGenerating(true);
    await new Promise(r => setTimeout(r, 900 + Math.random() * 400));
    const text = generateReportNarrative(reportType, state);
    setAiContent(prev => ({ ...prev, [reportType]: text }));
    setGenerating(false);
  };

  const exportCSV = () => {
    let rows: string[][] = [];
    if (reportType === 'jobs' || reportType === 'overview') {
      rows.push(['Title','Company','Location','Type','Skills']);
      state.jobs.forEach(j => rows.push([j.title, j.company, j.location, j.type, j.skills.join('; ')]));
    }
    if (reportType === 'interviews') {
      rows.push(['Candidate','Email','Job','Type','Date','Status','Teams']);
      state.interviews.forEach(i => rows.push([i.candidate, i.email, i.job, i.type, i.date, i.status, i.teamsLink ? 'Yes' : 'No']));
    }
    if (reportType === 'offers') {
      rows.push(['Candidate','Email','Job','Salary','Currency','Status']);
      state.offers.forEach(o => rows.push([o.candidate, o.email, o.job, o.salary, o.currency, o.status]));
    }
    if (!rows.length) { alert('No data to export.'); return; }
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv); a.download = `talent-portal-${reportType}.csv`; a.click();
  };

  const aiBox = (key: string) => <AIBox id={`ai-${key}`}>{aiContent[key] ? <><div className="ai-insight-label">✦ AI Analysis</div><div style={{ fontSize:'.82rem',lineHeight:1.72,color:'var(--text)' }} dangerouslySetInnerHTML={{ __html: aiContent[key].replace(/\n\n/g,'</p><p style="margin-top:9px">') }}/></> : undefined}</AIBox>;

  const renderReport = () => {
    const accepted = state.offers.filter(o => o.status === 'accepted').length;
    if (reportType === 'overview') return (
      <>
        <div className="report-section">
          <div className="report-section-title">📊 Executive Overview</div>
          <div className="report-metric-grid report-metric-grid-6">
            {[{v:state.jobs.length,l:'Jobs',c:'var(--accent-light)'},{v:state.candidates.length,l:'Candidates',c:'var(--lavender)'},{v:state.linkedIn.length,l:'LinkedIn',c:'#a78bfa'},{v:state.interviews.length,l:'Interviews',c:'#818cf8'},{v:state.offers.length,l:'Offers',c:'var(--success)'},{v:accepted,l:'Accepted',c:'#6ee7b7'}].map(m => (
              <div key={m.l} className="rmetric"><div className="rmetric-val" style={{ color:m.c }}>{m.v}</div><div className="rmetric-label">{m.l}</div></div>
            ))}
          </div>
          {aiBox('overview')}
        </div>
        <div className="report-section">
          <div className="report-section-title">📅 Interviews</div>
          {state.interviews.length === 0 ? <div className="empty-state" style={{ padding:12 }}><p>No interviews.</p></div> : (
            <table className="report-table"><thead><tr><th>Candidate</th><th>Job</th><th>Type</th><th>Date</th><th>Status</th><th>Teams</th></tr></thead>
              <tbody>{state.interviews.map(i => (<tr key={i.id}><td style={{ fontWeight:600,color:'#fff' }}>{i.candidate}</td><td style={{ color:'var(--lavender)' }}>{i.job}</td><td>{i.type}</td><td>{fmtDateTime(i.date,i.time)}</td><td><StatusPill status={i.status}/></td><td>{i.teamsLink ? <TeamsBadge/> : '—'}</td></tr>))}</tbody>
            </table>
          )}
        </div>
        <div className="report-section">
          <div className="report-section-title">📄 Offers</div>
          {state.offers.length === 0 ? <div className="empty-state" style={{ padding:12 }}><p>No offers.</p></div> : (
            <table className="report-table"><thead><tr><th>Candidate</th><th>Job</th><th>Salary</th><th>Status</th><th>Expiry</th></tr></thead>
              <tbody>{state.offers.map(o => (<tr key={o.id}><td style={{ fontWeight:600,color:'#fff' }}>{o.candidate}</td><td style={{ color:'var(--lavender)' }}>{o.job}</td><td style={{ color:'var(--success)' }}>{o.salary} {o.currency}</td><td><StatusPill status={o.status}/></td><td>{fmtDate(o.expiry)||'—'}</td></tr>))}</tbody>
            </table>
          )}
        </div>
      </>
    );
    if (reportType === 'jobs') return (
      <div className="report-section">
        <div className="report-section-title">💼 Jobs Report</div>
        <div className="report-metric-grid report-metric-grid-3">
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--accent-light)' }}>{state.jobs.length}</div><div className="rmetric-label">Total</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--lavender)' }}>{state.jobs.filter(j=>j.type==='Full-time').length}</div><div className="rmetric-label">Full-time</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'#6ee7b7' }}>{state.jobs.map(j=>j.company).filter((v,i,a)=>a.indexOf(v)===i).length}</div><div className="rmetric-label">Companies</div></div>
        </div>
        {aiBox('jobs')}
        <div className="report-section-title" style={{ marginTop:16 }}>In-Demand Skills</div>
        <SkillBar skills={state.jobs.flatMap(j=>j.skills||[])} />
      </div>
    );
    if (reportType === 'candidates') return (
      <div className="report-section">
        <div className="report-section-title">👤 Candidates Report</div>
        <div className="report-metric-grid report-metric-grid-3">
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--lavender)' }}>{state.candidates.length}</div><div className="rmetric-label">Total</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'#6ee7b7' }}>{state.candidates.length ? ((state.candidates.reduce((s,c)=>s+(c.rating||0),0)/state.candidates.length)*20).toFixed(0)+'%' : '—'}</div><div className="rmetric-label">Avg Score</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--warn)' }}>{state.candidates.filter(c=>c.matches?.length).length}</div><div className="rmetric-label">With Matches</div></div>
        </div>
        {aiBox('candidates')}
        <div className="report-section-title" style={{ marginTop:16 }}>Candidate Skills</div>
        <SkillBar skills={state.candidates.flatMap(c=>c.skills||[])} />
      </div>
    );
    if (reportType === 'interviews') return (
      <div className="report-section">
        <div className="report-section-title">📅 Interviews Report</div>
        <div className="report-metric-grid report-metric-grid-4">
          {[{v:state.interviews.length,l:'Total',c:'#818cf8'},{v:state.interviews.filter(i=>i.status==='scheduled').length,l:'Scheduled',c:'var(--lavender)'},{v:state.interviews.filter(i=>i.status==='completed').length,l:'Completed',c:'var(--success)'},{v:state.interviews.filter(i=>i.status==='cancelled').length,l:'Cancelled',c:'var(--danger)'}].map(m=>(<div key={m.l} className="rmetric"><div className="rmetric-val" style={{ color:m.c }}>{m.v}</div><div className="rmetric-label">{m.l}</div></div>))}
        </div>
        {aiBox('interviews')}
        {state.interviews.length === 0 ? <div className="empty-state" style={{ padding:12 }}><p>No interviews yet.</p></div> : (
          <table className="report-table"><thead><tr><th>Candidate</th><th>Job</th><th>Type</th><th>Date</th><th>Status</th><th>Teams</th></tr></thead>
            <tbody>{state.interviews.map(i=>(<tr key={i.id}><td style={{ fontWeight:600,color:'#fff' }}>{i.candidate}</td><td style={{ color:'var(--lavender)' }}>{i.job}</td><td>{i.type}</td><td>{fmtDateTime(i.date,i.time)}</td><td><StatusPill status={i.status}/></td><td>{i.teamsLink?<TeamsBadge/>:'—'}</td></tr>))}</tbody>
          </table>
        )}
      </div>
    );
    if (reportType === 'offers') {
      const sent=state.offers.filter(o=>o.status==='sent').length, acc=state.offers.filter(o=>o.status==='accepted').length, dec=state.offers.filter(o=>o.status==='declined').length, draft=state.offers.filter(o=>o.status==='draft').length;
      const ar = sent+acc+dec > 0 ? Math.round(acc/(sent+acc+dec)*100) : 0;
      return (
        <div className="report-section">
          <div className="report-section-title">📄 Offers Report</div>
          <div className="report-metric-grid report-metric-grid-5">
            {[{v:state.offers.length,l:'Total',c:'#6ee7b7'},{v:draft,l:'Drafts',c:'var(--muted)'},{v:sent,l:'Sent',c:'var(--lavender)'},{v:acc,l:'Accepted',c:'var(--success)'},{v:dec,l:'Declined',c:'var(--danger)'}].map(m=>(<div key={m.l} className="rmetric"><div className="rmetric-val" style={{ color:m.c }}>{m.v}</div><div className="rmetric-label">{m.l}</div></div>))}
          </div>
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:'.74rem',color:'var(--muted)',marginBottom:5 }}>Acceptance Rate</div>
            <div style={{ display:'flex',alignItems:'center',gap:12 }}>
              <div style={{ height:8,borderRadius:4,background:'var(--border)',flex:1,overflow:'hidden' }}><div style={{ height:'100%',background:'linear-gradient(90deg,var(--accent),var(--success))',width:`${ar}%`,transition:'width 1s' }}/></div>
              <span style={{ fontFamily:'Syne,sans-serif',fontWeight:800,color:'var(--success)',fontSize:'1rem' }}>{ar}%</span>
            </div>
          </div>
          {aiBox('offers')}
        </div>
      );
    }
    if (reportType === 'matches') return (
      <div className="report-section">
        <div className="report-section-title">✨ Match Analysis</div>
        <div className="report-metric-grid report-metric-grid-3">
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--accent-light)' }}>{allMatches.length}</div><div className="rmetric-label">Total</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'#6ee7b7' }}>{allMatches.filter(m=>m.score>=75).length}</div><div className="rmetric-label">High Quality</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--lavender)' }}>{allMatches.length ? Math.round(allMatches.reduce((s,m)=>s+m.score,0)/allMatches.length) : 0}%</div><div className="rmetric-label">Avg Score</div></div>
        </div>
        {aiBox('matches')}
        {allMatches.length > 0 && (
          <table className="report-table"><thead><tr><th>Candidate</th><th>Source</th><th>Job</th><th>Score</th><th>Bar</th></tr></thead>
            <tbody>{[...allMatches].sort((a,b)=>b.score-a.score).map((m,i)=>(<tr key={i}><td style={{ fontWeight:600,color:'#fff' }}>{m.candidate}</td><td><Tag color={m.ptype==='linkedin'?'blue':'purple'}>{m.ptype==='linkedin'?'LinkedIn':'Resume'}</Tag></td><td style={{ color:'var(--lavender)' }}>{m.job?.title}</td><td>{m.score >= 75 ? <span className="rb-high">{m.score}%</span> : m.score >= 50 ? <span className="rb-med">{m.score}%</span> : <span className="rb-low">{m.score}%</span>}</td><td><div className="rbar"><div className="rbar-fill" style={{ width:`${m.score}%` }}/></div></td></tr>))}</tbody>
          </table>
        )}
      </div>
    );
    if (reportType === 'linkedin') return (
      <div className="report-section">
        <div className="report-section-title">🔗 LinkedIn Report</div>
        <div className="report-metric-grid report-metric-grid-3">
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--accent-light)' }}>{state.linkedIn.length}</div><div className="rmetric-label">Profiles</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'var(--lavender)' }}>{state.linkedIn.length ? ((state.linkedIn.reduce((s,r)=>s+(r.rating||0),0)/state.linkedIn.length)*20).toFixed(0)+'%' : '—'}</div><div className="rmetric-label">Avg Score</div></div>
          <div className="rmetric"><div className="rmetric-val" style={{ color:'#6ee7b7' }}>{state.linkedIn.length ? (state.linkedIn.reduce((s,r)=>s+(r.profile_completeness||70),0)/state.linkedIn.length).toFixed(0)+'%' : '—'}</div><div className="rmetric-label">Avg Completeness</div></div>
        </div>
        {aiBox('linkedin')}
        <SkillBar skills={state.linkedIn.flatMap(r=>r.skills||[])} />
      </div>
    );
    return null;
  };

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left"><div className="ptitle">Reports</div><div className="psub">AI analytics across your entire pipeline</div></div>
        <div style={{ display:'flex',gap:7 }} className="print-hide">
          <Button variant="ghost" size="sm" onClick={() => window.print()}><PrinterIcon /> Print</Button>
          <Button variant="outline" size="sm" onClick={exportCSV}><DownloadIcon /> Export CSV</Button>
          <Button variant="primary" size="sm" onClick={generate} disabled={generating}>{generating ? <><span className="spinner"/> Generating…</> : <><SparklesIcon /> AI Insights</>}</Button>
        </div>
      </div>
      <div className="divider" />
      <div style={{ display:'flex',alignItems:'center',gap:10,marginBottom:16,flexWrap:'wrap' }}>
        <span style={{ fontSize:'.76rem',color:'var(--muted)' }}>View:</span>
        <TabBar style={{ marginBottom:0 }} tabs={[{label:'Overview',value:'overview'},{label:'Jobs',value:'jobs'},{label:'Candidates',value:'candidates'},{label:'LinkedIn',value:'linkedin'},{label:'Matches',value:'matches'},{label:'Interviews',value:'interviews'},{label:'Offers',value:'offers'}]} active={reportType} onChange={setReportType} />
      </div>
      {renderReport()}
    </>
  );
};
