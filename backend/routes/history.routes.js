import { Router } from "express";

import {
    addHistory,
    getHistory,
    deleteHistory,
    clearHistory,
    updateProgress,
    getVideoProgress,
    getContinueWatching
} from "../controllers/history.controller.js";

import {
    protect
} from "../middlewares/auth.middleware.js";

const router = Router();

router.use(protect);

// History

router.post("/", addHistory);

router.get("/", getHistory);

// Continue Watching

router.get(
    "/continue-watching",
    getContinueWatching
);

// Playback Progress

router.get(
    "/:videoId/progress",
    getVideoProgress
);

router.patch(
    "/:videoId/progress",
    updateProgress
);

// Delete History

router.delete("/clear", clearHistory);

router.delete("/:id", deleteHistory);

export default router;