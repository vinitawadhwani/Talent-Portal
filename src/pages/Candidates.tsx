import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { Card, CardTitle } from '../components/common/Card';
import { Alert } from '../components/common/Alert';
import { FormGroup } from '../components/common/FormGroup';
import { ScoreBadge, Stars, SkillChip, Tag } from '../components/common/Badge';
import { TabBar } from '../components/common/TabBar';
import { SearchIcon, CalendarIcon, FileTextIcon, TrashIcon } from '../components/common/Icons';
import { callClaudeJSON } from '../services/claudeApi';
import { Candidate, Match, CandidateStatus } from '../types';
import { useNavigate } from 'react-router-dom';

interface ProfileResult { name:string;title:string;summary:string;skills:string[];experience_years:number;education:string;strengths:string[];rating:number;rating_reason:string; }
interface MatchResult { matches:{job_index:number;score:number;explanation:string;key_alignments:string[]}[]; }

const STATUS_OPTIONS: {value:CandidateStatus;label:string;color:string}[] = [
  {value:'new',label:'New',color:'tag-blue'},
  {value:'reviewing',label:'Reviewing',color:'tag-purple'},
  {value:'shortlisted',label:'Shortlisted',color:'tag-cyan'},
  {value:'interviewing',label:'Interviewing',color:'tag-warn'},
  {value:'offered',label:'Offered',color:'tag-green'},
  {value:'rejected',label:'Rejected',color:'tag-danger'},
];

