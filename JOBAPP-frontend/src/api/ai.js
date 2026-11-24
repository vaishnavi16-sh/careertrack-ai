const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function post(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
}

// Analyze how well a resume matches a job description.
// Pass either `resumeText` (plain text) or `file` ({ mimeType, data } base64).
export function analyzeResume({ jobDescription, resumeText, file }) {
  return post('/ai/resume-match', { jobDescription, resumeText, file });
}

// Generate tailored interview questions; returns [{ category, questions }].
export async function generateInterviewQuestions({ role, company, level }) {
  const data = await post('/ai/interview-questions', { role, company, level });
  return data?.categories || [];
}
