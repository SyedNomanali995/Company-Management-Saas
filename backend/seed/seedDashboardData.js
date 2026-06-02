const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const Project = require('../models/Project');
const CalendarEvent = require('../models/CalendarEvent');
const LeaveRequest = require('../models/LeaveRequest');
const Attendance = require('../models/Attendance');

dotenv.config();

const seedDashboardData = async () => {
    await connectDB();

    const users = await User.find().limit(5);
    if (users.length === 0) {
        console.log('No users found. Register an admin user first, then run this seed.');
        process.exit(1);
    }

    await Promise.all([
        Activity.deleteMany({}),
        Notification.deleteMany({}),
        Project.deleteMany({}),
        CalendarEvent.deleteMany({}),
        LeaveRequest.deleteMany({}),
    ]);

    await Activity.insertMany([
        { title: 'Attendance review completed', description: 'Updated attendance status for teams.', type: 'attendance' },
        { title: 'New employee added', description: 'HR created employee profile.', type: 'hr' },
        { title: 'Payroll generated', description: 'Monthly payroll report prepared.', type: 'payroll' },
        { title: 'Leave request approved', description: 'Annual leave approved for team member.', type: 'leave' },
    ]);

    await Notification.insertMany([
        { title: 'Server health check passed', description: 'Backend API response time is stable.' },
        { title: 'New candidate submitted', description: 'A candidate applied for the UX Designer role.' },
        { title: 'Attendance alert', description: 'Over 10% of the team marked late today.' },
        { title: 'Payroll reminder', description: 'Payroll run scheduled for tomorrow.' },
    ]);

    const now = new Date();
    await Project.insertMany([
        { name: 'Employee Self-Service', status: 'In Progress', dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14), progress: 70 },
        { name: 'Recruitment Portal', status: 'Review', dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 22), progress: 85 },
        { name: 'Payroll Automation', status: 'Planning', dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30), progress: 40 },
    ]);

    await CalendarEvent.insertMany([
        { title: 'Team standup', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), time: '09:30 AM', type: 'Meeting' },
        { title: 'HR onboarding session', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2), time: '11:00 AM', type: 'Training' },
        { title: 'Payroll review', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3), time: '02:00 PM', type: 'Finance' },
        { title: 'Weekly retrospective', date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5), time: '03:00 PM', type: 'Workshop' },
    ]);

    if (users.length >= 2) {
        await LeaveRequest.insertMany([
            { employee: users[1]._id, type: 'Annual Leave', startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 10), endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14), status: 'approved' },
            { employee: users[1]._id, type: 'Sick Leave', startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5), endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7), status: 'pending' },
            { employee: users[0]._id, type: 'Work From Home', startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 8), endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 8), status: 'approved' },
        ]);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i += 1) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        for (const user of users.slice(0, 3)) {
            const statuses = ['Present', 'Present', 'Late', 'Absent', 'On Leave'];
            await Attendance.findOneAndUpdate(
                { employee: user._id, date },
                {
                    employee: user._id,
                    date,
                    status: statuses[Math.floor(Math.random() * statuses.length)],
                    locationType: 'Office',
                },
                { upsert: true, new: true },
            );
        }
    }

    console.log('Dashboard seed data created successfully.');
    process.exit(0);
};

seedDashboardData().catch((error) => {
    console.error('Seed failed:', error.message);
    process.exit(1);
});
