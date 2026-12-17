const express = require('express');
const {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes below require a valid JWT token
router.use(protect);

// Admin & Student can view students
router.get('/', authorizeRoles('admin', 'student'), getAllStudents);
router.get('/:id', authorizeRoles('admin', 'student'), getStudentById);

// Only Admin can add, update, or delete students
router.post('/', authorizeRoles('admin'), createStudent);
router.put('/:id', authorizeRoles('admin'), updateStudent);
router.delete('/:id', authorizeRoles('admin'), deleteStudent);

module.exports = router;
