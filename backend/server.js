require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');
const sectionRoutes = require('./routes/sectionRoutes');
const questionRoutes = require('./routes/questionRoutes');
const studentRoutes = require('./routes/studentRoutes');
const resultRoutes = require('./routes/resultRoutes');
const db = require('./config/db');

app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/section', sectionRoutes);
app.use('/api/question', questionRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/results', resultRoutes);

// Test DB Endpoint
app.get('/api/test-db', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({ success: true, message: 'Database is connected successfully' });
    } catch (err) {
        console.error('Test DB failed:', err);
        res.status(500).json({ success: false, message: 'Database connection failed', error: err.message });
    }
});

// Health Check Endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
