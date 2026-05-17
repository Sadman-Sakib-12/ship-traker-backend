"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.socialLogin = exports.loginUser = exports.registerUser = void 0;
const express_validator_1 = require("express-validator");
const authService_1 = require("../services/authService");
const registerUser = async (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    const { name, email, password, role } = req.body;
    try {
        const token = await authService_1.AuthService.register(name, email, password, role);
        res.status(201).json({ token });
    }
    catch (err) {
        if (err.message === 'User already exists') {
            res.status(400).json({ message: err.message });
            return;
        }
        next(err);
    }
};
exports.registerUser = registerUser;
const loginUser = async (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    const { email, password } = req.body;
    try {
        const data = await authService_1.AuthService.login(email, password);
        res.json(data);
    }
    catch (err) {
        if (err.message === 'Invalid Credentials') {
            res.status(400).json({ message: err.message });
            return;
        }
        next(err);
    }
};
exports.loginUser = loginUser;
const socialLogin = async (req, res, next) => {
    const { idToken } = req.body;
    if (!idToken) {
        res.status(400).json({ message: 'Firebase idToken is required' });
        return;
    }
    try {
        const data = await authService_1.AuthService.socialLogin(idToken);
        res.json(data);
    }
    catch (err) {
        res.status(401).json({ message: err.message });
    }
};
exports.socialLogin = socialLogin;
