"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const pg_1 = require("pg");
const adapter_pg_1 = require("@prisma/adapter-pg");
const client_1 = require("@prisma/client");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const connectionString = `${process.env.DATABASE_URL}`;
const pool = new pg_1.Pool({ connectionString });
const adapter = new adapter_pg_1.PrismaPg(pool);
const prisma = new client_1.PrismaClient({ adapter });
const connectDB = async () => {
    try {
        await prisma.$connect();
        console.log('PostgreSQL Connected Successfully via Prisma Adapter');
    }
    catch (error) {
        console.error('PostgreSQL Connection Failed:', error);
        process.exit(1);
    }
};
exports.connectDB = connectDB;
exports.default = prisma;
