const express = require('express');
const {
    createAttendance,
    getAttendanceLogs,
    getAttendanceSummary,
    updateAttendance,
    deleteAttendance,
    sendAttendanceSummary,
} = require('../controllers/attendanceController');
const {
    getLeaveRequests,
    createLeaveRequest,
    updateLeaveRequest,
} = require('../controllers/leaveController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');
const { validateAttendanceCreate, validateAttendanceQuery } = require('../validators/attendanceValidators');

const router = express.Router();

router.use(protect);

router.post('/', validateAttendanceCreate, createAttendance);
router.get('/logs', validateAttendanceQuery, getAttendanceLogs);
router.get('/summary', validateAttendanceQuery, getAttendanceSummary);
router.post('/summary/send', sendAttendanceSummary);
router.get('/leaves', getLeaveRequests);
router.post('/leaves', createLeaveRequest);
router.put('/leaves/:id', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), updateLeaveRequest);
router.put('/:id', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), validateAttendanceCreate, updateAttendance);
router.delete('/:id', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), deleteAttendance);

module.exports = router;
