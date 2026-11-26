import { authHeaders } from './session';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Backend returns Mongo documents (_id); the UI works with `id`.
function normalizeJob(job) {
  return {
    id: job._id,
    company: job.company || '',
    jobRole: job.jobRole || '',
    applicationDate: job.applicationDate || '',
    status: job.status || 'Applied',
    jobType: job.jobType || '',
    location: job.location || '',
    salaryRange: job.salaryRange || '',
    description: job.description || '',
    notes: job.notes || '',
    timeline: job.timeline || [],
  };
}

async function request(path, { headers, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    // Attach the bearer token so the backend scopes results to the logged-in user.
    headers: { 'Content-Type': 'application/json', ...authHeaders(), ...headers },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
}

export async function getJobs() {
  const jobs = await request('/jobs');
  return jobs.map(normalizeJob);
}

export async function createJob(job) {
  const created = await request('/jobs', {
    method: 'POST',
    body: JSON.stringify(job),
  });
  return normalizeJob(created);
}

export async function updateJob(id, updates) {
  const updated = await request(`/jobs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
  return normalizeJob(updated);
}

export async function deleteJob(id) {
  return request(`/jobs/${id}`, { method: 'DELETE' });
}
