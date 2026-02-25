"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;
const authService_1 = require("../services/authService");
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        const authData = await (0, authService_1.loginUser)(email, password);
        res.status(200).json({
            message: 'Login successful',
            ...authData
        });
    }
    catch (error) {
        if (error.message === 'INVALID_CREDENTIALS') {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        if (error.message === 'UNAUTHORIZED_ROLE') {
            return res.status(403).json({ error: 'Your account type does not have login privileges' });
        }
        if (error.message === 'ACCOUNT_DISABLED') {
            return res.status(403).json({ error: 'Your account has been disabled' });
        }
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
exports.login = login;
