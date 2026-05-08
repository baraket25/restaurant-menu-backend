const Admin = require('../models/Admin');
const generateToken = require('../utils/generateToken');

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    // Explicitly select password (it's excluded by default)
    const admin = await Admin.findOne({ email }).select('+password');

    if (!admin || !(await admin.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(admin._id);

    res.json({
      success: true,
      data: {
        token,
        admin: { id: admin._id, email: admin.email },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me  (useful for frontend token validation on reload)
const getMe = async (req, res) => {
  res.json({
    success: true,
    data: { id: req.admin._id, email: req.admin.email },
  });
};

module.exports = { login, getMe };
