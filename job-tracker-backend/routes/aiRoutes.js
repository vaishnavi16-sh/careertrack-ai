const express = require('express');
const { GoogleGenAI, Type } = require('@google/genai');

const router = express.Router();

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
// If the configured model is unavailable, fall back through these in order.
const FALLBACK_MODELS = ['gemini-3.1-flash-lite'];
const SUPPORTED_RESUME_TYPES = ['application/pdf', 'text/plain'];

let client;
function getClient() {
    if (!client) {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is not set in the environment');
        }
        client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return client;
}

function modelChain() {
    return [...new Set([MODEL, ...FALLBACK_MODELS])];
}

// Pull the upstream HTTP status out of whatever shape the SDK error takes.
function upstreamStatus(err) {
    return err?.status ?? err?.code ?? err?.error?.code ?? err?.response?.status ?? 'unknown';
}

// 503 UNAVAILABLE, 404 NOT_FOUND, or 429 mean this model can't serve the request,
// so move on to the next model in the fallback chain instead of failing outright.
function shouldFallback(err) {
    const status = Number(upstreamStatus(err));
    if (status === 503 || status === 404 || status === 429) return true;
    return /UNAVAILABLE|NOT_FOUND|RESOURCE_EXHAUSTED|503|404|429/i.test(err?.message || '');
}

// Gemini returns 503 UNAVAILABLE ("high demand" / "overloaded") when no model
// can serve the request right now. Callers answer with a labelled placeholder.
function isCapacityError(err) {
    const status = Number(upstreamStatus(err));
    if (status === 503) return true;
    return /UNAVAILABLE|overload|high demand|503/i.test(err?.message || '');
}

// Try the configured model first, then each fallback model, before giving up.
async function generateContent(params) {
    const ai = getClient();
    let lastError;

    for (const model of modelChain()) {
        try {
            return await ai.models.generateContent({ ...params, model });
        } catch (err) {
            lastError = err;
            console.error(
                `Gemini generateContent failed [model=${model}] status=${upstreamStatus(err)}: ${err?.message || err}`
            );
            if (!shouldFallback(err)) throw err;
        }
    }

    throw lastError;
}

function parseJson(response) {
    const text = response.text;
    if (!text) throw new Error('The AI returned an empty response');
    try {
        return JSON.parse(text);
    } catch {
        throw new Error('The AI returned a malformed response');
    }
}

function sendError(res, err) {
    const message = err?.message || 'AI request failed';
    console.error('AI route error:', message);

    if (/UNAVAILABLE|overload|503/i.test(message)) {
        return res.status(503).json({ message: 'The AI model is busy right now. Please try again in a moment.' });
    }
    if (/RESOURCE_EXHAUSTED|quota|429/i.test(message)) {
        return res.status(429).json({ message: 'AI usage limit reached. Please try again later.' });
    }
    if (/API key|UNAUTHENTICATED|PERMISSION_DENIED|401|403/i.test(message)) {
        return res.status(401).json({ message: 'AI authentication failed. Please check GEMINI_API_KEY.' });
    }
    return res.status(500).json({ message: 'Failed to generate an AI response. Please try again.' });
}

// Labelled placeholders returned with HTTP 200 when every model is overloaded.
// They match each endpoint's normal response schema (plus a fallback flag) and
// are populated from the request input so the frontend still shows useful data.
const CAPACITY_NOTICE = 'Live Gemini capacity is temporarily busy. Showing a placeholder result — please retry shortly.';

const SKILL_POOL = [
    'JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'Next.js',
    'Node.js', 'Python', 'Java', 'Go', 'Rust', 'C#', 'PHP', 'Ruby',
    'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'GraphQL', 'REST',
    'Microservices', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
    'CI/CD', 'Terraform', 'System design', 'Testing', 'Agile',
    'Mentoring', 'Leadership', 'Figma', 'Tailwind CSS', 'Accessibility',
    'Performance', 'Data modeling',
];

// Used when the submitted text yields no detectable skills, so the fallback
// never renders empty counts.
const DEFAULT_MATCHING_SKILLS = ['Communication', 'Problem solving', 'Team collaboration'];
const DEFAULT_MISSING_SKILLS = ['System design', 'Automated testing', 'CI/CD pipelines'];

