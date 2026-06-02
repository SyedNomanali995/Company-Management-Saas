const asyncHandler = require('express-async-handler');
const Candidate = require('../models/Candidate');
const Interview = require('../models/Interview');

exports.createCandidate = asyncHandler(async (req, res) => {
    const { fullName, email, phone, position, source, status, stage, notes } = req.body;

    const existing = await Candidate.findOne({ email });
    if (existing) {
        res.status(409);
        throw new Error('Candidate with this email already exists');
    }

    const resumeUrl = req.file ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}` : '';
    const candidate = await Candidate.create({
        fullName,
        email,
        phone,
        position,
        source,
        status,
        stage,
        resumeUrl,
        notes,
        assignedTo: req.user.id,
    });

    res.status(201).json({ candidate });
});

exports.getCandidates = asyncHandler(async (req, res) => {
    const { status, position, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (position) filter.position = position;

    const candidates = await Candidate.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

    const count = await Candidate.countDocuments(filter);

    res.json({ candidates, count, page: Number(page), limit: Number(limit) });
});

exports.getCandidateById = asyncHandler(async (req, res) => {
    const candidate = await Candidate.findById(req.params.id).populate('assignedTo', 'fullName email role');
    if (!candidate) {
        res.status(404);
        throw new Error('Candidate not found');
    }

    res.json({ candidate });
});

exports.updateCandidate = asyncHandler(async (req, res) => {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
        res.status(404);
        throw new Error('Candidate not found');
    }

    Object.assign(candidate, req.body);
    if (req.file) {
        candidate.resumeUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    await candidate.save();
    res.json({ candidate });
});

exports.deleteCandidate = asyncHandler(async (req, res) => {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
        res.status(404);
        throw new Error('Candidate not found');
    }

    await candidate.deleteOne();
    res.json({ message: 'Candidate removed successfully' });
});

exports.scheduleInterview = asyncHandler(async (req, res) => {
    const { candidateId, interviewer, scheduledAt, interviewType, location, notes } = req.body;

    const interview = await Interview.create({
        candidate: candidateId,
        interviewer,
        scheduledAt,
        interviewType,
        location,
        notes,
    });

    res.status(201).json({ interview });
});

exports.getInterviews = asyncHandler(async (req, res) => {
    const interviews = await Interview.find()
        .populate('candidate', 'fullName position')
        .populate('interviewer', 'fullName email')
        .sort({ scheduledAt: 1 });

    res.json({ interviews });
});

exports.exportCandidates = asyncHandler(async (req, res) => {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    const header = 'Name,Email,Phone,Position,Status,Stage,Applied';
    const rows = candidates.map((c) => [
        c.fullName,
        c.email,
        c.phone || '',
        c.position,
        c.status,
        c.stage,
        new Date(c.appliedAt || c.createdAt).toISOString().slice(0, 10),
    ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','));

    const csv = [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=candidates.csv');
    res.send(csv);
});

exports.syncPipeline = asyncHandler(async (req, res) => {
    const count = await Candidate.countDocuments();
    const byStatus = await Candidate.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    res.json({ message: 'Pipeline synced', count, byStatus });
});
