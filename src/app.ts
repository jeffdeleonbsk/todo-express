import express from "express";
import expressLayouts from "express-ejs-layouts";
import path from "path";
import BodyParser from "body-parser";
import dotenv from "dotenv";

import {appConfig} from "./config/app.config";
import webRouter from "./controllers/web/routes";
import apiRouter from "./controllers/api/routes";
import { authSession } from "./express-modules/session";
import { buildApp } from "./app-builders/app-builder";

dotenv.config();
const app = express();
const PORT = appConfig.port;

console.log("PORT", PORT);
buildApp();
app.set("trust proxy", 1);
app.use(BodyParser.urlencoded({ extended: false }));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "resources/views"));
app.use(express.static(path.join(process.cwd(), 'public')));
app.use(authSession);
app.use(expressLayouts);
app.use("/", webRouter);
app.use("/api", apiRouter);

const start = async() : Promise<void> => {
  app.listen(PORT, () => 
    console.log(`Server running`, PORT)
  );
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});