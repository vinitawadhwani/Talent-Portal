// ─── Job ──────────────────────────────────────────────────────────────────
export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  description: string;
  skills: string[];
  emoji: string;
  createdAt?: string;
  status?: 'active' | 'paused' | 'closed';
}

// ─── Match ────────────────────────────────────────────────────────────────
export interface Match {
  job_index: number;
  score: number;
  headline?: string;
  explanation: string;
  key_alignments: string[];
  job?: Job;
}

// ─── Candidate ────────────────────────────────────────────────────────────
export type CandidateStatus = 'new' | 'reviewing' | 'shortlisted' | 'interviewing' | 'offered' | 'rejected';

export interface Candidate {
  id: number;
  name: string;
  title: string;
  summary: string;
  skills: string[];
  experience_years: number;
  education: string;
  strengths: string[];
  rating: number;
  rating_reason: string;
  matches: Match[];
  type?: 'resume';
  status?: CandidateStatus;
  notes?: string;
  addedAt?: string;
}

// ─── LinkedIn Profile ─────────────────────────────────────────────────────
export interface LinkedInProfile {
  id: number;
  name: string;
  title: string;
  summary: string;
  skills: string[];
  experience_years: number;
  education: string;
  strengths: string[];
  rating: number;
  rating_reason: string;
  profile_completeness: number;
  linkedin_specific_notes: string;
  matches: Match[];
  url: string;
  type?: 'linkedin';
  status?: CandidateStatus;
  notes?: string;
  addedAt?: string;
}

// ─── Interview ────────────────────────────────────────────────────────────
export type InterviewStatus = 'scheduled' | 'completed' | 'cancelled';

export interface Interview {
  id: number;
  candidate: string;
  email: string;
  job: string;
  jobId: string;
  type: string;
  date: string;
  time: string;
  duration: string;
  interviewers: string;
  notes: string;
  teamsLink: string;
  status: InterviewStatus;
  inviteSent: boolean;
}

// ─── Offer ────────────────────────────────────────────────────────────────
export type OfferStatus = 'draft' | 'sent' | 'accepted' | 'declined';

export interface Offer {
  id: number;
  candidate: string;
  email: string;
  job: string;
  jobId: string;
  dept: string;
  salary: string;
  currency: string;
  startDate: string;
  expiry: string;
  empType: string;
  benefits: string;
  notes: string;
  status: OfferStatus;
  createdAt: string;
}

// ─── Activity ─────────────────────────────────────────────────────────────
export interface Activity {
  id: number;
  type: 'job_added' | 'candidate_added' | 'interview_scheduled' | 'offer_sent' | 'offer_accepted' | 'linkedin_added';
  message: string;
  timestamp: string;
}

// ─── App State ────────────────────────────────────────────────────────────
export interface AppState {
  jobs: Job[];
  candidates: Candidate[];
  linkedIn: LinkedInProfile[];
  interviews: Interview[];
  offers: Offer[];
  activities: Activity[];
}
