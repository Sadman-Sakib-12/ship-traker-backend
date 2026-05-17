"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const client_1 = require("@prisma/client");
const firebase_1 = __importDefault(require("../config/firebase"));
class AuthService {
    static async socialLogin(idToken) {
        if (!firebase_1.default.apps.length) {
            throw new Error('Firebase is not configured');
        }
        try {
            const decodedToken = await firebase_1.default.auth().verifyIdToken(idToken);
            const email = decodedToken.email;
            const name = decodedToken.name || (email ? email.split('@')[0] : 'User');
            if (!email) {
                throw new Error('Email not found in Firebase token');
            }
            let user = await db_1.default.user.findUnique({ where: { email } });
            if (!user) {
                const salt = await bcryptjs_1.default.genSalt(10);
                const randomPassword = await bcryptjs_1.default.hash(Math.random().toString(36).slice(-8), salt);
                user = await db_1.default.user.create({
                    data: {
                        name,
                        email,
                        password: randomPassword,
                        role: client_1.Role.Customer,
                    },
                });
            }
            const token = this.generateToken(user.id, user.role);
            return { token, role: user.role };
        }
        catch (error) {
            throw new Error('Invalid Firebase Token: ' + error.message);
        }
    }
    static async register(name, email, password, role) {
        const existingUser = await db_1.default.user.findUnique({ where: { email } });
        if (existingUser) {
            throw new Error('User already exists');
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashedPassword = await bcryptjs_1.default.hash(password, salt);
        const user = await db_1.default.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: role || client_1.Role.Customer,
            },
        });
        return this.generateToken(user.id, user.role);
    }
    static async login(email, password) {
        const user = await db_1.default.user.findUnique({ where: { email } });
        if (!user) {
            throw new Error('Invalid Credentials');
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            throw new Error('Invalid Credentials');
        }
        const token = this.generateToken(user.id, user.role);
        return { token, role: user.role };
    }
    static generateToken(id, role) {
        const payload = { id, role };
        return jsonwebtoken_1.default.sign(payload, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '5h' });
    }
}
exports.AuthService = AuthService;
