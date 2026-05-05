const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const { verifyToken, authorizeTeacher } = require('../middlewares/authMiddleware');

// /api/quiz

router.use(verifyToken);

router.post('/create', authorizeTeacher, quizController.createQuiz);
router.get('/all', quizController.getAllQuizzes); // Both teacher and student can view quizzes
router.get('/:id', quizController.getQuizById);
router.put('/:id', authorizeTeacher, quizController.updateQuiz);
router.delete('/:id', authorizeTeacher, quizController.deleteQuiz);

module.exports = router;
