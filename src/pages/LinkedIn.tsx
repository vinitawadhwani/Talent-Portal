import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/common/Button';
import { Card, CardTitle } from '../components/common/Card';
import { Alert } from '../components/common/Alert';
import { FormGroup } from '../components/common/FormGroup';
import { ScoreBadge, Stars, SkillChip } from '../components/common/Badge';
import { SearchIcon, LinkIcon, CalendarIcon, FileTextIcon, TrashIcon } from '../components/common/Icons';
import { callClaudeJSON } from '../services/claudeApi';
import { LinkedInProfile, Match, CandidateStatus } from '../types';
import { useNavigate } from 'react-router-dom';

interface ProfileResult {
  name:string; title:string; summary:string; skills:string[];
  experience_years:number; education:string; strengths:string[];
  rating:number; rating_reason:string; profile_completeness:number;
  linkedin_specific_notes:string;
}
interface MatchResult {
  matches:{job_index:number;score:number;explanation:string;key_alignments:string[]}[];
}

const STATUS_OPTIONS: {value:CandidateStatus;label:string}[] = [
  {value:'new',label:'New'},{value:'reviewing',label:'Reviewing'},
  {value:'shortlisted',label:'Shortlisted'},{value:'interviewing',label:'Interviewing'},
  {value:'offered',label:'Offered'},{value:'rejected',label:'Rejected'},
];

