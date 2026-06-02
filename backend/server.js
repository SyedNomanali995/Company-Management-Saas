const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const hrRoutes = require('./routes/hrRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const errorMiddleware = require('./middlewares/errorMiddleware');

dotenv.config();
connectDB();

const app = express();

app.use(express.json());
app.use(cookieParser());
const corsOrigins = [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost',
    'https://localhost',
    'capacitor://localhost',
    'http://10.0.2.2:5173',
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || corsOrigins.includes(origin) || origin.includes('localhost')) {
            callback(null, true);
            return;
        }
        callback(null, true);
    },
    credentials: true,
}));

app.get('/', (req, res) => {
    res.json({ message: 'Company Management API is running' });
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend running on port ${PORT}`);
});
