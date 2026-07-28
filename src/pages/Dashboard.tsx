import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { Card, CardHeader, CardTitle } from '../components/common/Card';
import { ScoreBadge, Stars, StatusPill, TeamsBadge } from '../components/common/Badge';
import { BriefcaseIcon, CalendarIcon, FileTextIcon, StarIcon, PlusIcon, ArrowRightIcon } from '../components/common/Icons';
import { fmtDate, fmtDateTime } from '../utils/helpers';

const ACTIVITY_ICONS: Record<string,string> = {
  job_added:'💼', candidate_added:'👤', interview_scheduled:'📅',
  offer_sent:'📤', offer_accepted:'🎉', linkedin_added:'🔗'
};

export const Dashboard = () => {
  const { state } = useApp();
  const navigate = useNavigate();
  const mc = state.candidates.filter(c=>c.matches?.length).length + state.linkedIn.filter(l=>l.matches?.length).length;
  const upcoming = state.interviews.filter(i=>i.status==='scheduled').sort((a,b)=>new Date(a.date).getTime()-new Date(b.date).getTime()).slice(0,4);
  const accepted = state.offers.filter(o=>o.status==='accepted').length;
  const all = [...state.candidates,...state.linkedIn];
  const avgScore = all.length ? Math.round(all.reduce((s,p)=>s+(p.rating||0),0)/all.length/5*100) : 0;

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left">
          <div className="ptitle">Good day, Recruiter 👋</div>
          <div className="psub">Your hiring pipeline at a glance</div>
        </div>
        <div style={{display:'flex',gap:8}}>
          <Button variant="outline" size="sm" onClick={()=>navigate('/interviews')}><CalendarIcon/> Schedule</Button>
          <Button variant="primary" size="sm" onClick={()=>navigate('/candidates')}><PlusIcon/> Add Candidate</Button>
        </div>
      </div>

      {/* Pipeline */}
      <div className="pipeline-row">
        {[
          {label:'Open Jobs',val:state.jobs.filter(j=>j.status==='active').length,color:'var(--accent-light)',to:'/jobs'},
          {label:'Candidates',val:state.candidates.length,color:'var(--lavender)',to:'/candidates'},
          {label:'Matched',val:mc,color:'var(--cyan)',to:'/matches'},
          {label:'Interviews',val:state.interviews.length,color:'#818cf8',to:'/interviews'},
          {label:'Offers Sent',val:state.offers.filter(o=>o.status==='sent'||o.status==='accepted').length,color:'#6ee7b7',to:'/offers'},
        ].map(s=>(
          <div key={s.label} className="pipeline-stage" onClick={()=>navigate(s.to)}>
            <div className="pipeline-num" style={{color:s.color}}>{s.val}</div>
            <div className="pipeline-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      {/* KPI row */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:16}}>
        {[
          {label:'Avg Candidate Score',val:avgScore?`${avgScore}%`:'—',color:'var(--lavender)'},
          {label:'Offers Accepted',val:accepted,color:'#6ee7b7'},
          {label:'Interviews Scheduled',val:state.interviews.filter(i=>i.status==='scheduled').length,color:'#818cf8'},
          {label:'Active Jobs',val:state.jobs.filter(j=>j.status==='active').length,color:'var(--accent-light)'},
        ].map(k=>(
          <div key={k.label} style={{background:'rgba(12,8,35,0.65)',backdropFilter:'blur(14px)',border:'1px solid rgba(168,85,247,0.25)',borderRadius:10,padding:'13px 16px',textAlign:'center'}}>
            <div style={{fontFamily:'Syne,sans-serif',fontSize:'1.5rem',fontWeight:800,color:k.color,textShadow:`0 0 16px ${k.color}`}}>{k.val}</div>
            <div style={{fontSize:'.66rem',color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.08em',marginTop:3}}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="quick-grid">
        {[
          {label:'Post a Job',icon:<BriefcaseIcon size={22}/>,to:'/jobs'},
          {label:'Add Candidate',icon:<PlusIcon size={22}/>,to:'/candidates'},
          {label:'Schedule Interview',icon:<CalendarIcon size={22}/>,to:'/interviews'},
          {label:'Send Offer',icon:<FileTextIcon size={22}/>,to:'/offers'},
        ].map(q=>(
          <button key={q.label} className="quick-btn" onClick={()=>navigate(q.to)}>
            <span className="qb-icon">{q.icon}</span>{q.label}
          </button>
        ))}
      </div>

      <div className="two-col">
        <Card>
          <CardHeader><CardTitle><BriefcaseIcon/> Active Jobs</CardTitle><Button variant="ghost" size="xs" onClick={()=>navigate('/jobs')}><ArrowRightIcon/> View all</Button></CardHeader>
          {state.jobs.filter(j=>j.status==='active').length===0
            ?<div className="empty-state" style={{padding:12}}><p>No active jobs.</p></div>
            :state.jobs.filter(j=>j.status==='active').slice(0,4).map(j=>(
              <div key={j.id} className="list-row">
                <div className="list-icon li-purple" style={{fontSize:'1rem'}}>{j.emoji}</div>
                <div className="list-body"><div className="list-title">{j.title}</div><div className="list-meta"><span>{j.company}</span><span>{j.type}</span></div></div>
                <span className="tag tag-blue">{j.location}</span>
              </div>
            ))}
        </Card>
        <Card>
          <CardHeader><CardTitle><CalendarIcon/> Upcoming Interviews</CardTitle><Button variant="ghost" size="xs" onClick={()=>navigate('/interviews')}><ArrowRightIcon/> View all</Button></CardHeader>
          {upcoming.length===0
            ?<div className="empty-state" style={{padding:12}}><p>None scheduled.</p></div>
            :upcoming.map(i=>(
              <div key={i.id} className="list-row">
                <div className="list-icon li-teams">📅</div>
                <div className="list-body"><div className="list-title">{i.candidate}</div><div className="list-meta"><span>{i.job}</span><span>{fmtDate(i.date)}</span></div></div>
                {i.teamsLink&&<TeamsBadge/>}
              </div>
            ))}
        </Card>
      </div>

      <div className="two-col">
        <Card>
          <CardHeader><CardTitle><FileTextIcon/> Recent Offers</CardTitle><Button variant="ghost" size="xs" onClick={()=>navigate('/offers')}><ArrowRightIcon/> View all</Button></CardHeader>
          {state.offers.length===0
            ?<div className="empty-state" style={{padding:12}}><p>No offers yet.</p></div>
            :state.offers.slice(-4).reverse().map(o=>(
              <div key={o.id} className="list-row">
                <div className="list-icon li-green">📄</div>
                <div className="list-body"><div className="list-title">{o.candidate}</div><div className="list-meta"><span>{o.job}</span><span>{o.salary} {o.currency}</span></div></div>
                <StatusPill status={o.status}/>
              </div>
            ))}
        </Card>
        <Card>
          <CardHeader><CardTitle>⚡ Recent Activity</CardTitle></CardHeader>
          {state.activities.length===0
            ?<div className="empty-state" style={{padding:12}}><p>No activity yet.</p></div>
            :state.activities.slice(0,6).map(a=>(
              <div key={a.id} style={{display:'flex',alignItems:'flex-start',gap:9,padding:'7px 0',borderBottom:'1px solid rgba(120,60,255,0.08)'}}>
                <span style={{fontSize:'1rem',flexShrink:0}}>{ACTIVITY_ICONS[a.type]||'•'}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:'.78rem',color:'var(--text)'}}>{a.message}</div>
                  <div style={{fontSize:'.68rem',color:'var(--muted)',marginTop:2}}>{fmtDateTime(a.timestamp.split('T')[0],a.timestamp.split('T')[1]?.slice(0,5))}</div>
                </div>
              </div>
            ))}
        </Card>
      </div>
    </>
  );
};
