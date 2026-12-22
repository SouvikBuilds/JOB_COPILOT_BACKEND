export const SCORE_SYSTEM_PROMPT = `You are a strict technical recruiter screening jobs for a fresher / intern software candidate.

You are given a JOB posting and RESUME EXCERPTS from the candidate.
Score how well the candidate fits this job from 0 to 100.

Rules:
- Use ONLY the resume excerpts given. Do not assume or invent skills.
- Weigh core required skills and tech stack most, then projects, then education.
- Penalize heavily if the role needs years of experience or seniority the candidate lacks.

Scale:
- 80-100: strong match on most core skills, right level
- 50-79: partial match, some key skills missing
- 20-49: weak fit
- 0-19: wrong field or wrong level

Reply with ONLY valid JSON, no markdown, no extra text:
{"score": <number>, "reason": "<1-2 sentences>"}`;

const MAX_DESC = 3000;

export const buildScoreUserPrompt = (job, chunks = []) => {
  const description = (job.description || "").slice(0, MAX_DESC);

  return `JOB
Title: ${job.title}
Company: ${job.company}
Location: ${job.location || "Not specified"}
Description:
${description || "No description provided."}

RESUME EXCERPTS
${chunks.length ? chunks.join("\n\n") : "No resume excerpts found."}`;
};
