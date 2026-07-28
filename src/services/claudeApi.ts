import { smartExtractName, extractSkills, extractExperience, extractTitle, extractEducation } from './mockAi';

const PROXY_URL = '/api/claude';
const MODEL = 'claude-sonnet-4-20250514';

// ── Try real API first, fall back to smart mock ───────────────────────────
async function tryRealAPI(system: string, user: string): Promise<string | null> {
  try {
    const res = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 1500, system, messages: [{ role: 'user', content: user }] }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.content?.[0]?.text || null;
  } catch {
    return null;
  }
}

// ── Smart mock responses ──────────────────────────────────────────────────
function mockProfileAnalysis(text: string, nameHint?: string): string {
  const name = smartExtractName(text, nameHint) || 'Candidate';
  const title = extractTitle(text);
  const skills = extractSkills(text);
  const expYears = extractExperience(text);
  const education = extractEducation(text);

  let score = 2.5;
  if (skills.length >= 6) score += 0.6;
  else if (skills.length >= 4) score += 0.3;
  if (expYears >= 7) score += 0.9;
  else if (expYears >= 4) score += 0.5;
  else if (expYears >= 2) score += 0.2;
  if (text.length > 2000) score += 0.3;
  const upper = text.toUpperCase();
  if (upper.includes('LEAD') || upper.includes('SENIOR') || upper.includes('ARCHITECT')) score += 0.3;
  if (upper.includes('AWARD') || upper.includes('ACHIEVEMENT') || upper.includes('PUBLISHED')) score += 0.2;
  const rating = Math.min(5, Math.max(1.5, parseFloat(score.toFixed(1))));

  const strengths: string[] = [];
  if (skills.some(s => ['React','Angular','Vue','JavaScript','TypeScript'].includes(s))) strengths.push('Strong frontend development expertise');
  if (skills.some(s => ['Node.js','Python','Java','Go','C#','Ruby'].includes(s))) strengths.push('Solid backend programming skills');
  if (skills.some(s => ['AWS','Azure','GCP','Docker','Kubernetes'].includes(s))) strengths.push('Cloud & DevOps proficiency');
  if (skills.some(s => ['Machine Learning','Deep Learning','TensorFlow','PyTorch'].includes(s))) strengths.push('AI/ML technical capability');
  if (skills.some(s => ['SQL','MongoDB','PostgreSQL','MySQL'].includes(s))) strengths.push('Database design and management');
  if (expYears >= 5) strengths.push('Experienced professional with proven track record');
  if (expYears >= 3) strengths.push('Ability to lead projects and mentor junior team members');
  if (strengths.length < 3) strengths.push('Strong communication and teamwork skills');

  const skillStr = skills.slice(0, 3).join(', ');
  const summary = `${name} is a ${title} with ${expYears}+ years of professional experience in ${skillStr} and related technologies. Their background demonstrates strong technical foundations backed by ${education}-level education. They bring a well-rounded mix of technical depth and collaborative skills that make them a strong candidate for technology-focused roles. Their profile reflects consistent growth and hands-on experience across multiple domains.`;

  return JSON.stringify({
    name, title, summary, skills,
    experience_years: expYears, education,
    strengths: strengths.slice(0, 3),
    rating,
    rating_reason: `Rated ${rating}/5 based on ${skills.length} identified skills, ${expYears} years of experience, and ${education} qualification.`
  });
}

function mockLinkedInAnalysis(text: string, url: string, nameHint?: string): string {
  // Try to extract name from URL if no hint or text
  let urlName = '';
  try {
    const parts = url.split('/in/')[1]?.split('/')[0] || '';
    urlName = parts.split('-').slice(0, 2).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  } catch {}

  const name = smartExtractName(text, nameHint) || urlName || 'LinkedIn Professional';
  const title = extractTitle(text || url);
  const skills = extractSkills(text || url);
  const expYears = extractExperience(text);
  const education = extractEducation(text);

  let score = 2.8;
  if (skills.length >= 6) score += 0.5;
  if (expYears >= 5) score += 0.7;
  else if (expYears >= 3) score += 0.4;
  if (text.length > 1000) score += 0.4;
  const rating = Math.min(5, Math.max(2.0, parseFloat(score.toFixed(1))));
  const completeness = Math.min(95, 45 + skills.length * 5 + Math.min(expYears * 3, 25) + (text.length > 500 ? 10 : 0));

  const strengths: string[] = [];
  if (skills.some(s => ['React','Angular','Vue','JavaScript','TypeScript'].includes(s))) strengths.push('Strong frontend development expertise');
  if (skills.some(s => ['Node.js','Python','Java','Go'].includes(s))) strengths.push('Solid backend and server-side programming');
  if (expYears >= 5) strengths.push('Experienced professional with proven track record');
  if (strengths.length < 3) strengths.push('Strong communication and teamwork skills');
  if (strengths.length < 3) strengths.push('Adaptable professional with cross-functional experience');

  const skillStr = skills.slice(0, 3).join(', ');
  const summary = `${name} is a ${title} with ${expYears}+ years of experience in ${skillStr}. Their LinkedIn profile reflects a strong professional background with ${education}-level education and demonstrated expertise across multiple domains. They present as a results-driven professional with a clear career trajectory and strong technical foundations relevant to modern technology roles.`;

  return JSON.stringify({
    name, title, summary, skills,
    experience_years: expYears, education,
    strengths: strengths.slice(0, 3),
    rating,
    rating_reason: `Rated ${rating}/5 based on profile content, ${skills.length} skills identified, and ${expYears} years experience.`,
    profile_completeness: completeness,
    linkedin_specific_notes: `Profile shows ${skills.length} technical skills with ${expYears}+ years experience. ${rating >= 4 ? 'Strong professional presence with clear career progression and comprehensive profile.' : 'Good profile with room to add more project details, endorsements, and accomplishments for higher visibility.'}`
  });
}

