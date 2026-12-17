const Student = require('../models/Student');

/**
 * Helper to parse and validate numeric query parameters.
 */
const parseNumericQuery = (value, fieldName) => {
  const num = Number(value);
  if (value === '' || Number.isNaN(num)) {
    const error = new Error(`${fieldName} must be a valid number.`);
    error.statusCode = 400;
    throw error;
  }
  return num;
};

/**
 * @desc    Add a new student
 * @route   POST /api/students
 * @access  Private (Admin only)
 */
const createStudent = async (req, res, next) => {
  try {
    const { name, email, age, marks, city, department } = req.body || {};

    if (
      !name ||
      !email ||
      age === undefined ||
      marks === undefined ||
      !city ||
      !department
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide all required fields: name, email, age, marks, city, and department.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingStudent = await Student.findOne({ email: normalizedEmail });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: 'A student with this email already exists.',
      });
    }

    const student = await Student.create({
      name: name.trim(),
      email: normalizedEmail,
      age,
      marks,
      city: city.trim(),
      department: department.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Student added successfully.',
      student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all students with optional search, filtering, and sorting
 * @route   GET /api/students
 * @access  Private (Admin & Student)
 */
const getAllStudents = async (req, res, next) => {
  try {
    const { city, department, minMarks, minAge, maxAge, sort, order } =
      req.query;

    const filter = {};

    // Search by city (case-insensitive)
    if (city && city.trim() !== '') {
      filter.city = { $regex: city.trim(), $options: 'i' };
    }

    // Search by department (case-insensitive)
    if (department && department.trim() !== '') {
      filter.department = { $regex: department.trim(), $options: 'i' };
    }

    // Filter students with marks greater than the given value
    if (minMarks !== undefined) {
      filter.marks = { $gt: parseNumericQuery(minMarks, 'minMarks') };
    }

    // Filter students by age range
    if (minAge !== undefined || maxAge !== undefined) {
      filter.age = {};

      if (minAge !== undefined) {
        filter.age.$gte = parseNumericQuery(minAge, 'minAge');
      }
      if (maxAge !== undefined) {
        filter.age.$lte = parseNumericQuery(maxAge, 'maxAge');
      }

      if (
        filter.age.$gte !== undefined &&
        filter.age.$lte !== undefined &&
        filter.age.$gte > filter.age.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: 'minAge cannot be greater than maxAge.',
        });
      }
    }

    // Sort by marks in ascending or descending order (?sort=asc or ?sort=desc)
    let sortOption = { createdAt: -1 };
    const sortDirection = sort || order;

    if (sortDirection !== undefined) {
      const normalizedSort = sortDirection.toLowerCase().trim();
      if (normalizedSort === 'asc') {
        sortOption = { marks: 1 };
      } else if (normalizedSort === 'desc') {
        sortOption = { marks: -1 };
      } else {
        return res.status(400).json({
          success: false,
          message: 'Invalid sort value. Use "asc" or "desc".',
        });
      }
    }

    const students = await Student.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single student by ID
 * @route   GET /api/students/:id
 * @access  Private (Admin & Student)
 */
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a student's details by ID
 * @route   PUT /api/students/:id
 * @access  Private (Admin only)
 */
const updateStudent = async (req, res, next) => {
  try {
    const existingStudent = await Student.findById(req.params.id);

    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const { name, email, age, marks, city, department } = req.body || {};
    const updateData = {};

    if (name !== undefined) updateData.name = String(name).trim();
    if (age !== undefined) updateData.age = age;
    if (marks !== undefined) updateData.marks = marks;
    if (city !== undefined) updateData.city = String(city).trim();
    if (department !== undefined) updateData.department = String(department).trim();

    if (email !== undefined) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const duplicateStudent = await Student.findOne({
        email: normalizedEmail,
        _id: { $ne: req.params.id },
      });

      if (duplicateStudent) {
        return res.status(409).json({
          success: false,
          message: 'Another student with this email already exists.',
        });
      }
      updateData.email = normalizedEmail;
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      student: updatedStudent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a student by ID
 * @route   DELETE /api/students/:id
 * @access  Private (Admin only)
 */
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
