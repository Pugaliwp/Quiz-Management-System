const express = require('express');
const router = express.Router();
const sectionController = require('../controllers/sectionController');
const { verifyToken, authorizeTeacher } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.post('/create', authorizeTeacher, sectionController.createSection);
router.get('/:quizId', sectionController.getSectionsByQuizId); // Both can view

module.exports = router;
