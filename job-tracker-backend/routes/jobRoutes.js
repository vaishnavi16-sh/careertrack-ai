const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const requireAuth = require('../middleware/auth');

const FIELDS = [
    'company',
    'jobRole',
    'applicationDate',
    'status',
    'jobType',
    'location',
    'salaryRange',
    'description',
    'notes',
    'timeline'
];

// Only keep fields that were actually sent, so partial updates don't wipe data.
const pickFields = (body = {}) => {
    const data = {};
    FIELDS.forEach((field) => {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    });
    return data;
};

// Every job route requires a logged-in user and is scoped to that user's data.
router.use(requireAuth);

// 1. GET ALL JOBS (for the logged-in user)
router.get('/', async (req, res) => {
    try {
        const jobs = await Job.find({ user: req.userId }).sort({ createdAt: -1 });
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// 2. ADD A NEW JOB
router.post('/', async (req, res) => {
    try {
        const newJob = new Job({ ...pickFields(req.body), user: req.userId });
        const savedJob = await newJob.save();
        res.status(201).json(savedJob);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 3. UPDATE A JOB
router.put('/:id', async (req, res) => {
    try {
        const updatedJob = await Job.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            pickFields(req.body),
            { new: true, runValidators: true }
        );
        if (!updatedJob) {
            return res.status(404).json({ message: 'Job Application Not Found' });
        }
        res.json(updatedJob);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// 4. DELETE A JOB
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Job.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!deleted) {
            return res.status(404).json({ message: 'Job Application Not Found' });
        }
        res.json({ message: 'Job Application Deleted Successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
