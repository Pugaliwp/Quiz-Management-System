const db = require('../config/db');

exports.createQuiz = async (req, res) => {
    const { title, duration } = req.body;
    const created_by = req.user.id;

    try {
        const [result] = await db.execute(
            'INSERT INTO quiz (title, duration, created_by) VALUES (?, ?, ?)',
            [title, duration, created_by]
        );
        res.status(201).json({ message: 'Quiz created successfully', quizId: result.insertId });
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Quiz title already exists' });
        }
        res.status(500).json({ message: 'Server error while creating quiz' });
    }
};

exports.getAllQuizzes = async (req, res) => {
    // If teacher, return their quizzes. If not specified, return all (we'll filter later or let students see all available).
    // Let's assume teacher wants all their quizzes here.
    try {
        let query = 'SELECT q.*, u.name as creator_name FROM quiz q JOIN users u ON q.created_by = u.user_id';
        let params = [];
        
        if (req.user.role === 'teacher') {
            query += ' WHERE q.created_by = ?';
            params.push(req.user.id);
        }

        const [quizzes] = await db.execute(query, params);
        res.json(quizzes);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching quizzes' });
    }
};

exports.getQuizById = async (req, res) => {
    const { id } = req.params;

    try {
        const [quizzes] = await db.execute('SELECT * FROM quiz WHERE quiz_id = ?', [id]);
        if (quizzes.length === 0) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        res.json(quizzes[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching quiz' });
    }
};

exports.updateQuiz = async (req, res) => {
    const { id } = req.params;
    const { title, duration } = req.body;

    try {
        // Check ownership
        const [quizzes] = await db.execute('SELECT * FROM quiz WHERE quiz_id = ? AND created_by = ?', [id, req.user.id]);
        if (quizzes.length === 0) {
            return res.status(404).json({ message: 'Quiz not found or unauthorized' });
        }

        await db.execute('UPDATE quiz SET title = ?, duration = ? WHERE quiz_id = ?', [title, duration, id]);
        res.json({ message: 'Quiz updated successfully' });
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Quiz title already exists' });
        }
        res.status(500).json({ message: 'Server error while updating quiz' });
    }
};

exports.deleteQuiz = async (req, res) => {
    const { id } = req.params;

    try {
        const [result] = await db.execute('DELETE FROM quiz WHERE quiz_id = ? AND created_by = ?', [id, req.user.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Quiz not found or unauthorized' });
        }
        res.json({ message: 'Quiz deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while deleting quiz' });
    }
};
