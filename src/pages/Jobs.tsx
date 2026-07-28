import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { Card, CardTitle } from '../components/common/Card';
import { FormGroup } from '../components/common/FormGroup';
import { SkillChip, ScoreBadge, Tag } from '../components/common/Badge';
import { BriefcaseIcon, PlusIcon, TrashIcon, CheckIcon, XIcon, SearchIcon, UserIcon, UploadIcon } from '../components/common/Icons';
import { callClaudeJSON } from '../services/claudeApi';
import { randomEmoji } from '../utils/helpers';
import { Job, Candidate, Match } from '../types';
import { useNavigate } from 'react-router-dom';
import { useRef } from 'react';

interface ProfileResult { name:string;title:string;summary:string;skills:string[];experience_years:number;education:string;strengths:string[];rating:number;rating_reason:string; }
interface MatchResult { matches:{job_index:number;score:number;explanation:string;key_alignments:string[]}[]; }

const STATUS_COLORS: Record<string,string> = { active:'tag-green', paused:'tag-warn', closed:'tag-danger' };

// ── Per-job candidate upload ───────────────────────────────────────────────
const CandidatePanel = ({ job }: { job: Job }) => {
  const { state, addCandidate } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [done, setDone] = useState('');
  const [error, setError] = useState('');
  const [candName, setCandName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const linked = state.candidates.filter(c => c.matches?.some(m => m.job?.id === job.id));

  const analyze = async (resumeText: string) => {
    if (!resumeText.trim()) return;
    setLoading(true); setError(''); setDone('');
    const jobList = state.jobs.map((j,i) => `${i+1}. ${j.title} at ${j.company}: ${j.description}`).join('\n');
    const nameHint = candName.trim() ? `The candidate's name is: ${candName.trim()}. ` : '';
    setStatus('Analyzing resume…');
    const profile = await callClaudeJSON<ProfileResult>('Expert recruiter.',
      `${nameHint}Analyze this resume and return ONLY JSON:\n{"name":"name","title":"title","summary":"3-4 sentences","skills":["s1","s2","s3","s4","s5"],"experience_years":5,"education":"degree","strengths":["st1","st2","st3"],"rating":3.8,"rating_reason":"brief"}\nRESUME:\n${resumeText.slice(0,4000)}`);
    if (!profile) { setError('Analysis failed. Try again.'); setLoading(false); return; }
    const safe = { ...profile, rating:Math.min(5,Math.max(0,Number(profile.rating)||3)), experience_years:Number(profile.experience_years)||0, skills:Array.isArray(profile.skills)?profile.skills:[], strengths:Array.isArray(profile.strengths)?profile.strengths:[] };
    setStatus('Matching jobs…');
    const mr = await callClaudeJSON<MatchResult>('Recruitment matching AI.',
      `Match candidate to jobs. Return ONLY JSON:\n{"matches":[{"job_index":0,"score":82,"explanation":"2-3 sentences","key_alignments":["a1","a2"]}]}\nCANDIDATE: ${JSON.stringify(safe)}\nJOBS:\n${jobList}`);
    const matches:Match[] = (mr?.matches||[]).map(m=>({...m,job:state.jobs[m.job_index]})).filter(m=>m.job) as Match[];
    addCandidate({ ...safe, matches, id:Date.now(), type:'resume' } as Candidate);
    setLoading(false); setStatus(''); setText('');
    setCandName('');
    setDone(`✅ ${safe.name} added!`);
    setTimeout(()=>setDone(''), 4000);
  };

  const handleFile = (f:File) => { const r=new FileReader(); r.onload=e=>{const t=e.target?.result as string; setText(t); analyze(t);}; r.readAsText(f); };

  return (
    <div style={{marginTop:10}}>
      {linked.length > 0 && (
        <div style={{display:'flex',flexWrap:'wrap',gap:5,marginBottom:8}}>
          {linked.map(c=>(
            <div key={c.id} style={{display:'flex',alignItems:'center',gap:5,padding:'3px 9px',background:'rgba(124,58,237,0.1)',borderRadius:999,border:'1px solid rgba(168,85,247,0.2)',fontSize:'.7rem'}}>
              <span>👤</span><span style={{color:'var(--lavender)',fontWeight:600}}>{c.name}</span>
              {c.matches?.find(m=>m.job?.id===job.id) && <ScoreBadge score={c.matches.find(m=>m.job?.id===job.id)!.score}/>}
            </div>
          ))}
        </div>
      )}
      <Button variant="outline" size="sm" onClick={()=>setOpen(!open)}>
        <UserIcon/> {open?'Close':'Upload Candidate'}{linked.length>0?` (${linked.length})`:''}
      </Button>
      {open && (
        <div style={{marginTop:10,padding:14,background:'rgba(124,58,237,0.05)',borderRadius:10,border:'1px solid rgba(168,85,247,0.18)'}}>
          <div style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'.8rem',color:'var(--lavender)',marginBottom:9}}>
            For: <span style={{color:'#fff'}}>{job.title}</span>
          </div>
          <FormGroup label="Candidate Name (optional)">
            <input value={candName} onChange={e=>setCandName(e.target.value)} placeholder="e.g. Priya Sharma — leave blank to auto-detect" style={{marginBottom:0}}/>
          </FormGroup>
          <FormGroup label="Paste Resume Text">
            <textarea style={{minHeight:100}} value={text} onChange={e=>setText(e.target.value)} placeholder="Paste full resume here…"/>
          </FormGroup>
          {error && <div style={{color:'#fca5a5',fontSize:'.76rem',marginBottom:7,padding:'7px 10px',background:'rgba(239,68,68,0.08)',borderRadius:7}}>⚠️ {error}</div>}
          {done && <div style={{color:'#6ee7b7',fontSize:'.76rem',marginBottom:7,padding:'7px 10px',background:'rgba(16,185,129,0.08)',borderRadius:7}}>{done}</div>}
          <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
            <Button size="sm" onClick={()=>analyze(text)} disabled={loading||!text.trim()}>
              {loading?<><span className="spinner"/> {status}</>:<><SearchIcon/> Analyze & Match</>}
            </Button>
            <div>
              <input ref={fileRef} type="file" accept=".txt,.pdf,.doc,.docx" style={{display:'none'}} onChange={e=>{if(e.target.files?.[0])handleFile(e.target.files[0]);}}/>
              <Button variant="ghost" size="sm" onClick={()=>fileRef.current?.click()} disabled={loading}><UploadIcon/> Upload File</Button>
            </div>
            {linked.length>0&&<Button variant="ghost" size="sm" onClick={()=>navigate('/candidates')}>View All →</Button>}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main Jobs Page ─────────────────────────────────────────────────────────
export const Jobs = () => {
  const { state, addJob, updateJob, deleteJob } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editJob, setEditJob] = useState<Job | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [form, setForm] = useState({title:'',company:'',location:'',type:'Full-time',description:'',skills:'',status:'active'});

  const openAdd = () => { setEditJob(null); setForm({title:'',company:'',location:'',type:'Full-time',description:'',skills:'',status:'active'}); setShowForm(true); };
  const openEdit = (j:Job) => { setEditJob(j); setForm({title:j.title,company:j.company,location:j.location,type:j.type,description:j.description,skills:j.skills.join(', '),status:j.status||'active'}); setShowForm(true); };

  const handleSave = async () => {
    if (!form.title || !form.description) { alert('Title and description required.'); return; }
    setSaving(true);
    let skills = form.skills.split(',').map(s=>s.trim()).filter(Boolean);
    if (!skills.length) {
      const r = await callClaudeJSON<{skills:string[]}>('Extract top 5 skills from a job description.',
        `Job: ${form.title}\nDesc: ${form.description}\nReturn ONLY JSON: {"skills":["s1","s2","s3","s4","s5"]}`);
      skills = r?.skills || [];
    }
    if (editJob) {
      updateJob({...editJob,...form,skills});
    } else {
      addJob({id:Date.now(),...form,skills,emoji:randomEmoji()} as Job);
    }
    setShowForm(false); setSaving(false);
  };

  const filtered = state.jobs.filter(j => {
    const matchSearch = !search || j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()) || j.skills.some(s=>s.toLowerCase().includes(search.toLowerCase()));
    const matchType = filterType==='all' || j.type===filterType;
    return matchSearch && matchType;
  });

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left">
          <div className="ptitle">Job Postings</div>
          <div className="psub">{state.jobs.length} position{state.jobs.length!==1?'s':''} · {state.jobs.filter(j=>j.status==='active').length} active</div>
        </div>
        <Button onClick={openAdd}><PlusIcon/> Post Job</Button>
      </div>
      <div className="divider"/>

      {/* Search & Filter */}
      <div style={{display:'flex',gap:10,marginBottom:16,flexWrap:'wrap'}}>
        <div style={{flex:1,minWidth:200,position:'relative'}}>
          <span style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--muted)',display:'flex'}}><SearchIcon size={13}/></span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search jobs, companies, skills…" style={{paddingLeft:30}}/>
        </div>
        <select value={filterType} onChange={e=>setFilterType(e.target.value)} style={{width:140}}>
          <option value="all">All Types</option>
          {['Full-time','Part-time','Contract','Hybrid','Remote'].map(t=><option key={t}>{t}</option>)}
        </select>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card>
          <CardTitle style={{marginBottom:14}}><BriefcaseIcon/> {editJob?'Edit':'New'} Job Posting</CardTitle>
          <div className="form-row">
            <FormGroup label="Job Title *"><input value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="Senior React Developer"/></FormGroup>
            <FormGroup label="Company"><input value={form.company} onChange={e=>setForm(p=>({...p,company:e.target.value}))} placeholder="Company name"/></FormGroup>
          </div>
          <div className="form-row">
            <FormGroup label="Location"><input value={form.location} onChange={e=>setForm(p=>({...p,location:e.target.value}))} placeholder="Remote / City"/></FormGroup>
            <FormGroup label="Type">
              <select value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}>
                {['Full-time','Part-time','Contract','Hybrid','Remote'].map(t=><option key={t}>{t}</option>)}
              </select>
            </FormGroup>
          </div>
          <FormGroup label="Status">
            <select value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))}>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="closed">Closed</option>
            </select>
          </FormGroup>
          <FormGroup label="Job Description *">
            <textarea style={{minHeight:120}} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} placeholder="Paste full JD…"/>
          </FormGroup>
          <FormGroup label="Key Skills (comma-sep or auto-extract)">
            <input value={form.skills} onChange={e=>setForm(p=>({...p,skills:e.target.value}))} placeholder="React, TypeScript, Node.js…"/>
          </FormGroup>
          <div style={{display:'flex',gap:8}}>
            <Button onClick={handleSave} disabled={saving}>{saving?<><span className="spinner"/> Saving…</>:<><CheckIcon/> {editJob?'Update':'Save'} Job</>}</Button>
            <Button variant="ghost" onClick={()=>setShowForm(false)}><XIcon/> Cancel</Button>
          </div>
        </Card>
      )}

      {filtered.length===0 && (
        <div className="empty-state"><div className="ei">💼</div>
          <p>{search?`No jobs match "${search}"`:'No jobs yet. Click + Post Job to add one.'}</p>
        </div>
      )}

      {filtered.map(j=>(
        <div key={j.id} className="card" style={{marginBottom:12}}>
          <div style={{display:'flex',alignItems:'flex-start',gap:13}}>
            <div className="list-icon li-purple" style={{fontSize:'1rem',flexShrink:0}}>{j.emoji}</div>
            <div style={{flex:1}}>
              <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
                <div style={{fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:'.95rem',color:'#fff'}}>{j.title}</div>
                <Tag color={STATUS_COLORS[j.status||'active']||'tag-green'}>{(j.status||'active').charAt(0).toUpperCase()+(j.status||'active').slice(1)}</Tag>
              </div>
              <div style={{color:'var(--muted)',fontSize:'.76rem',marginTop:3,display:'flex',gap:12,flexWrap:'wrap'}}>
                <span>🏢 {j.company}</span><span>📍 {j.location}</span><span>⏱ {j.type}</span>
              </div>
              <div className="chips" style={{marginTop:6}}>{j.skills.map(s=><SkillChip key={s}>{s}</SkillChip>)}</div>
              <CandidatePanel job={j}/>
            </div>
            <div style={{display:'flex',gap:6,flexShrink:0}}>
              <Button variant="ghost" size="sm" onClick={()=>openEdit(j)}>✏️ Edit</Button>
              <Button variant="danger" size="sm" onClick={()=>deleteJob(j.id)}><TrashIcon/></Button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};
