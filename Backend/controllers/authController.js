const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Check if admin exists
exports.checkAdminExists = async (req, res) => {
    try {
        const adminCount = await Admin.countDocuments();
        res.json({ 
            exists: adminCount > 0,
            message: adminCount > 0 ? 'Admin account exists' : 'No admin account found'
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
};

// Setup initial admin (only if no admin exists)
exports.setupAdmin = async (req, res) => {
    try {
        // SECURITY: Check if admin already exists
        const adminCount = await Admin.countDocuments();
        
        if (adminCount > 0) {
            return res.status(403).json({ 
                error: 'Setup is disabled. An admin account already exists.',
                setupDisabled: true
            });
        }

        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Check if username already exists
        const existingAdmin = await Admin.findOne({ username });
        if (existingAdmin) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create admin
        const admin = new Admin({ username, password: hashedPassword });
        await admin.save();

        // Generate token
        const token = jwt.sign(
            { adminId: admin._id, username: admin.username },
            process.env.JWT_SECRET || 'fallback_secret_key',
            { expiresIn: '24h' }
        );

        res.status(201).json({ 
            message: 'Admin account created successfully',
            token 
        });
    } catch (error) {
        console.error('Setup error:', error);
        res.status(500).json({ error: 'Failed to create admin account' });
    }
};

// Admin login
exports.loginAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Find admin
        const admin = await Admin.findOne({ username });
        if (!admin) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { adminId: admin._id, username: admin.username },
            process.env.JWT_SECRET || 'fallback_secret_key',
            { expiresIn: '24h' }
        );

        res.json({ message: 'Login successful', token });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
};