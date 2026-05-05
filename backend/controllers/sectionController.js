const db = require('../config/db');

exports.createSection = async (req, res) => {
    const { quizId, sectionName, marksPerQuestion } = req.body;

    try {
        // Verify quiz exists and belongs to teacher
        const [quizzes] = await db.execute('SELECT * FROM quiz WHERE quiz_id = ? AND created_by = ?', [quizId, req.user.id]);
        if (quizzes.length === 0) {
            return res.status(404).json({ message: 'Quiz not found or unauthorized' });
        }

        const [result] = await db.execute(
            'INSERT INTO quiz_sections (quiz_id, section_name, marks_per_question) VALUES (?, ?, ?)',
            [quizId, sectionName, marksPerQuestion || 1]
        );
        res.status(201).json({ message: 'Section created successfully', sectionId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while creating section' });
    }
};

exports.getSectionsByQuizId = async (req, res) => {
    const { quizId } = req.params;

    try {
        const [sections] = await db.execute('SELECT * FROM quiz_sections WHERE quiz_id = ?', [quizId]);
        res.json(sections);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching sections' });
    }
};
