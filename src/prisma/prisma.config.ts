import { defineConfig } from "prisma/config";
import { dbConfig } from "../config/db.config";

export default defineConfig({
    schema: "schema.prisma",
    migrations: {
        path: "migrations"
    },
    datasource: {
        url: dbConfig.url
    }
});
