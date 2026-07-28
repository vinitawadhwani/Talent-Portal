// Generates AI-style report narratives without API calls
import { AppState } from '../types';

export function generateReportNarrative(type: string, state: AppState): string {
  const { jobs, candidates, linkedIn, interviews, offers } = state;
  const all = [...candidates, ...linkedIn];
  const accepted = offers.filter(o => o.status === 'accepted').length;
  const scheduled = interviews.filter(i => i.status === 'scheduled').length;
  const avgRating = all.length ? (all.reduce((s, p) => s + (p.rating || 0), 0) / all.length).toFixed(1) : '0';

  const reports: Record<string, string> = {
    overview: `The Talent Portal currently manages ${jobs.length} active job posting${jobs.length !== 1 ? 's' : ''} across ${[...new Set(jobs.map(j => j.company))].length} company${[...new Set(jobs.map(j => j.company))].length !== 1 ? 'ies' : ''}. The talent pipeline shows ${candidates.length} resume-based candidate${candidates.length !== 1 ? 's' : ''} and ${linkedIn.length} LinkedIn profile${linkedIn.length !== 1 ? 's' : ''} analyzed, with an average profile quality score of ${avgRating}/5.0.

The interview pipeline currently has ${interviews.length} interview${interviews.length !== 1 ? 's' : ''} logged, with ${scheduled} actively scheduled. ${offers.length > 0 ? `A total of ${offers.length} offer${offers.length !== 1 ? 's' : ''} have been created, ${accepted} of which ${accepted !== 1 ? 'have been' : 'has been'} accepted — reflecting a ${offers.length > 0 ? Math.round(accepted / offers.length * 100) : 0}% acceptance rate.` : 'No offers have been created yet.'}

${all.length > 0 ? `Overall talent quality appears ${Number(avgRating) >= 4 ? 'strong' : Number(avgRating) >= 3 ? 'moderate' : 'developing'}, suggesting the portal is ${Number(avgRating) >= 3.5 ? 'attracting qualified candidates well-suited to the open roles' : 'in early stages of building a quality candidate pipeline'}. Recommend focusing on increasing interview-to-offer conversion rate and expanding job postings to attract a broader talent pool.` : 'Begin by adding job postings and analyzing candidate profiles to populate the recruitment pipeline.'}`,

    jobs: `The portal currently lists ${jobs.length} active position${jobs.length !== 1 ? 's' : ''}${jobs.length > 0 ? `, including roles such as ${jobs.slice(0, 3).map(j => j.title).join(', ')}` : ''}. ${jobs.length > 0 ? `The most in-demand skills across all postings include ${[...new Set(jobs.flatMap(j => j.skills))].slice(0, 5).join(', ')}, reflecting current market priorities in the talent search.` : ''}

${jobs.length > 0 ? `Job types span ${[...new Set(jobs.map(j => j.type))].join(', ')}, indicating a ${jobs.some(j => j.type === 'Remote') ? 'flexible, remote-friendly' : 'structured'} hiring approach. ${candidates.length > 0 ? `With ${candidates.length} candidate${candidates.length !== 1 ? 's' : ''} currently in the pipeline, there is ${candidates.length >= jobs.length * 2 ? 'a healthy ratio of candidates to open roles' : 'room to expand the candidate pool for better coverage of all positions'}.` : 'Building the candidate pipeline should be a top priority.'}` : 'Add your first job posting to begin tracking recruitment metrics.'}

Recommendation: Ensure each job posting has a detailed description and clear skill requirements to improve AI matching accuracy and attract more relevant candidates.`,

    candidates: `The candidate pool currently consists of ${candidates.length} profile${candidates.length !== 1 ? 's' : ''} analyzed from uploaded resumes. ${candidates.length > 0 ? `The average candidate rating stands at ${avgRating}/5.0, with skill coverage spanning areas including ${[...new Set(candidates.flatMap(c => c.skills || []))].slice(0, 5).join(', ')}.` : ''}

${candidates.length > 0 ? `${candidates.filter(c => (c.rating || 0) >= 4).length} candidate${candidates.filter(c => (c.rating || 0) >= 4).length !== 1 ? 's' : ''} score${candidates.filter(c => (c.rating || 0) >= 4).length === 1 ? 's' : ''} 4.0 or above, representing the top-tier talent in the pipeline. ${candidates.filter(c => c.matches && c.matches.length > 0).length} candidate${candidates.filter(c => c.matches && c.matches.length > 0).length !== 1 ? 's' : ''} ${candidates.filter(c => c.matches && c.matches.length > 0).length === 1 ? 'has' : 'have'} been matched to at least one open role, indicating strong alignment between available talent and hiring needs.` : 'Upload candidate resumes to begin building your talent pipeline and unlock AI-powered matching.'}

Recommendation: Prioritize candidates with match scores above 75% for immediate outreach and interview scheduling. Consider expanding the pipeline by reviewing LinkedIn profiles as a supplementary sourcing channel.`,

    linkedin: `${linkedIn.length} LinkedIn profile${linkedIn.length !== 1 ? 's' : ''} ${linkedIn.length !== 1 ? 'have' : 'has'} been reviewed through the portal. ${linkedIn.length > 0 ? `The average profile quality score is ${(linkedIn.reduce((s, r) => s + (r.rating || 0), 0) / linkedIn.length).toFixed(1)}/5.0, and average profile completeness stands at ${Math.round(linkedIn.reduce((s, r) => s + (r.profile_completeness || 70), 0) / linkedIn.length)}%.` : ''}

${linkedIn.length > 0 ? `LinkedIn-sourced candidates bring diverse backgrounds with skill sets including ${[...new Set(linkedIn.flatMap(r => r.skills || []))].slice(0, 5).join(', ')}. ${linkedIn.filter(r => (r.profile_completeness || 0) >= 80).length} profile${linkedIn.filter(r => (r.profile_completeness || 0) >= 80).length !== 1 ? 's' : ''} demonstrate${linkedIn.filter(r => (r.profile_completeness || 0) >= 80).length === 1 ? 's' : ''} high completeness (80%+), indicating active and professionally maintained LinkedIn presence.` : 'Start reviewing LinkedIn profiles to expand beyond resume-based sourcing.'}

Recommendation: LinkedIn profiles with completeness above 80% tend to indicate more engaged professionals. Prioritize outreach to these profiles and use the match scores to guide first contact messaging.`,

    matches: `Across all analyzed profiles, the portal has generated match results comparing candidates against open positions. ${all.length > 0 ? `The combined talent pool of ${all.length} profile${all.length !== 1 ? 's' : ''} has been evaluated for fit against ${jobs.length} job posting${jobs.length !== 1 ? 's' : ''}.` : ''}

${all.flatMap(p => p.matches || []).length > 0 ? `A total of ${all.flatMap(p => p.matches || []).length} candidate-job match pair${all.flatMap(p => p.matches || []).length !== 1 ? 's' : ''} ${all.flatMap(p => p.matches || []).length !== 1 ? 'have' : 'has'} been generated. ${all.flatMap(p => p.matches || []).filter(m => m.score >= 75).length} high-quality match${all.flatMap(p => p.matches || []).filter(m => m.score >= 75).length !== 1 ? 'es' : ''} (score ≥ 75%) ${all.flatMap(p => p.matches || []).filter(m => m.score >= 75).length !== 1 ? 'represent' : 'represents'} the strongest hiring opportunities available right now.` : 'Analyze candidates and LinkedIn profiles to generate match scores against your job postings.'}

Recommendation: Focus first on matches scoring 75% or above for immediate interview scheduling. Matches in the 50-74% range may be strong candidates for similar future roles or slightly different positions within the same team.`,

    interviews: `The interview pipeline shows ${interviews.length} total interview${interviews.length !== 1 ? 's' : ''} recorded. ${interviews.length > 0 ? `Of these, ${scheduled} ${scheduled !== 1 ? 'are' : 'is'} currently scheduled, ${interviews.filter(i => i.status === 'completed').length} ${interviews.filter(i => i.status === 'completed').length !== 1 ? 'have' : 'has'} been completed, and ${interviews.filter(i => i.status === 'cancelled').length} ${interviews.filter(i => i.status === 'cancelled').length !== 1 ? 'were' : 'was'} cancelled.` : ''}

${interviews.length > 0 ? `Microsoft Teams integration has been utilized for ${interviews.filter(i => i.teamsLink).length} interview${interviews.filter(i => i.teamsLink).length !== 1 ? 's' : ''} (${Math.round(interviews.filter(i => i.teamsLink).length / interviews.length * 100)}% adoption rate), streamlining the scheduling and remote interview process. ${interviews.filter(i => i.status === 'completed').length > 0 ? `The completion rate of ${Math.round(interviews.filter(i => i.status === 'completed').length / interviews.length * 100)}% indicates ${interviews.filter(i => i.status === 'completed').length / interviews.length >= 0.7 ? 'a healthy and well-managed' : 'an improving'} interview process.` : ''}` : 'Schedule your first interview to begin tracking interview pipeline metrics.'}

Recommendation: Aim for 100% Teams link adoption for all scheduled interviews to improve candidate experience and reduce no-shows. Follow up with completed interviews within 24 hours for best conversion rates.`,

    offers: `${offers.length} job offer${offers.length !== 1 ? 's' : ''} ${offers.length !== 1 ? 'have' : 'has'} been created through the portal. ${offers.length > 0 ? `The current breakdown shows ${offers.filter(o => o.status === 'draft').length} draft${offers.filter(o => o.status === 'draft').length !== 1 ? 's' : ''}, ${offers.filter(o => o.status === 'sent').length} sent, ${accepted} accepted, and ${offers.filter(o => o.status === 'declined').length} declined.` : ''}

${offers.length > 0 ? `The overall offer acceptance rate stands at ${Math.round(accepted / Math.max(offers.filter(o => o.status !== 'draft').length, 1) * 100)}%, which is ${accepted / Math.max(offers.filter(o => o.status !== 'draft').length, 1) >= 0.7 ? 'above industry average — indicating strong candidate-role alignment and competitive offer packages' : 'below the typical 70-80% industry benchmark, suggesting a review of offer competitiveness may be warranted'}. ${offers.some(o => o.benefits) ? 'Benefits packages have been included in offers, which typically improves acceptance rates.' : 'Consider adding detailed benefits information to future offers to improve acceptance rates.'}` : 'Create your first offer to begin tracking offer pipeline metrics and acceptance rates.'}

Recommendation: Send offers within 48 hours of final interview completion to maximize acceptance rates. Ensure salary figures are competitive with market rates and include clear start dates and benefit summaries.`
  };

  return reports[type] || reports.overview;
}
