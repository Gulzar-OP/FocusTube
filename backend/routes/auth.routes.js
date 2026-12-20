import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
    register,
    login,
    logout,
    getCurrentUser
} from "../controllers/auth.controller.js";

import {
    protect
} from "../middlewares/auth.middleware.js";

const router = Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: {
        success: false,
        message: "Too many attempts. Try again later."
    }
});

router.post("/register", authLimiter, register);

router.post("/login", authLimiter, login);

router.post("/logout", logout);

router.get("/me", protect, getCurrentUser);

export default router;