// ─────────────────────────────────────────────────────────────────────────────
// Smart text extraction helpers used by both mock AI and real AI fallback
// ─────────────────────────────────────────────────────────────────────────────

export const TECH_SKILLS = ['React','Angular','Vue','TypeScript','JavaScript','Node.js','Python','Java','C++','C#','Go','Rust','Swift','Kotlin','PHP','Ruby','SQL','MongoDB','PostgreSQL','MySQL','Redis','Docker','Kubernetes','AWS','Azure','GCP','GraphQL','REST','Git','Linux','Machine Learning','Deep Learning','TensorFlow','PyTorch','NLP','Data Science','Tableau','Power BI','Figma','Adobe XD','Sketch','Next.js','Django','Flask','Spring','Laravel','Express','Hadoop','Spark','Elasticsearch','Kafka','RabbitMQ','Jenkins','CI/CD','Agile','Scrum'];

export function extractSkills(text: string): string[] {
  const upper = text.toUpperCase();
  const found = TECH_SKILLS.filter(s => upper.includes(s.toUpperCase()));
  if (found.length < 3) {
    found.push(...['Communication', 'Problem Solving', 'Team Collaboration'].slice(0, 3 - found.length));
  }
  return found.slice(0, 7);
}

export function smartExtractName(text: string, hint?: string): string {
  // 1. Use hint if provided
  if (hint && hint.trim().length > 1) return hint.trim();

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  // 2. Look for "Name:" pattern
  for (const line of lines.slice(0, 20)) {
    const nameMatch = line.match(/^(?:name|full\s*name)\s*[:\-–]\s*(.+)$/i);
    if (nameMatch) {
      const name = nameMatch[1].trim();
      if (name.length > 2 && name.length < 50) return name;
    }
  }

  // 3. First line that looks like a proper name (2-4 Title Case words, no numbers/special chars)
  for (const line of lines.slice(0, 8)) {
    // Skip lines that look like emails, phones, URLs, addresses
    if (line.includes('@') || line.includes('http') || line.includes('linkedin') ||
        /\d{5,}/.test(line) || /[+()]/.test(line) || line.length > 60) continue;

    const words = line.split(/\s+/).filter(w => w.length > 1);
    if (words.length >= 2 && words.length <= 4) {
      // Check if all words are title-cased (start with capital)
      const allTitleCase = words.every(w => /^[A-Z][a-z]+$/.test(w) || /^[A-Z]+$/.test(w));
      const noNumbers = !/\d/.test(line);
      const noSpecial = !/[^a-zA-Z\s\-.]/.test(line);
      if (allTitleCase && noNumbers && noSpecial) return line;
    }
  }

  // 4. Look for name after common resume headers
  for (let i = 0; i < Math.min(lines.length, 15); i++) {
    const line = lines[i];
    if (/^(profile|resume|cv|curriculum vitae)/i.test(line) && lines[i+1]) {
      const next = lines[i+1].trim();
      if (next.length > 2 && next.length < 50 && !/[@\d]/.test(next)) return next;
    }
  }

  // 5. Find longest word sequence that looks like a name in first 10 lines
  for (const line of lines.slice(0, 10)) {
    if (line.includes('@') || line.includes('http') || /\d/.test(line)) continue;
    const words = line.split(/\s+/);
    if (words.length === 2 || words.length === 3) {
      const looksLikeName = words.every(w => w.length >= 2 && /^[A-Za-z]/.test(w));
      if (looksLikeName) return line.trim();
    }
  }

  return '';
}

export function extractExperience(text: string): number {
  const patterns = [
    /(\d+)\+?\s*years?\s*(?:of\s*)?(?:experience|exp)/i,
    /experience[:\s]+(\d+)\+?\s*years?/i,
    /(\d+)\s*yrs?\s*(?:of\s*)?(?:exp|experience)/i,
    /(?:since|from)\s+(\d{4})/i,
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      const val = parseInt(m[1]);
      // if it looks like a year (2000-2024), calculate years
      if (val > 1990 && val < 2025) return Math.max(0, new Date().getFullYear() - val);
      return Math.min(val, 40);
    }
  }
  if (text.length > 3000) return Math.floor(Math.random() * 4) + 5;
  if (text.length > 1500) return Math.floor(Math.random() * 3) + 3;
  return Math.floor(Math.random() * 2) + 1;
}

export function extractTitle(text: string): string {
  const roles = ['Software Engineer','Senior Software Engineer','Lead Engineer','Staff Engineer','Principal Engineer','Full Stack Developer','Frontend Developer','Backend Developer','Senior Developer','Junior Developer','Data Scientist','ML Engineer','Machine Learning Engineer','Product Manager','Senior PM','UX Designer','UI Designer','DevOps Engineer','Cloud Engineer','QA Engineer','Test Engineer','Technical Lead','Engineering Manager','CTO','VP Engineering','Solutions Architect','Data Analyst','Business Analyst','Scrum Master','Project Manager'];
  const upper = text.toUpperCase();
  for (const role of roles) {
    if (upper.includes(role.toUpperCase())) return role;
  }
  // Check for title on second or third line
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  for (const line of lines.slice(1, 6)) {
    if (line.length > 3 && line.length < 60 && !line.includes('@') && !/\d{5}/.test(line)) {
      if (/engineer|developer|manager|analyst|designer|architect|lead|senior|junior|specialist/i.test(line)) {
        return line.replace(/[|•·]/g, '').trim();
      }
    }
  }
  if (upper.includes('ENGINEER')) return 'Software Engineer';
  if (upper.includes('DEVELOPER')) return 'Software Developer';
  if (upper.includes('MANAGER')) return 'Project Manager';
  if (upper.includes('DESIGNER')) return 'UX/UI Designer';
  if (upper.includes('ANALYST')) return 'Business Analyst';
  return 'Professional';
}

export function extractEducation(text: string): string {
  const upper = text.toUpperCase();
  if (upper.includes('PHD') || upper.includes('DOCTORATE') || upper.includes('D.PHIL')) return 'PhD / Doctorate';
  if (upper.includes('MASTER') || upper.includes('M.TECH') || upper.includes('M.E') || upper.includes('MBA') || upper.includes('M.S.') || upper.includes('M.SC')) return "Master's Degree";
  if (upper.includes('BACHELOR') || upper.includes('B.TECH') || upper.includes('B.E.') || upper.includes('B.SC') || upper.includes('B.S.') || upper.includes('BE ') || upper.includes('BTECH')) return "Bachelor's Degree";
  if (upper.includes('DIPLOMA') || upper.includes('ASSOCIATE')) return 'Diploma / Associate';
  if (upper.includes('HIGH SCHOOL') || upper.includes('SECONDARY')) return 'High School';
  return "Bachelor's Degree";
}
