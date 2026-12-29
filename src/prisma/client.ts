import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "./generated/client";
import { dbConfig } from "../config/db.config";

const adapter = new PrismaBetterSqlite3({ url: dbConfig.url });

export const prisma = new PrismaClient({ adapter });
