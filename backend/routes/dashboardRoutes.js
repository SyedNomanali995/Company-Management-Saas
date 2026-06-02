const express = require('express');
const {
    getActivities,
    markActivitiesRead,
    getActivityMetrics,
    getNotifications,
    markNotificationsRead,
    clearNotifications,
    getProjects,
    createProject,
    updateProject,
    deleteProject,
    getProjectById,
    getCalendarEvents,
    createCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
    getDashboardOverview,
    getAttendanceTrend,
    getEmployeeTracker,
    generateReport,
} = require('../controllers/dashboardController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/overview', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), getDashboardOverview);
router.get('/attendance-trend', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), getAttendanceTrend);
router.get('/employee-tracker', getEmployeeTracker);
router.get('/report', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), generateReport);
router.get('/activities', getActivities);
router.put('/activities/read', markActivitiesRead);
router.get('/activities/metrics', getActivityMetrics);
router.get('/notifications', getNotifications);
router.put('/notifications/read', markNotificationsRead);
router.delete('/notifications', clearNotifications);
router.get('/projects', getProjects);
router.post('/projects', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), createProject);
router.get('/projects/:id', getProjectById);
router.put('/projects/:id', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), updateProject);
router.delete('/projects/:id', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), deleteProject);
router.get('/calendar/events', getCalendarEvents);
router.post('/calendar/events', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), createCalendarEvent);
router.put('/calendar/events/:id', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), updateCalendarEvent);
router.delete('/calendar/events/:id', authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), deleteCalendarEvent);

module.exports = router;