export const Candidates = () => {
  const { state, addCandidate, updateCandidateStatus, updateCandidateNotes, deleteCandidate } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('paste');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingNote, setEditingNote] = useState<number|null>(null);
  const [noteText, setNoteText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const analyze = async (resumeText:string) => {
    if (!resumeText.trim()) return;
    setLoading(true); setError('');
    const jobList = state.jobs.map((j,i)=>`${i+1}. ${j.title} at ${j.company}: ${j.description}`).join('\n');
    setStatus('Extracting profile…');
    // Include name hint so mock AI and real AI both know the name
    const nameHint = candidateName.trim() ? `The candidate's name is: ${candidateName.trim()}. ` : '';
    const profile = await callClaudeJSON<ProfileResult>('Expert recruiter.',
      `${nameHint}Analyze this resume and return ONLY JSON:\n{"name":"full name","title":"job title","summary":"3-4 sentences","skills":["s1","s2","s3","s4","s5"],"experience_years":5,"education":"degree","strengths":["st1","st2","st3"],"rating":3.8,"rating_reason":"one sentence"}\nRESUME:\n${resumeText.slice(0,4000)}`);
    if (!profile) { setError('Could not analyze. Check the text and try again.'); setLoading(false); return; }
    const safe = {...profile, rating:Math.min(5,Math.max(0,Number(profile.rating)||3)), experience_years:Number(profile.experience_years)||0, skills:Array.isArray(profile.skills)?profile.skills:[], strengths:Array.isArray(profile.strengths)?profile.strengths:[], name:profile.name||'Unknown', title:profile.title||'', summary:profile.summary||'', education:profile.education||'—', rating_reason:profile.rating_reason||'' };
    let matches:Match[] = [];
    if (state.jobs.length>0) {
      setStatus('Matching to jobs…');
      const mr = await callClaudeJSON<MatchResult>('Recruitment matching AI.',
        `Match candidate to jobs. Return ONLY JSON:\n{"matches":[{"job_index":0,"score":82,"explanation":"2-3 sentences","key_alignments":["a1","a2"]}]}\nCANDIDATE:\nName: ${safe.name}\nTitle: ${safe.title}\nSkills: ${safe.skills.join(', ')}\nExperience: ${safe.experience_years} years\nJOBS:\n${jobList}`);
      matches = (mr?.matches||[]).map(m=>({...m,job:state.jobs[m.job_index]})).filter(m=>m.job) as Match[];
    }
    addCandidate({...safe,matches,id:Date.now(),type:'resume'} as Candidate);
    setLoading(false); setStatus(''); setText(''); setCandidateName('');
  };

  const handleFile = (f:File) => { const r=new FileReader(); r.onload=e=>{setText(e.target?.result as string); setTab('paste');}; r.readAsText(f); };

  const filtered = state.candidates.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.title.toLowerCase().includes(search.toLowerCase()) || (c.skills||[]).some(s=>s.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = filterStatus==='all' || c.status===filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left"><div className="ptitle">Candidates</div><div className="psub">{state.candidates.length} total · {state.candidates.filter(c=>c.status==='shortlisted').length} shortlisted</div></div>
      </div>
      <div className="divider"/>

      {state.jobs.length===0&&<Alert type="warn">⚠️ Add job postings first for accurate AI matching.</Alert>}

      <Card>
        <CardTitle style={{marginBottom:13}}><SearchIcon/> Analyze Resume</CardTitle>
        <TabBar tabs={[{label:'Paste Text',value:'paste'},{label:'Upload File',value:'file'}]} active={tab} onChange={setTab}/>
        {tab==='paste'?(
          <>
            <FormGroup label="Candidate Name (optional — helps if not clear in resume)">
              <input value={candidateName} onChange={e=>setCandidateName(e.target.value)} placeholder="e.g. John Smith — leave blank to auto-detect"/>
            </FormGroup>
            <FormGroup label="Resume Text — paste the full resume content">
              <textarea style={{minHeight:140}} value={text} onChange={e=>setText(e.target.value)} placeholder="Paste complete resume here — work experience, education, skills, achievements…"/>
            </FormGroup>
            {error&&<div style={{color:'#fca5a5',fontSize:'.8rem',marginBottom:9,padding:'9px 12px',background:'rgba(239,68,68,0.08)',borderRadius:8}}>⚠️ {error}</div>}
            <Button onClick={()=>analyze(text)} disabled={loading||!text.trim()}>
              {loading?<><span className="spinner"/> {status}</>:<><SearchIcon/> Analyze with AI</>}
            </Button>
          </>
        ):(
          <>
            <Alert type="info">💡 Best with .txt — for PDF/DOCX copy-paste text into the Paste tab.</Alert>
            <div className="upload-zone" onClick={()=>fileRef.current?.click()} onDragOver={e=>{e.preventDefault();e.currentTarget.classList.add('drag')}} onDragLeave={e=>e.currentTarget.classList.remove('drag')} onDrop={e=>{e.preventDefault();e.currentTarget.classList.remove('drag');const f=e.dataTransfer.files[0];if(f)handleFile(f);}}>
              <input ref={fileRef} type="file" accept=".txt,.pdf,.doc,.docx" style={{display:'none'}} onChange={e=>{if(e.target.files?.[0])handleFile(e.target.files[0]);}}/>
              <div style={{fontSize:'1.8rem',marginBottom:7}}>📁</div>
              <div style={{color:'var(--muted)',fontSize:'.82rem'}}>Click or drag &amp; drop<br/><strong style={{color:'var(--accent-bright)'}}>txt · pdf · docx</strong></div>
            </div>
            {loading&&<div className="loading-row"><span className="spinner"/>{status}</div>}
          </>
        )}
      </Card>

      {/* Search & filter */}
      {state.candidates.length>0&&(
        <div style={{display:'flex',gap:10,marginBottom:14,flexWrap:'wrap'}}>
          <div style={{flex:1,minWidth:180,position:'relative'}}>
            <span style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'var(--muted)',display:'flex'}}><SearchIcon size={13}/></span>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search candidates…" style={{paddingLeft:30}}/>
          </div>
          <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={{width:150}}>
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      )}

      {filtered.map(c=>(
        <div key={c.id} className="cand-card">
          <div className="cand-card-head">
            <div className="cand-avatar">👤</div>
            <div style={{flex:1}}>
              <div style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1rem',color:'#fff'}}>{c.name}</div>
              <div style={{color:'var(--muted)',fontSize:'.8rem',marginTop:2}}>{c.title}</div>
              <div style={{display:'flex',alignItems:'center',gap:8,marginTop:5,flexWrap:'wrap'}}>
                <Stars rating={Number(c.rating)||0}/>
                <span style={{fontSize:'.72rem',color:'var(--muted)'}}>{(Number(c.rating)||0).toFixed(1)}/5</span>
                {/* Status selector */}
                <select value={c.status||'new'} onChange={e=>updateCandidateStatus(c.id,e.target.value as CandidateStatus)}
                  style={{padding:'2px 8px',fontSize:'.7rem',border:'1px solid rgba(168,85,247,0.3)',borderRadius:999,background:'rgba(124,58,237,0.1)',color:'var(--lavender)',width:'auto'}}>
                  {STATUS_OPTIONS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:6}}>
              <div style={{fontFamily:'Syne,sans-serif',fontSize:'1.7rem',fontWeight:800,color:'var(--accent-light)'}}>{Math.round((Number(c.rating)||0)/5*100)}%</div>
              <Button variant="danger" size="xs" onClick={()=>deleteCandidate(c.id)}><TrashIcon/></Button>
            </div>
          </div>

          <div className="cand-card-body">
            {c.summary&&<><div className="slabel">Summary</div><p style={{fontSize:'.82rem',lineHeight:1.65,marginBottom:12}}>{c.summary}</p></>}
            <div className="two-col" style={{marginBottom:0}}>
              <div><div className="slabel">Skills</div><div className="chips">{(c.skills||[]).map(s=><SkillChip key={s}>{s}</SkillChip>)}</div></div>
              <div><div className="slabel">Strengths</div>{(c.strengths||[]).map(s=><div key={s} style={{fontSize:'.8rem',padding:'2px 0'}}>✦ {s}</div>)}</div>
            </div>
            <div style={{display:'flex',gap:24,margin:'12px 0',padding:11,background:'rgba(20,12,55,0.5)',borderRadius:8,border:'1px solid rgba(120,60,255,0.15)'}}>
              <div><div className="slabel">Experience</div><div style={{fontWeight:700,color:'var(--lavender)',fontSize:'.9rem'}}>{c.experience_years||'?'} yrs</div></div>
              <div><div className="slabel">Education</div><div style={{fontWeight:600,fontSize:'.8rem'}}>{c.education||'—'}</div></div>
            </div>

            {/* Notes */}
            <div style={{marginBottom:12}}>
              <div className="slabel" style={{marginBottom:5}}>Recruiter Notes</div>
              {editingNote===c.id?(
                <div>
                  <textarea style={{minHeight:70,marginBottom:7}} value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Add notes about this candidate…"/>
                  <div style={{display:'flex',gap:7}}>
                    <Button size="xs" onClick={()=>{updateCandidateNotes(c.id,noteText);setEditingNote(null);}}>Save</Button>
                    <Button variant="ghost" size="xs" onClick={()=>setEditingNote(null)}>Cancel</Button>
                  </div>
                </div>
              ):(
                <div style={{display:'flex',alignItems:'flex-start',gap:8}}>
                  <div style={{flex:1,fontSize:'.8rem',color:c.notes?'var(--text)':'var(--muted)',fontStyle:c.notes?'normal':'italic',padding:'7px 10px',background:'rgba(20,12,55,0.5)',borderRadius:7,border:'1px solid rgba(120,60,255,0.1)',minHeight:34}}>
                    {c.notes||'No notes yet…'}
                  </div>
                  <Button variant="ghost" size="xs" onClick={()=>{setEditingNote(c.id);setNoteText(c.notes||'');}}>✏️</Button>
                </div>
              )}
            </div>

            {c.matches?.length>0&&(
              <>
                <div className="slabel">🎯 Top Matches</div>
                {c.matches.map((m,i)=>(
                  <div key={i} style={{background:'rgba(20,12,55,0.5)',border:'1px solid rgba(120,60,255,0.15)',borderRadius:9,padding:11,marginBottom:7}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <div><div style={{fontWeight:700,fontSize:'.84rem',color:'#fff'}}>{m.job?.title}</div><div style={{color:'var(--muted)',fontSize:'.72rem'}}>{m.job?.company}</div></div>
                      <ScoreBadge score={m.score}/>
                    </div>
                    <div className="match-bar-wrap"><div className="match-bar-fill" style={{width:`${m.score}%`}}/></div>
                    <p style={{fontSize:'.76rem',color:'var(--muted)',lineHeight:1.6}}>{m.explanation}</p>
                    {m.key_alignments?.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:5,marginTop:6}}>{m.key_alignments.map(a=><span key={a} className="tag tag-green">{a}</span>)}</div>}
                  </div>
                ))}
              </>
            )}

            <div style={{display:'flex',gap:7,marginTop:13,flexWrap:'wrap'}}>
              <Button variant="outline" size="sm" onClick={()=>navigate('/interviews')}><CalendarIcon/> Schedule Interview</Button>
              <Button variant="success" size="sm" onClick={()=>navigate('/offers')}><FileTextIcon/> Create Offer</Button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};
