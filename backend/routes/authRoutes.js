// routes/authRoutes.js
const express = require('express');
const router = express.Router();

// 1. NHẬP CONTROLLER (Dòng bị thiếu dẫn đến lỗi)
const authController = require('../controllers/authController');

// 2. NHẬP MIDDLEWARE PHÂN QUYỀN
const { protect, isAdmin } = require('../middlewares/authMiddleware');

// Các route công khai
router.post('/register', authController.register);
router.post('/login', authController.login);

// Các route dành riêng cho Admin (InnovationHubTech Management)
router.get('/admin/users', protect, isAdmin, authController.getAllUsers);
router.put('/admin/users/:id/role', protect, isAdmin, authController.updateUserRole);

module.exports = router;