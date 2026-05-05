const db = require('../config/db');

exports.getAllResults = async (req, res) => {
    try {
        // Teacher can see all results for their quizzes
        const [results] = await db.execute(
            `SELECT r.*, u.name as student_name, q.title as quiz_title 
             FROM results r 
             JOIN users u ON r.student_id = u.user_id 
             JOIN quiz q ON r.quiz_id = q.quiz_id 
             WHERE q.created_by = ?
             ORDER BY r.date DESC`,
            [req.user.id]
        );
        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching results' });
    }
};

exports.getResultsByQuizId = async (req, res) => {
    const { quizId } = req.params;

    try {
        const [results] = await db.execute(
            `SELECT r.*, u.name as student_name 
             FROM results r 
             JOIN users u ON r.student_id = u.user_id 
             JOIN quiz q ON r.quiz_id = q.quiz_id 
             WHERE r.quiz_id = ? AND q.created_by = ?
             ORDER BY r.score DESC`,
            [quizId, req.user.id]
        );
        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching quiz results' });
    }
};
