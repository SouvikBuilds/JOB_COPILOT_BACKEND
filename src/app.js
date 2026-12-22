import express from "express";
import { config } from "./config/envConfig.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import resumeRouter from "./routes/resume.route.js";
import jobRouter from "./routes/job.route.js";
import { errorHandler } from "./middleware/error.middleware.js";
const app = express();

app.use(
  cors({
    origin: config.ORIGIN,
    methods: ["POST", "GET", "PUT", "DELETE", "PATCH", "OPTIONS"],
    credentials: true,
    optionsSuccessStatus: 204,
  }),
);

app.set("trust proxy", 1);
app.use(cookieParser());

app.use(
  express.urlencoded({
    extended: true,
    limit: "16kb",
  }),
);

app.use(express.json({ limit: "16kb" }));

app.get("/", (req, res) => {
  res.json({ message: "OK" });
});

app.use("/api/v1", resumeRouter);
app.use("/api/v1", jobRouter);

// Must stay last so it catches errors from every route above
app.use(errorHandler);

export default app;
