import { Router } from "express";

import {
    createPlaylist,
    getPlaylists,
    getPlaylist,
    updatePlaylist,
    deletePlaylist,
    addVideo,
    removeVideo,
    importYouTubePlaylist,
    getPlaylistProgress,
    markVideoCompletion
} from "../controllers/playlist.controller.js";

import {
    protect
} from "../middlewares/auth.middleware.js";

const router = Router();

router.use(protect);

// Import YouTube playlist

router.post("/import", importYouTubePlaylist);

// Playlist CRUD

router.post("/", createPlaylist);

router.get("/", getPlaylists);

// Smart playlist progress

router.get(
    "/:id/progress",
    getPlaylistProgress
);

router.patch(
    "/:id/videos/:videoId/completion",
    markVideoCompletion
);

// Playlist details

router.get("/:id", getPlaylist);

router.patch("/:id", updatePlaylist);

router.delete("/:id", deletePlaylist);

// Playlist videos

router.post("/:id/videos", addVideo);

router.delete(
    "/:id/videos/:videoId",
    removeVideo
);

export default router;