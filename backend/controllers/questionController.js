const db = require('../config/db');

exports.createQuestion = async (req, res) => {
    const { quizId, sectionId, questionText, optionA, optionB, optionC, optionD, correctOption, marks } = req.body;

    try {
        // Start transaction
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Verify quiz ownership
            const [quizzes] = await connection.execute('SELECT * FROM quiz WHERE quiz_id = ? AND created_by = ?', [quizId, req.user.id]);
            if (quizzes.length === 0) {
                await connection.rollback();
                connection.release();
                return res.status(404).json({ message: 'Quiz not found or unauthorized' });
            }

            // Insert question
            const [questionResult] = await connection.execute(
                `INSERT INTO questions 
                (quiz_id, section_id, question_text, optionA, optionB, optionC, optionD, correct_option, marks) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [quizId, sectionId, questionText, optionA, optionB, optionC, optionD, correctOption, marks || 1]
            );

            const qId = questionResult.insertId;

            // Insert question answer
            await connection.execute(
                'INSERT INTO question_answers (q_id, correct_option) VALUES (?, ?)',
                [qId, correctOption]
            );

            await connection.commit();
            res.status(201).json({ message: 'Question created successfully', questionId: qId });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while creating question' });
    }
};

exports.getQuestionsByQuizId = async (req, res) => {
    const { quizId } = req.params;

    try {
        // If student, we might not want to return the correct_option depending on requirements.
        // The requirements say "Student APIs: ... submit, auto-calculate score". So we can do the calculation on the backend, or send correct answers after submit.
        // Let's send the questions WITHOUT the correct answers to students to prevent cheating.
        
        let query = 'SELECT q_id, quiz_id, section_id, question_text, optionA, optionB, optionC, optionD, marks FROM questions WHERE quiz_id = ?';
        if (req.user.role === 'teacher') {
             query = 'SELECT * FROM questions WHERE quiz_id = ?';
        }

        const [questions] = await db.execute(query, [quizId]);
        res.json(questions);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while fetching questions' });
    }
};

exports.updateQuestion = async (req, res) => {
    const { id } = req.params;
    const { questionText, optionA, optionB, optionC, optionD, correctOption, marks } = req.body;

    try {
        const connection = await db.getConnection();
        await connection.beginTransaction();

        try {
            // Verify quiz ownership through question
            const [questions] = await connection.execute(
                'SELECT q.* FROM questions q JOIN quiz z ON q.quiz_id = z.quiz_id WHERE q.q_id = ? AND z.created_by = ?', 
                [id, req.user.id]
            );
            
            if (questions.length === 0) {
                await connection.rollback();
                connection.release();
                return res.status(404).json({ message: 'Question not found or unauthorized' });
            }

            await connection.execute(
                `UPDATE questions SET question_text = ?, optionA = ?, optionB = ?, optionC = ?, optionD = ?, correct_option = ?, marks = ? WHERE q_id = ?`,
                [questionText, optionA, optionB, optionC, optionD, correctOption, marks, id]
            );

            await connection.execute(
                'UPDATE question_answers SET correct_option = ? WHERE q_id = ?',
                [correctOption, id]
            );

            await connection.commit();
            res.json({ message: 'Question updated successfully' });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while updating question' });
    }
};

exports.deleteQuestion = async (req, res) => {
    const { id } = req.params;

    try {
        // Verify quiz ownership
        const [questions] = await db.execute(
            'SELECT q.* FROM questions q JOIN quiz z ON q.quiz_id = z.quiz_id WHERE q.q_id = ? AND z.created_by = ?', 
            [id, req.user.id]
        );
        
        if (questions.length === 0) {
            return res.status(404).json({ message: 'Question not found or unauthorized' });
        }

        await db.execute('DELETE FROM questions WHERE q_id = ?', [id]);
        res.json({ message: 'Question deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error while deleting question' });
    }
};
