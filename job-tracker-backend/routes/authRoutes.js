const express = require('express');
const User = require('../models/User');
const Job = require('../models/Job');
const requireAuth = require('../middleware/auth');
const { hashPassword, verifyPassword, signToken, publicUser } = require('../utils/auth');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO = {
    name: 'Alex Johnson',
    email: 'demo@careertrack.ai',
    password: 'demo1234',
};

// A few starter applications so the demo account is useful the moment you log in.
const DEMO_JOBS = [
    {
        company: 'Stripe',
        jobRole: 'Senior Frontend Engineer',
        applicationDate: '2026-10-02',
        status: 'Interviewing',
        jobType: 'Full-time',
        location: 'Remote (US)',
        salaryRange: '$160k - $190k',
        description: 'Building payment infrastructure on the Stripe Connect team.',
        notes: 'Recruiter call went well; technical screen scheduled.',
        timeline: [
            { date: '2026-10-02', event: 'Application submitted', description: 'Applied via careers page.' },
            { date: '2026-10-08', event: 'Recruiter screen', description: '30 min intro call.' },
        ],
    },
    {
        company: 'Vercel',
        jobRole: 'Frontend Engineer',
        applicationDate: '2026-10-15',
        status: 'Applied',
        jobType: 'Full-time',
        location: 'Remote',
        salaryRange: '$140k - $170k',
        description: 'Work on the Next.js and dashboard experience.',
        notes: 'Referred by a former teammate.',
        timeline: [{ date: '2026-10-15', event: 'Application submitted', description: 'Referred application.' }],
    },
    {
        company: 'Linear',
        jobRole: 'Product Engineer',
        applicationDate: '2026-09-20',
        status: 'Offer',
        jobType: 'Full-time',
        location: 'Remote',
        salaryRange: '$150k - $180k',
        description: 'Design and ship product features end-to-end.',
        notes: 'Verbal offer received — reviewing equity.',
        timeline: [
            { date: '2026-09-20', event: 'Application submitted', description: '' },
            { date: '2026-10-05', event: 'Onsite', description: 'Four rounds completed.' },
            { date: '2026-10-12', event: 'Offer extended', description: 'Verbal offer.' },
        ],
    },
    {
        company: 'Notion',
        jobRole: 'Software Engineer, Frontend',
        applicationDate: '2026-09-05',
        status: 'Rejected',
        jobType: 'Full-time',
        location: 'San Francisco, CA',
        salaryRange: '$150k - $180k',
        description: 'Frontend platform work for the Notion editor.',
        notes: 'Rejected after the take-home.',
        timeline: [{ date: '2026-09-05', event: 'Application submitted', description: '' }],
    },
];

function validateCredentials(body = {}) {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!EMAIL_RE.test(email)) return { error: 'Please enter a valid email address.' };
    if (password.length < 8) return { error: 'Password must be at least 8 characters long.' };

    return { email, password };
}

async function ensureDemoData(user) {
    const count = await Job.countDocuments({ user: user._id });
    if (count > 0) return;
    await Job.insertMany(DEMO_JOBS.map((job) => ({ ...job, user: user._id })));
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const name = String(req.body?.name || '').trim();
        const { email, password, error } = validateCredentials(req.body);
        if (error) return res.status(400).json({ message: error });
        if (!name) return res.status(400).json({ message: 'Please enter your name.' });

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(409).json({ message: 'An account with this email already exists.' });
        }

        const user = await User.create({
            name,
            email,
            passwordHash: await hashPassword(password),
        });

        res.status(201).json({ token: signToken(user), user: publicUser(user) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password, error } = validateCredentials(req.body);
        if (error) return res.status(400).json({ message: error });

        const user = await User.findOne({ email });
        if (!user || !(await verifyPassword(password, user.passwordHash))) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        res.json({ token: signToken(user), user: publicUser(user) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/auth/demo — one-click login as Alex Johnson (no signup required).
router.post('/demo', async (req, res) => {
    try {
        let user = await User.findOne({ email: DEMO.email });
        if (!user) {
            user = await User.create({
                name: DEMO.name,
                email: DEMO.email,
                passwordHash: await hashPassword(DEMO.password),
                isDemo: true,
            });
        }

        await ensureDemoData(user);

        res.json({ token: signToken(user), user: publicUser(user) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/auth/me — resolve the current user from the token.
router.get('/me', requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found.' });
        res.json({ user: publicUser(user) });
    } catch {
        res.status(500).json({ message: 'Could not load your profile.' });
    }
});

module.exports = router;
