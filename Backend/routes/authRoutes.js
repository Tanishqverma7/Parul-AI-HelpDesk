const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Check if admin exists (public)
router.get('/check', authController.checkAdminExists);

// Setup admin (only works if no admin exists)
router.post('/setup', authController.setupAdmin);

// Admin login
router.post('/login', authController.loginAdmin);

module.exports = router;