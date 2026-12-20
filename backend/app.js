import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";

import authRoutes from "./routes/auth.routes.js";
import videoRoutes from "./routes/video.routes.js";
import historyRoutes from "./routes/history.routes.js";
import playlistRoutes from "./routes/playlist.routes.js";

import errorMiddleware from "./middlewares/error.middleware.js";

dotenv.config();

const app = express();


// ==========================================
// MIDDLEWARES
// ==========================================

app.use(express.json({
    limit: "1mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

app.use(cookieParser());

app.use(helmet());


// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({

    origin: (origin, callback) => {

        if (
            !origin ||
            allowedOrigins.includes(origin)
        ) {

            return callback(null, true);
        }

        return callback(
            new Error("Not allowed by CORS")
        );
    },

    credentials: true,

    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ]

}));


// ==========================================
// RATE LIMIT
// ==========================================

const apiLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 500,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Try again later."
    }
});

app.use("/api", apiLimiter);


// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "FocusTube API is running"
    });

});


// ==========================================
// API ROUTES
// ==========================================

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/videos", videoRoutes);

app.use("/api/v1/history", historyRoutes);

app.use("/api/v1/playlists", playlistRoutes);


// ==========================================
// NOT FOUND
// ==========================================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: "Route not found"
    });

});


// ==========================================
// ERROR MIDDLEWARE
// ==========================================

app.use(errorMiddleware);

export default app;