export const LinkedIn = () => {
  const { state, addLinkedIn, updateLinkedInStatus, deleteLinkedIn } = useApp();
  const navigate = useNavigate();
  const [url, setUrl] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const analyze = async () => {
    if (!url && !text) return;
    setLoading(true); setError('');

    const jobList = state.jobs.map((j,i)=>`${i+1}. ${j.title} at ${j.company}: ${j.description}`).join('\n');

    setStatus('Analyzing LinkedIn profile…');

    // Build a richer prompt that includes the name if user provided it
    const nameHint = candidateName.trim() ? `The candidate's name is: ${candidateName.trim()}. ` : '';

    const profile = await callClaudeJSON<ProfileResult>(
      'You are an expert recruiter. Analyze LinkedIn profiles precisely.',
      `${nameHint}Analyze this LinkedIn profile and return ONLY a JSON object with REAL values extracted from the text below. Do not use placeholder values.

{
  "name": "${candidateName.trim() || 'extract from profile text or use LinkedIn username from URL'}",
  "title": "professional headline or most recent job title from the profile",
  "summary": "3-4 sentence professional summary based on their actual experience",
  "skills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6", "skill7"],
  "experience_years": 5,
  "education": "highest qualification found in the profile",
  "strengths": ["specific strength 1 from profile", "specific strength 2", "specific strength 3"],
  "rating": 3.8,
  "rating_reason": "specific reason based on the profile content",
  "profile_completeness": 75,
  "linkedin_specific_notes": "specific observations about their LinkedIn presence"
}

LinkedIn URL: ${url}
Profile Content:
${text || '(No profile text provided — use URL username and context clues)'}`
    );

    if (!profile) {
      setError('Could not analyze. Please paste the profile text in the box below for better results.');
      setLoading(false);
      return;
    }

    // If name is still unknown but user provided one, use theirs
    const finalName = (profile.name === 'Unknown Candidate' || !profile.name || profile.name.includes('unknown'))
      ? (candidateName.trim() || extractNameFromUrl(url) || 'LinkedIn Professional')
      : profile.name;

    const safeProfile: ProfileResult = {
      ...profile,
      name: finalName,
      rating: Math.min(5, Math.max(1, Number(profile.rating) || 3.5)),
      experience_years: Number(profile.experience_years) || 0,
      profile_completeness: Math.min(100, Math.max(10, Number(profile.profile_completeness) || 70)),
      skills: Array.isArray(profile.skills) ? profile.skills : [],
      strengths: Array.isArray(profile.strengths) ? profile.strengths : [],
    };

    let matches: Match[] = [];
    if (state.jobs.length > 0) {
      setStatus('Finding best job matches…');
      const mr = await callClaudeJSON<MatchResult>(
        'Recruitment matching AI.',
        `Match this LinkedIn profile to job postings. Return ONLY JSON:
{"matches":[{"job_index":0,"score":78,"explanation":"2-3 specific sentences about fit","key_alignments":["skill1","skill2","alignment3"]}]}

Return top 3 matches sorted by score (25-97). Only include jobs with real skill overlap.

CANDIDATE:
Name: ${safeProfile.name}
Title: ${safeProfile.title}
Skills: ${safeProfile.skills.join(', ')}
Experience: ${safeProfile.experience_years} years

JOB POSTINGS:
${jobList}`
      );
      matches = (mr?.matches || [])
        .map(m => ({ ...m, job: state.jobs[m.job_index] }))
        .filter(m => m.job) as Match[];
    }

    addLinkedIn({ ...safeProfile, matches, url, id: Date.now(), type: 'linkedin' } as LinkedInProfile);
    setLoading(false); setStatus(''); setUrl(''); setText(''); setCandidateName('');
  };

  const extractNameFromUrl = (url: string): string => {
    try {
      const parts = url.split('/in/')[1]?.split('/')[0] || '';
      return parts.split('-').slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || '';
    } catch { return ''; }
  };

  const ratingPct = (r: number) => Math.round((Number(r) || 0) / 5 * 100);

  return (
    <>
      <div className="page-hdr">
        <div className="page-hdr-left">
          <div className="ptitle">LinkedIn Review</div>
          <div className="psub">AI profile analysis & job matching · {state.linkedIn.length} reviewed</div>
        </div>
      </div>
      <div className="divider"/>

      <Alert type="warn">
        🔒 Paste profile text for best results — URL alone gives limited data. Go to LinkedIn → Select All (Ctrl+A) → Copy (Ctrl+C) → paste below.
      </Alert>

      <Card>
        <CardTitle style={{marginBottom:14}}><LinkIcon/> Analyze LinkedIn Profile</CardTitle>

        <div className="form-row">
          <FormGroup label="Candidate Name (helps if text is missing)">
            <input value={candidateName} onChange={e=>setCandidateName(e.target.value)} placeholder="e.g. Prince Kumar"/>
          </FormGroup>
          <FormGroup label="LinkedIn Profile URL">
            <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://linkedin.com/in/username"/>
          </FormGroup>
        </div>

        <FormGroup label="Profile Content — paste About, Experience, Skills, Education from LinkedIn">
          <textarea style={{minHeight:160}} value={text} onChange={e=>setText(e.target.value)}
            placeholder={`Paste the full LinkedIn profile content here for accurate analysis.\n\nHow to get it:\n1. Open the LinkedIn profile\n2. Press Ctrl+A (select all)\n3. Press Ctrl+C (copy)\n4. Paste here with Ctrl+V\n\nThe more text you paste, the more accurate the analysis will be.`}/>
        </FormGroup>

        {error && (
          <div style={{color:'#fca5a5',fontSize:'.82rem',marginBottom:10,padding:'10px 14px',background:'rgba(239,68,68,0.08)',borderRadius:9,border:'1px solid rgba(239,68,68,0.2)',lineHeight:1.5}}>
            ⚠️ {error}
          </div>
        )}

        <Button onClick={analyze} disabled={loading || (!url && !text)}>
          {loading ? <><span className="spinner"/> {status}</> : <><SearchIcon/> Analyze Profile</>}
        </Button>
      </Card>

      {/* Results */}
      {state.linkedIn.length === 0 && (
        <div className="empty-state"><div className="ei">🔗</div><p>No LinkedIn profiles analyzed yet.<br/>Paste a profile above to get started.</p></div>
      )}

      {[...state.linkedIn].reverse().map(r => (
        <div key={r.id} className="cand-card">
          {/* Header */}
          <div className="cand-card-head">
            {/* Avatar with initials */}
            <div className="cand-avatar" style={{
              background:`linear-gradient(135deg,#5b21b6,#7c3aed,#06b6d4)`,
              fontSize:r.name&&r.name!=='Unknown Candidate'?'1.1rem':'.7rem',
              fontWeight:800,color:'#fff',letterSpacing:'.02em'
            }}>
              {r.name && r.name !== 'Unknown Candidate' && r.name !== 'LinkedIn Professional'
                ? r.name.split(' ').slice(0,2).map((w:string)=>w[0]).join('').toUpperCase()
                : '💼'}
            </div>

            <div style={{flex:1}}>
              <div style={{fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:'1.05rem',color:'#fff'}}>
                {r.name || 'LinkedIn Professional'}
              </div>
              <div style={{color:'var(--muted)',fontSize:'.8rem',marginTop:2}}>{r.title}</div>
              <div style={{display:'flex',alignItems:'center',gap:8,marginTop:5,flexWrap:'wrap'}}>
                <Stars rating={Number(r.rating)||0}/>
                <span style={{fontSize:'.72rem',color:'var(--muted)'}}>{(Number(r.rating)||0).toFixed(1)}/5</span>
                <a href={r.url} target="_blank" rel="noreferrer"
                  style={{display:'inline-flex',alignItems:'center',gap:4,padding:'2px 9px',background:'rgba(99,102,241,0.12)',color:'#a5b4fc',borderRadius:999,fontSize:'.68rem',textDecoration:'none',border:'1px solid rgba(99,102,241,0.2)'}}>
                  🔗 LinkedIn
                </a>
                {/* Status selector */}
                <select value={r.status||'new'} onChange={e=>updateLinkedInStatus(r.id,e.target.value as CandidateStatus)}
                  style={{padding:'2px 8px',fontSize:'.7rem',border:'1px solid rgba(168,85,247,0.3)',borderRadius:999,background:'rgba(124,58,237,0.1)',color:'var(--lavender)',width:'auto'}}>
                  {STATUS_OPTIONS.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>

            <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:7}}>
              {/* Big score */}
              <div style={{textAlign:'right'}}>
                <div style={{fontSize:'.62rem',color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.1em'}}>Score</div>
                <div style={{fontFamily:'Syne,sans-serif',fontSize:'2rem',fontWeight:800,
                  color:ratingPct(r.rating)>=75?'#6ee7b7':ratingPct(r.rating)>=50?'var(--warn)':'#fca5a5',
                  textShadow:`0 0 20px currentColor`}}>
                  {ratingPct(r.rating)}%
                </div>
              </div>
              <Button variant="danger" size="xs" onClick={()=>deleteLinkedIn(r.id)}><TrashIcon/></Button>
            </div>
          </div>

          <div className="cand-card-body">
            {/* Stats row */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:16}}>
              <div style={{background:'rgba(124,58,237,0.08)',border:'1px solid rgba(168,85,247,0.15)',borderRadius:9,padding:'11px 14px',textAlign:'center'}}>
                <div style={{fontFamily:'Syne,sans-serif',fontSize:'1.3rem',fontWeight:800,color:'var(--lavender)'}}>{r.experience_years||0}</div>
                <div style={{fontSize:'.64rem',color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.08em',marginTop:2}}>Yrs Exp</div>
              </div>
              <div style={{background:'rgba(124,58,237,0.08)',border:'1px solid rgba(168,85,247,0.15)',borderRadius:9,padding:'11px 14px',textAlign:'center'}}>
                <div style={{fontFamily:'Syne,sans-serif',fontSize:'1.3rem',fontWeight:800,color:'var(--cyan)'}}>{r.profile_completeness||70}%</div>
                <div style={{fontSize:'.64rem',color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.08em',marginTop:2}}>Profile</div>
              </div>
              <div style={{background:'rgba(124,58,237,0.08)',border:'1px solid rgba(168,85,247,0.15)',borderRadius:9,padding:'11px 14px',textAlign:'center'}}>
                <div style={{fontFamily:'Syne,sans-serif',fontSize:'1.3rem',fontWeight:800,color:'#818cf8'}}>{(r.skills||[]).length}</div>
                <div style={{fontSize:'.64rem',color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.08em',marginTop:2}}>Skills</div>
              </div>
            </div>

            {/* Summary */}
            {r.summary && (
              <div style={{background:'rgba(20,12,55,0.5)',border:'1px solid rgba(120,60,255,0.15)',borderRadius:10,padding:'12px 14px',marginBottom:14}}>
                <div className="slabel" style={{marginBottom:5}}>Summary</div>
                <p style={{fontSize:'.82rem',lineHeight:1.7,color:'var(--text)'}}>{r.summary}</p>
              </div>
            )}

            {/* Skills */}
            {(r.skills||[]).length > 0 && (
              <div style={{marginBottom:14}}>
                <div className="slabel">Key Skills</div>
                <div className="chips">{r.skills.map(s=><SkillChip key={s}>{s}</SkillChip>)}</div>
              </div>
            )}

            {/* Strengths */}
            {(r.strengths||[]).length > 0 && (
              <div style={{marginBottom:14}}>
                <div className="slabel">Strengths</div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'4px 12px'}}>
                  {r.strengths.map(s=>(
                    <div key={s} style={{display:'flex',alignItems:'center',gap:6,fontSize:'.8rem',padding:'4px 0',color:'var(--text)'}}>
                      <span style={{color:'var(--accent-bright)',flexShrink:0}}>✦</span>{s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {r.education && (
              <div style={{marginBottom:14}}>
                <div className="slabel">Education</div>
                <div style={{fontSize:'.83rem',fontWeight:600,color:'var(--white)'}}>{r.education}</div>
              </div>
            )}

            {/* Profile completeness bar */}
            <div style={{marginBottom:14}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                <div className="slabel" style={{marginBottom:0}}>Profile Completeness</div>
                <span style={{fontSize:'.72rem',fontWeight:700,color:'var(--cyan)'}}>{r.profile_completeness||70}%</span>
              </div>
              <div className="progress-wrap">
                <div className="progress-fill" style={{width:`${r.profile_completeness||70}%`}}/>
              </div>
            </div>

            {/* LinkedIn notes */}
            {r.linkedin_specific_notes && (
              <div style={{background:'rgba(99,102,241,0.06)',border:'1px solid rgba(99,102,241,0.2)',borderRadius:9,padding:'10px 13px',marginBottom:14}}>
                <div className="slabel" style={{marginBottom:4}}>LinkedIn Insights</div>
                <p style={{fontSize:'.79rem',color:'rgba(196,181,253,0.8)',lineHeight:1.6}}>{r.linkedin_specific_notes}</p>
              </div>
            )}

            {/* Rating rationale */}
            {r.rating_reason && (
              <div style={{marginBottom:14}}>
                <div className="slabel">Rating Rationale</div>
                <p style={{fontSize:'.79rem',color:'var(--muted)',lineHeight:1.6,fontStyle:'italic'}}>{r.rating_reason}</p>
              </div>
            )}

            {/* Job matches */}
            {r.matches?.length > 0 && (
              <>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:10}}>
                  <div className="slabel" style={{marginBottom:0}}>🎯 Top Job Matches</div>
                  <div style={{flex:1,height:1,background:'rgba(120,60,255,0.15)'}}/>
                </div>
                {r.matches.map((m,i)=>(
                  <div key={i} style={{
                    background:'rgba(20,12,55,0.6)',
                    border:`1px solid ${m.score>=75?'rgba(16,185,129,0.25)':m.score>=50?'rgba(245,158,11,0.2)':'rgba(120,60,255,0.15)'}`,
                    borderRadius:10,padding:13,marginBottom:8,
                    transition:'border-color .2s'
                  }}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:6}}>
                      <div>
                        <div style={{fontWeight:700,fontSize:'.86rem',color:'#fff'}}>{m.job?.title}</div>
                        <div style={{color:'var(--muted)',fontSize:'.72rem',marginTop:1}}>{m.job?.company} · {m.job?.location}</div>
                      </div>
                      <ScoreBadge score={m.score}/>
                    </div>
                    <div className="match-bar-wrap"><div className="match-bar-fill" style={{width:`${m.score}%`}}/></div>
                    <p style={{fontSize:'.78rem',color:'var(--muted)',lineHeight:1.6,marginBottom:m.key_alignments?.length?7:0}}>{m.explanation}</p>
                    {m.key_alignments?.length>0&&(
                      <div style={{display:'flex',flexWrap:'wrap',gap:4}}>
                        {m.key_alignments.map(a=><span key={a} className="tag tag-green">{a}</span>)}
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}

            {/* Actions */}
            <div style={{display:'flex',gap:8,marginTop:14,paddingTop:12,borderTop:'1px solid rgba(120,60,255,0.1)',flexWrap:'wrap'}}>
              <Button variant="outline" size="sm" onClick={()=>navigate('/interviews')}><CalendarIcon/> Schedule Interview</Button>
              <Button variant="success" size="sm" onClick={()=>navigate('/offers')}><FileTextIcon/> Create Offer</Button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};
