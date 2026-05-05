const express = require('express');
const router = express.Router();
const resultController = require('../controllers/resultController');
const { verifyToken, authorizeTeacher } = require('../middlewares/authMiddleware');

router.use(verifyToken);
router.use(authorizeTeacher);

router.get('/all', resultController.getAllResults);
router.get('/quiz/:quizId', resultController.getResultsByQuizId);

module.exports = router;
