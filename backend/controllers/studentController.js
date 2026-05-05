const db = require('../config/db');

exports.getAvailableQuizzes = async (req, res) => {
    try {
        // Simple implementation: return all quizzes. 
        // We could also filter out quizzes the student has already taken.
        const [quizzes] = await db.execute('SELECT q.*, u.name as creator_name FROM quiz q JOIN users u ON q.created_by = u.user_id');
        res.json(quizzes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching quizzes' });
    }
};

exports.submitQuiz = async (req, res) => {
    const { quizId, answers } = req.body; // answers is an array: [{q_id: 1, selected_option: 'A'}, ...]
    const studentId = req.user.id;

    try {
        let totalScore = 0;

        // Start transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Fetch all correct answers and marks for this quiz
            const [correctAnswers] = await connection.execute(
                `SELECT qa.q_id, qa.correct_option, q.marks 
                 FROM question_answers qa 
                 JOIN questions q ON qa.q_id = q.q_id 
                 WHERE q.quiz_id = ?`,
                [quizId]
            );

            // Create a map for easy lookup
            const answerMap = {};
            correctAnswers.forEach(ans => {
                answerMap[ans.q_id] = { correct: ans.correct_option, marks: ans.marks };
            });

            // Calculate score
            answers.forEach(studentAns => {
                const correctData = answerMap[studentAns.q_id];
                if (correctData && correctData.correct === studentAns.selected_option) {
                    totalScore += correctData.marks;
                }
            });

            // Save result
            const [result] = await connection.execute(
                'INSERT INTO results (student_id, quiz_id, score) VALUES (?, ?, ?)',
                [studentId, quizId, totalScore]
            );

            await connection.commit();
            res.json({ message: 'Quiz submitted successfully', score: totalScore, resultId: result.insertId });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while submitting quiz' });
    }
};

exports.getStudentResults = async (req, res) => {
    const { studentId } = req.params;

    // Ensure student is requesting their own results or it's a teacher
    if (req.user.role === 'student' && req.user.id !== parseInt(studentId)) {
        return res.status(403).json({ message: 'Unauthorized access to results' });
    }

    try {
        const [results] = await db.execute(
            `SELECT r.*, q.title, q.duration 
             FROM results r 
             JOIN quiz q ON r.quiz_id = q.quiz_id 
             WHERE r.student_id = ?
             ORDER BY r.date DESC`,
            [studentId]
        );
        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching results' });
    }
};