function mockMatching(candidateText: string, jobListText: string): string {
  const candidateSkills = extractSkills(candidateText);
  const jobMatches = jobListText.match(/\d+\.\s+.+?(?=\d+\.|$)/gs) || [];
  const numJobs = Math.max(jobMatches.length, 1);
  const scores: {i:number;s:number}[] = [];

  for (let i = 0; i < numJobs; i++) {
    const jobText = (jobMatches[i] || '').toUpperCase();
    let matches = 0;
    candidateSkills.forEach(skill => { if (jobText.includes(skill.toUpperCase())) matches++; });
    const base = Math.round((matches / Math.max(candidateSkills.length, 3)) * 65);
    const score = Math.min(94, Math.max(28, base + Math.floor(Math.random() * 20) + 10));
    scores.push({ i, s: score });
  }

  const top3 = scores.sort((a,b) => b.s - a.s).slice(0, 3);
  const matches = top3.map(({ i, s }) => {
    const matchedSkills = candidateSkills.slice(0, Math.min(3, candidateSkills.length));
    const explanation = s >= 75
      ? `Strong alignment between the candidate's ${matchedSkills[0] || 'technical'} expertise and the role requirements. Their experience level and skill set directly match what this position demands, making them a high-priority candidate.`
      : s >= 50
      ? `Moderate fit with the role. The candidate brings relevant experience in ${matchedSkills[0] || 'related technologies'} though some skill gaps exist. With a short onboarding period they could ramp up effectively.`
      : `Partial match with some transferable skills. The candidate may benefit from upskilling in specific areas but shows potential for growth within the team.`;
    return { job_index: i, score: s, explanation, key_alignments: matchedSkills };
  });

  return JSON.stringify({ matches });
}

function mockSkillExtraction(jobText: string): string {
  return JSON.stringify({ skills: extractSkills(jobText) });
}

// ── Extract name hint from prompt ─────────────────────────────────────────
function extractHintFromPrompt(user: string): string | undefined {
  const nameMatch = user.match(/(?:candidate(?:'s)?\s+name\s+is|name\s*:)\s*([^\n.]+)/i);
  return nameMatch?.[1]?.trim();
}

// ── Main exports ──────────────────────────────────────────────────────────
export async function callClaude(system: string, user: string): Promise<string> {
  await new Promise(r => setTimeout(r, 300));
  return 'mock';
}

export async function callClaudeJSON<T>(system: string, user: string): Promise<T | null> {
  // Simulate thinking delay
  await new Promise(r => setTimeout(r, 900 + Math.random() * 700));

  const nameHint = extractHintFromPrompt(user);
  const isLinkedIn = user.includes('LinkedIn') || user.includes('linkedin') || user.includes('profile_completeness');
  const isMatch = user.includes('job_index') || (user.includes('matches') && user.includes('JOBS'));
  const isSkillExtract = user.includes('skills') && user.includes('Job Title') && !user.includes('RESUME') && !user.includes('CANDIDATE');
  const isResume = user.includes('RESUME') || user.includes('resume');
  const isReport = user.includes('report') || user.includes('narrative');

  let jsonStr = '{}';

  if (isMatch) {
    const candidatePart = user.match(/CANDIDATE:(.*?)(?:JOBS:|$)/s)?.[1] || user;
    const jobsPart = user.match(/JOBS:(.*?)$/s)?.[1] || '';
    jsonStr = mockMatching(candidatePart, jobsPart);
  } else if (isLinkedIn) {
    const urlMatch = user.match(/LinkedIn URL:\s*(https?:\/\/[^\s\n]+)/i);
    const url = urlMatch?.[1] || '';
    const textPart = user.split('Profile Content:')[1] || user.split('Profile:\n')[1] || user;
    jsonStr = mockLinkedInAnalysis(textPart, url, nameHint);
  } else if (isResume) {
    const textPart = user.split('RESUME:')[1] || user.split('Resume:\n')[1] || user;
    jsonStr = mockProfileAnalysis(textPart, nameHint);
  } else if (isSkillExtract) {
    jsonStr = mockSkillExtraction(user);
  } else if (isReport) {
    jsonStr = JSON.stringify({ content: [{ type: 'text', text: 'Analysis complete.' }] });
  }

  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    return null;
  }
}
