const express = require('express');
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { generateToken } = require('../utils/jwt');
const { validate } = require('../middleware/validate');

const router = express.Router();

// POST /auth/register
router.post(
    '/register',
    [
        body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
        body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    ],
    validate,
    async (req, res) => {
        try {
            const { name, email, password } = req.body;

            const existingUser = db.get('users').find({ email }).value();
            if (existingUser) {
                return res.status(409).json({ success: false, message: 'User with this email already exists' });
            }

            const hashedPassword = await bcrypt.hash(password, 12);
            const userId = uuidv4();
            const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
            const now = new Date().toISOString();

            const newUser = { id: userId, name, email, password: hashedPassword, avatar, created_at: now, updated_at: now };
            db.get('users').push(newUser).write();

            const { password: _, ...userWithoutPassword } = newUser;
            const token = generateToken(userId);

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: { user: userWithoutPassword, token },
            });
        } catch (error) {
            console.error('Register error:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
);

// POST /auth/login
router.post(
    '/login',
    [
        body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
        body('password').notEmpty().withMessage('Password is required'),
    ],
    validate,
    async (req, res) => {
        try {
            const { email, password } = req.body;

            const user = db.get('users').find({ email }).value();
            if (!user) {
                return res.status(401).json({ success: false, message: 'Invalid email or password' });
            }

            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res.status(401).json({ success: false, message: 'Invalid email or password' });
            }

            const token = generateToken(user.id);
            const { password: _, ...userWithoutPassword } = user;

            res.json({
                success: true,
                message: 'Login successful',
                data: { user: userWithoutPassword, token },
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ success: false, message: 'Internal server error' });
        }
    }
);

// GET /auth/me
router.get('/me', require('../middleware/auth').authenticate, (req, res) => {
    res.json({ success: true, data: { user: req.user } });
});

module.exports = router;