// Find which known skills appear as whole words in the given text.
function findSkills(text) {
    const source = String(text || '').toLowerCase();
    return SKILL_POOL.filter((skill) => {
        const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(source);
    });
}

function buildResumeMatchFallback({ jobDescription, resumeText }) {
    const required = findSkills(jobDescription);
    const resumeLower = String(resumeText || '').toLowerCase();

    let matchingSkills;
    let missingSkills;
    if (resumeLower) {
        // Plain-text resume: split the job's skills by what the resume mentions.
        matchingSkills = required.filter((s) => resumeLower.includes(s.toLowerCase()));
        missingSkills = required.filter((s) => !resumeLower.includes(s.toLowerCase()));
    } else {
        // Unreadable resume (e.g. PDF upload): split the detected skills evenly.
        const half = Math.ceil(required.length / 2);
        matchingSkills = required.slice(0, half);
        missingSkills = required.slice(half);
    }

    if (matchingSkills.length === 0) {
        matchingSkills = DEFAULT_MATCHING_SKILLS;
    }
    if (missingSkills.length === 0) {
        missingSkills = DEFAULT_MISSING_SKILLS.filter((s) => !matchingSkills.includes(s));
    }

    let matchScore = 82;
    if (required.length && resumeLower) {
        matchScore = Math.round((matchingSkills.length / required.length) * 100);
    } else if (required.length) {
        matchScore = 60 + matchingSkills.length * 5;
    }
    matchScore = Math.min(95, Math.max(40, matchScore));

    const suggestions = [];
    if (missingSkills.length) {
        suggestions.push(
            `Add concrete examples of ${missingSkills.slice(0, 3).join(', ')} — these appear in the job description but not clearly in your resume.`
        );
    }
    suggestions.push(
        `Move your ${matchingSkills.slice(0, 3).join(', ')} experience to the top of your resume so it is seen immediately.`
    );
    suggestions.push('Quantify key achievements with metrics (scale, impact, or time saved) to strengthen each bullet.');
    suggestions.push("Mirror the job description's keywords in your summary and bullets to improve keyword matching.");

    return {
        matchScore,
        matchingSkills,
        missingSkills,
        suggestions,
        fallback: true,
        notice: CAPACITY_NOTICE,
    };
}

function buildInterviewQuestionsFallback({ role, company, level }) {
    const companyName = String(company || '').trim() || 'the company';
    const levelName = String(level || 'Mid').trim() || 'Mid';
    const roleInput = String(role || '').trim();
    const roleName = roleInput || 'this role';
    // Avoid "Senior Senior Frontend Engineer" when the role already states the level.
    const roleWithLevel =
        roleInput && !roleName.toLowerCase().includes(levelName.toLowerCase())
            ? `${levelName} ${roleName}`
            : roleName;

    return {
        categories: [
            {
                category: 'Technical',
                questions: [
                    `Walk us through a technically challenging project you owned as a ${roleWithLevel}, and how you measured its success.`,
                    `How would you design and review a ${roleName} system at ${companyName}'s scale while balancing performance and maintainability?`,
                    `Describe your approach to debugging a production issue in a ${roleName} codebase under time pressure.`,
                    `Which tools, frameworks, and languages do you rely on most in ${roleName} work, and why?`,
                ],
            },
            {
                category: 'Behavioral',
                questions: [
                    `Tell us about a time you disagreed with a teammate at ${companyName}. How did you resolve it?`,
                    `Describe a situation where you delivered a ${levelName}-level project under a tight deadline.`,
                    'How do you prioritise competing requests from product, design, and engineering?',
                    'Give an example of feedback that changed how you work.',
                ],
            },
            {
                category: 'Role & Company',
                questions: [
                    `Why ${companyName}, and what draws you to this ${roleWithLevel} position?`,
                    `How would you measure success in your first 90 days as a ${roleName}?`,
                    `What part of ${companyName}'s product or mission excites you most, and how would you contribute?`,
                    `Where do you want to grow next as a ${roleWithLevel}?`,
                ],
            },
        ],
        fallback: true,
        notice: CAPACITY_NOTICE,
    };
}

// ---------- Resume <-> Job match ----------

