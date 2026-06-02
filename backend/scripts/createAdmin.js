const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const dotenv = require('dotenv');

dotenv.config({ path: require('path').resolve(__dirname, '../.env') });

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('Connected to MongoDB');

        const email = 'admin@local.test';
        const existing = await User.findOne({ email });
        if (existing) {
            console.log('Admin user already exists:', existing.email);
            process.exit(0);
        }

        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash('Password123!', salt);

        const user = await User.create({ fullName: 'Dev Admin', email, password: hashed, role: 'Admin', emailVerified: true });
        console.log('Created admin user:', user.email);
        process.exit(0);
    } catch (err) {
        console.error('Failed to create admin:', err.message);
        process.exit(1);
    }
}

createAdmin();
