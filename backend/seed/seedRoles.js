const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Role = require('../models/Role');

dotenv.config();

const roles = [
    { name: 'Super Admin', description: 'Full access to all company settings and modules.' },
    { name: 'Admin', description: 'Manage users, payroll, and company resources.' },
    { name: 'HR', description: 'Manage hiring, onboarding, and attendance.' },
    { name: 'Manager', description: 'View team analytics, approve leaves, and track performance.' },
    { name: 'Employee', description: 'Personal workspace, attendance, and leave requests.' },
];

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        await Role.deleteMany();
        await Role.insertMany(roles);
        console.log('Roles seeded successfully');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seed();
