const express = require('express');
const {
    createCandidate,
    getCandidates,
    getCandidateById,
    updateCandidate,
    deleteCandidate,
    scheduleInterview,
    getInterviews,
    exportCandidates,
    syncPipeline,
} = require('../controllers/hrController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');
const { uploadResume } = require('../utils/fileUpload');
const { validateCandidate, validateInterview } = require('../validators/hrValidators');

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('Super Admin', 'Admin', 'HR'));

router.post('/candidates', uploadResume.single('resume'), validateCandidate, createCandidate);
router.get('/candidates/export', exportCandidates);
router.get('/candidates/sync', syncPipeline);
router.get('/candidates', getCandidates);
router.get('/candidates/:id', getCandidateById);
router.put('/candidates/:id', uploadResume.single('resume'), updateCandidate);
router.delete('/candidates/:id', deleteCandidate);
router.post('/interviews', validateInterview, scheduleInterview);
router.get('/interviews', getInterviews);

module.exports = router;
