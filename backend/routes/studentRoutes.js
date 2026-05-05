const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, authorizeStudent } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.get('/quizzes', authorizeStudent, studentController.getAvailableQuizzes);
router.post('/submit', authorizeStudent, studentController.submitQuiz);
router.get('/results/:studentId', studentController.getStudentResults); // Both can view with checks in controller

module.exports = router;
