const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const { verifyToken, authorizeTeacher } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.post('/create', authorizeTeacher, questionController.createQuestion);
router.get('/:quizId', questionController.getQuestionsByQuizId); // Both can view
router.put('/:id', authorizeTeacher, questionController.updateQuestion);
router.delete('/:id', authorizeTeacher, questionController.deleteQuestion);

module.exports = router;
