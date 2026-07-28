import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, Job, Candidate, LinkedInProfile, Interview, Offer, CandidateStatus, Activity } from '../types';

const DEFAULT_JOBS: Job[] = [
  { id: 1, title: 'Senior React Developer', company: 'TechCorp', location: 'Remote', type: 'Full-time', description: '5+ years React, TypeScript, Node.js, GraphQL. Scalable fintech apps.', skills: ['React', 'TypeScript', 'Node.js', 'GraphQL'], emoji: '💻', status: 'active', createdAt: new Date().toISOString() },
  { id: 2, title: 'Machine Learning Engineer', company: 'AI Labs', location: 'San Francisco', type: 'Full-time', description: 'PyTorch, LLM fine-tuning, MLOps, 3+ years production ML.', skills: ['Python', 'PyTorch', 'LLMs', 'MLOps'], emoji: '🤖', status: 'active', createdAt: new Date().toISOString() },
  { id: 3, title: 'Product Manager – Growth', company: 'ScaleUp', location: 'New York', type: 'Hybrid', description: 'B2B SaaS PM, SQL, A/B testing, cross-functional leadership.', skills: ['Product Strategy', 'SQL', 'A/B Testing', 'Analytics'], emoji: '📈', status: 'active', createdAt: new Date().toISOString() },
];

const STORAGE_KEY = 'codvo_portal_v2';

function loadState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const p = JSON.parse(saved);
      return {
        jobs: p.jobs?.length ? p.jobs : DEFAULT_JOBS,
        candidates: p.candidates || [],
        linkedIn: p.linkedIn || [],
        interviews: p.interviews || [],
        offers: p.offers || [],
        activities: p.activities || [],
      };
    }
  } catch (e) { console.warn('Load error:', e); }
  return { jobs: DEFAULT_JOBS, candidates: [], linkedIn: [], interviews: [], offers: [], activities: [] };
}

function saveState(state: AppState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { console.warn('Save error:', e); }
}

function makeActivity(type: Activity['type'], message: string): Activity {
  return { id: Date.now(), type, message, timestamp: new Date().toISOString() };
}

interface AppContextType {
  state: AppState;
  addJob: (job: Job) => void;
  updateJob: (job: Job) => void;
  deleteJob: (id: number) => void;
  addCandidate: (candidate: Candidate) => void;
  updateCandidateStatus: (id: number, status: CandidateStatus) => void;
  updateCandidateNotes: (id: number, notes: string) => void;
  deleteCandidate: (id: number) => void;
  addLinkedIn: (profile: LinkedInProfile) => void;
  updateLinkedInStatus: (id: number, status: CandidateStatus) => void;
  deleteLinkedIn: (id: number) => void;
  addInterview: (interview: Interview) => void;
  updateInterviewStatus: (id: number, status: Interview['status']) => void;
  addOffer: (offer: Offer) => void;
  updateOfferStatus: (id: number, status: Offer['status']) => void;
  clearAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => { saveState(state); }, [state]);

  const addActivity = (type: Activity['type'], message: string) => {
    const act = makeActivity(type, message);
    setState(s => ({ ...s, activities: [act, ...s.activities].slice(0, 50) }));
  };

  const addJob = (job: Job) => {
    const newJob = { ...job, status: 'active' as const, createdAt: new Date().toISOString() };
    setState(s => ({ ...s, jobs: [...s.jobs, newJob] }));
    addActivity('job_added', `New job posted: ${job.title} at ${job.company}`);
  };

  const updateJob = (job: Job) =>
    setState(s => ({ ...s, jobs: s.jobs.map(j => j.id === job.id ? job : j) }));

  const deleteJob = (id: number) =>
    setState(s => ({ ...s, jobs: s.jobs.filter(j => j.id !== id) }));

  const addCandidate = (candidate: Candidate) => {
    const c = { ...candidate, status: 'new' as CandidateStatus, addedAt: new Date().toISOString() };
    setState(s => ({ ...s, candidates: [...s.candidates, c] }));
    addActivity('candidate_added', `Resume analyzed: ${candidate.name} — ${Math.round((candidate.rating / 5) * 100)}% score`);
  };

  const updateCandidateStatus = (id: number, status: CandidateStatus) =>
    setState(s => ({ ...s, candidates: s.candidates.map(c => c.id === id ? { ...c, status } : c) }));

  const updateCandidateNotes = (id: number, notes: string) =>
    setState(s => ({ ...s, candidates: s.candidates.map(c => c.id === id ? { ...c, notes } : c) }));

  const deleteCandidate = (id: number) =>
    setState(s => ({ ...s, candidates: s.candidates.filter(c => c.id !== id) }));

  const addLinkedIn = (profile: LinkedInProfile) => {
    const p = { ...profile, status: 'new' as CandidateStatus, addedAt: new Date().toISOString() };
    setState(s => ({ ...s, linkedIn: [...s.linkedIn, p] }));
    addActivity('linkedin_added', `LinkedIn analyzed: ${profile.name} — ${Math.round((profile.rating / 5) * 100)}% score`);
  };

  const updateLinkedInStatus = (id: number, status: CandidateStatus) =>
    setState(s => ({ ...s, linkedIn: s.linkedIn.map(r => r.id === id ? { ...r, status } : r) }));

  const deleteLinkedIn = (id: number) =>
    setState(s => ({ ...s, linkedIn: s.linkedIn.filter(r => r.id !== id) }));

  const addInterview = (interview: Interview) => {
    setState(s => ({ ...s, interviews: [...s.interviews, interview] }));
    addActivity('interview_scheduled', `Interview scheduled: ${interview.candidate} for ${interview.job} on ${interview.date}`);
  };

  const updateInterviewStatus = (id: number, status: Interview['status']) =>
    setState(s => ({ ...s, interviews: s.interviews.map(i => i.id === id ? { ...i, status } : i) }));

  const addOffer = (offer: Offer) => {
    setState(s => ({ ...s, offers: [...s.offers, offer] }));
    if (offer.status === 'sent') addActivity('offer_sent', `Offer sent to ${offer.candidate} for ${offer.job}`);
  };

  const updateOfferStatus = (id: number, status: Offer['status']) => {
    setState(s => ({ ...s, offers: s.offers.map(o => o.id === id ? { ...o, status } : o) }));
    const offer = state.offers.find(o => o.id === id);
    if (offer && status === 'accepted') addActivity('offer_accepted', `🎉 Offer accepted by ${offer.candidate}!`);
  };

  const clearAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ jobs: DEFAULT_JOBS, candidates: [], linkedIn: [], interviews: [], offers: [], activities: [] });
  };

  return (
    <AppContext.Provider value={{
      state, addJob, updateJob, deleteJob,
      addCandidate, updateCandidateStatus, updateCandidateNotes, deleteCandidate,
      addLinkedIn, updateLinkedInStatus, deleteLinkedIn,
      addInterview, updateInterviewStatus,
      addOffer, updateOfferStatus, clearAllData,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
