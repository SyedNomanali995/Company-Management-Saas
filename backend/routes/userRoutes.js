const express = require('express');
const {
    getCurrentUser,
    getUsers,
    getUserById,
    getUserStats,
    updateUser,
    inviteUser,
    sendUserMessage,
} = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/me', protect, getCurrentUser);
router.get('/stats', protect, authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), getUserStats);
router.post('/invite', protect, authorizeRoles('Super Admin', 'Admin', 'HR'), inviteUser);
router.get('/', protect, authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), getUsers);
router.get('/:id', protect, authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), getUserById);
router.put('/:id', protect, authorizeRoles('Super Admin', 'Admin', 'HR'), updateUser);
router.post('/:id/message', protect, authorizeRoles('Super Admin', 'Admin', 'HR', 'Manager'), sendUserMessage);

module.exports = router;