const matchSchema = {
    type: Type.OBJECT,
    properties: {
        matchScore: { type: Type.INTEGER, description: 'Overall fit score from 0 to 100' },
        matchingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: ['matchScore', 'matchingSkills', 'missingSkills', 'suggestions'],
};

function buildMatchPrompt(jobDescription, { hasTextResume, hasFileResume }) {
    return [
        'You are an expert technical recruiter and career coach.',
        "Compare the candidate's resume against the job description and return a strictly valid JSON object.",
        'Rules:',
        '- matchScore: an integer from 0 to 100, your honest overall fit estimate.',
        '- matchingSkills: concise bullet points of resume skills/experience that match the job.',
        '- missingSkills: requirements from the job that are not evidenced in the resume.',
        '- suggestions: specific, actionable advice to improve this application.',
        '- Base everything only on the provided resume and job description; never invent experience.',
        hasFileResume ? "The candidate's resume is attached as a PDF file." : '',
        hasTextResume ? "The candidate's resume is provided as text below." : '',
        '',
        'JOB DESCRIPTION:',
        '"""',
        jobDescription.trim(),
        '"""',
    ]
        .filter(Boolean)
        .join('\n');
}

router.post('/resume-match', async (req, res) => {
    const { jobDescription, resumeText, file } = req.body || {};

    if (!jobDescription || !jobDescription.trim()) {
        return res.status(400).json({ message: 'A job description is required.' });
    }

    const hasTextResume = Boolean(resumeText && resumeText.trim());
    const hasFileResume = Boolean(file && file.data && file.mimeType);

    if (!hasTextResume && !hasFileResume) {
        return res.status(400).json({ message: 'Please upload your resume (PDF or TXT) to analyze the match.' });
    }
    if (hasFileResume && !SUPPORTED_RESUME_TYPES.includes(file.mimeType)) {
        return res.status(400).json({ message: 'Unsupported resume format. Please upload a PDF or TXT file.' });
    }

    const parts = [{ text: buildMatchPrompt(jobDescription, { hasTextResume, hasFileResume }) }];
    if (hasFileResume) {
        parts.push({ inlineData: { mimeType: file.mimeType, data: file.data } });
    }
    if (hasTextResume) {
        parts.push({ text: `CANDIDATE RESUME:\n${resumeText}` });
    }

    try {
        const response = await generateContent({
            contents: [{ role: 'user', parts }],
            config: { responseMimeType: 'application/json', responseSchema: matchSchema },
        });
        res.json(parseJson(response));
    } catch (err) {
        if (isCapacityError(err)) {
            console.error('AI resume-match: all models busy, returning fallback result.');
            return res.status(200).json(buildResumeMatchFallback({ jobDescription, resumeText }));
        }
        sendError(res, err);
    }
});

// ---------- Interview question generator ----------

const questionsSchema = {
    type: Type.OBJECT,
    properties: {
        categories: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    category: { type: Type.STRING },
                    questions: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['category', 'questions'],
            },
        },
    },
    required: ['categories'],
};

router.post('/interview-questions', async (req, res) => {
    const { role, company, level } = req.body || {};

    if (!role || !role.trim() || !company || !company.trim()) {
        return res.status(400).json({ message: 'Both a role and a company are required.' });
    }

    const prompt = [
        'You are an expert interview coach.',
        `Generate realistic interview questions for a ${level || 'Mid'}-level ${role.trim()} position at ${company.trim()}.`,
        'Return a strictly valid JSON object with a "categories" array of exactly 3 categories:',
        '"Technical", "Behavioral", and one domain-specific category named after the company\'s industry.',
        'Provide 4-5 specific, non-generic questions per category, tailored to the role, seniority level, and company.',
    ].join('\n');

    try {
        const response = await generateContent({
            contents: prompt,
            config: { responseMimeType: 'application/json', responseSchema: questionsSchema },
        });
        res.json(parseJson(response));
    } catch (err) {
        if (isCapacityError(err)) {
            console.error('AI interview-questions: all models busy, returning fallback result.');
            return res.status(200).json(buildInterviewQuestionsFallback({ role, company, level }));
        }
        sendError(res, err);
    }
});

module.exports = router;
