import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config();

export const dbConfig = {
    url: process.env.DATABASE_URL
        ?? `file:${resolve(process.cwd(), "src", "prisma", "todos.sqlite").replace(/\\/g, "/")}`
};
