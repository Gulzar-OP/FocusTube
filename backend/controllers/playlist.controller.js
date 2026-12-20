import mongoose from "mongoose";

import Playlist from "../models/playlist.model.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import History from "../models/history.model.js";
import {
    fetchVideoMetadata
} from "../services/youtube.service.js";

const validateId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid playlist ID");
    }
};

export const importYouTubePlaylist = asyncHandler(
    async (req, res) => {

        const {
            name,
            playlistId,
            videoIds
        } = req.body || {};


        // ==========================================
        // VALIDATE PLAYLIST NAME
        // ==========================================

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            throw new ApiError(
                400,
                "Valid playlist name is required"
            );
        }


        // ==========================================
        // VALIDATE PLAYLIST ID
        // ==========================================

        if (
            typeof playlistId !== "string" ||
            !/^[a-zA-Z0-9_-]{2,150}$/.test(playlistId)
        ) {
            throw new ApiError(
                400,
                "Invalid YouTube playlist ID"
            );
        }


        // ==========================================
        // VALIDATE VIDEO IDS
        // ==========================================

        if (
            !Array.isArray(videoIds) ||
            videoIds.length === 0
        ) {
            throw new ApiError(
                400,
                "No playlist videos found"
            );
        }

        const uniqueVideoIds = [
            ...new Set(
                videoIds.filter(
                    id =>
                        typeof id === "string" &&
                        /^[a-zA-Z0-9_-]{11}$/.test(id)
                )
            )
        ];

        if (!uniqueVideoIds.length) {

            throw new ApiError(
                400,
                "No valid videos found"
            );
        }

        if (uniqueVideoIds.length > 500) {

            throw new ApiError(
                400,
                "Maximum 500 videos allowed"
            );
        }


        // ==========================================
        // CHECK EXISTING PLAYLIST
        // ==========================================

        const existingPlaylist =
            await Playlist.findOne({

                user: req.user._id,

                source: "youtube",

                youtubePlaylistId: playlistId

            });


        // ==========================================
        // UPDATE EXISTING PLAYLIST TITLES
        // ==========================================

        if (existingPlaylist) {

            const missingTitles =
                existingPlaylist.videos.filter(video =>

                    !video.title ||

                    /^Video\s+\d+$/i.test(video.title) ||

                    video.title === "YouTube Video"

                );

            const BATCH_SIZE = 2;

            let updatedCount = 0;

            for (
                let i = 0;
                i < missingTitles.length;
                i += BATCH_SIZE
            ) {

                const batch = missingTitles.slice(
                    i,
                    i + BATCH_SIZE
                );

                await Promise.all(

                    batch.map(async video => {

                        const metadata =
                            await fetchVideoMetadata(
                                video.videoId
                            );

                        if (!metadata?.title) return;

                        const result =
                            await Playlist.updateOne(
                                {
                                    _id: existingPlaylist._id,
                                    user: req.user._id,
                                    "videos._id": video._id
                                },
                                {
                                    $set: {
                                        "videos.$.title":
                                            metadata.title.slice(0, 300),

                                        "videos.$.thumbnail":
                                            metadata.thumbnail ||
                                            video.thumbnail
                                    }
                                },
                                {
                                    runValidators: true
                                }
                            );

                        if (result.modifiedCount > 0) {
                            updatedCount++;
                        }

                    })

                );
            }

            const updatedPlaylist =
                await Playlist.findOne({
                    _id: existingPlaylist._id,
                    user: req.user._id
                });

            if (!updatedPlaylist) {
                throw new ApiError(
                    404,
                    "Playlist not found"
                );
            }

            return res.status(200).json(

                new ApiResponse(
                    200,
                    updatedPlaylist,

                    updatedCount > 0

                        ? `${updatedCount} video titles updated`

                        : "Playlist already saved"
                )

            );
        }


        // ==========================================
        // FETCH VIDEO METADATA IN BATCHES
        // ==========================================

        const videos = [];

        const BATCH_SIZE = 5;

        for (
            let i = 0;
            i < uniqueVideoIds.length;
            i += BATCH_SIZE
        ) {

            const batch = uniqueVideoIds.slice(
                i,
                i + BATCH_SIZE
            );

            const results = await Promise.all(

                batch.map(async (videoId, index) => {

                    const metadata =
                        await fetchVideoMetadata(videoId);

                    return {

                        videoId,

                        title: (
                            metadata?.title ||
                            `Video ${i + index + 1}`
                        ).slice(0, 300),

                        thumbnail:
                            metadata?.thumbnail ||
                            `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,

                        videoUrl:
                            `https://www.youtube.com/watch?v=${videoId}`,

                        duration: 0,

                        addedAt: new Date()

                    };
                })

            );

            videos.push(...results);
        }


        // ==========================================
        // SAVE PLAYLIST
        // ==========================================

        let playlist;

        try {

            playlist = await Playlist.create({

                user: req.user._id,

                name: name.trim(),

                description: "Imported from YouTube",

                source: "youtube",

                youtubePlaylistId: playlistId,

                importedAt: new Date(),

                videos

            });

        } catch (error) {

            if (error.code !== 11000) {

                throw error;
            }

            playlist = await Playlist.findOne({

                user: req.user._id,

                source: "youtube",

                youtubePlaylistId: playlistId

            });

            if (!playlist) throw error;

            return res.status(200).json(

                new ApiResponse(

                    200,

                    playlist,

                    "Playlist already saved"

                )

            );
        }


        // ==========================================
        // SUCCESS RESPONSE
        // ==========================================

        return res.status(201).json(

            new ApiResponse(

                201,

                playlist,

                "YouTube playlist saved successfully"

            )

        );
    }
);
// CREATE PLAYLIST

export const createPlaylist = asyncHandler(
    async (req, res) => {

        const { name, description = "" } = req.body || {};

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            throw new ApiError(400, "Invalid playlist name");
        }

        if (
            typeof description !== "string" ||
            description.length > 500
        ) {
            throw new ApiError(400, "Invalid description");
        }

        const playlist = await Playlist.create({
            user: req.user._id,
            name: name.trim(),
            description: description.trim()
        });

        return res.status(201).json(
            new ApiResponse(
                201,
                playlist,
                "Playlist created successfully"
            )
        );
    }
);


// GET ALL PLAYLISTS

export const getPlaylists = asyncHandler(
    async (req, res) => {

        const playlists = await Playlist.aggregate([
            {
                $match: {
                    user: req.user._id
                }
            },
            {
                $sort: {
                    updatedAt: -1
                }
            },
            {
                $project: {
                    name: 1,
                    description: 1,
                    createdAt: 1,
                    updatedAt: 1,

                    videoCount: {
                        $size: "$videos"
                    },

                    thumbnail: {
                        $ifNull: [
                            {
                                $arrayElemAt: [
                                    "$videos.thumbnail",
                                    0
                                ]
                            },
                            ""
                        ]
                    }
                }
            }
        ]);

        return res.status(200).json(
            new ApiResponse(
                200,
                playlists,
                "Playlists fetched successfully"
            )
        );
    }
);


// GET SINGLE PLAYLIST

export const getPlaylist = asyncHandler(
    async (req, res) => {

        validateId(req.params.id);

        const playlist = await Playlist.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!playlist) {
            throw new ApiError(404, "Playlist not found");
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                playlist,
                "Playlist fetched successfully"
            )
        );
    }
);


// UPDATE PLAYLIST

export const updatePlaylist = asyncHandler(
    async (req, res) => {

        validateId(req.params.id);

        const { name, description } = req.body || {};

        const updates = {};

        if (name !== undefined) {

            if (
                typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 100
            ) {
                throw new ApiError(400, "Invalid name");
            }

            updates.name = name.trim();
        }

        if (description !== undefined) {

            if (
                typeof description !== "string" ||
                description.length > 500
            ) {
                throw new ApiError(
                    400,
                    "Invalid description"
                );
            }

            updates.description = description.trim();
        }

        if (!Object.keys(updates).length) {
            throw new ApiError(400, "No changes provided");
        }

        const playlist = await Playlist.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!playlist) {
            throw new ApiError(404, "Playlist not found");
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                playlist,
                "Playlist updated successfully"
            )
        );
    }
);


// DELETE PLAYLIST

export const deletePlaylist = asyncHandler(
    async (req, res) => {

        validateId(req.params.id);

        const playlist = await Playlist.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!playlist) {
            throw new ApiError(404, "Playlist not found");
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                null,
                "Playlist deleted successfully"
            )
        );
    }
);


// ADD VIDEO TO PLAYLIST

export const addVideo = asyncHandler(
    async (req, res) => {

        validateId(req.params.id);

        const {
            videoId,
            title,
            duration
        } = req.body || {};

        if (
            typeof videoId !== "string" ||
            !/^[a-zA-Z0-9_-]{11}$/.test(videoId)
        ) {
            throw new ApiError(400, "Invalid video ID");
        }

        const video = {
            videoId,

            title:
                typeof title === "string"
                    ? title.trim().slice(0, 300) || "YouTube Video"
                    : "YouTube Video",

            thumbnail:
                `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,

            videoUrl:
                `https://www.youtube.com/watch?v=${videoId}`,

            duration:
                Number.isFinite(duration) && duration > 0
                    ? duration
                    : 0,

            addedAt: new Date()
        };

        const playlist = await Playlist.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id,

                "videos.videoId": {
                    $ne: videoId
                },

                "videos.499": {
                    $exists: false
                }
            },
            {
                $push: {
                    videos: video
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!playlist) {

            const existing = await Playlist.findOne({
                _id: req.params.id,
                user: req.user._id
            });

            if (!existing) {
                throw new ApiError(
                    404,
                    "Playlist not found"
                );
            }

            const duplicate = existing.videos.some(
                video => video.videoId === videoId
            );

            if (duplicate) {
                throw new ApiError(
                    409,
                    "Video already exists in playlist"
                );
            }

            throw new ApiError(
                400,
                "Playlist limit reached"
            );
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                playlist,
                "Video added to playlist"
            )
        );
    }
);


// REMOVE VIDEO FROM PLAYLIST

export const removeVideo = asyncHandler(
    async (req, res) => {

        const { id, videoId } = req.params;

        validateId(id);

        if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            throw new ApiError(400, "Invalid video ID");
        }

        const playlist = await Playlist.findOneAndUpdate(
            {
                _id: id,
                user: req.user._id,
                "videos.videoId": videoId
            },
            {
                $pull: {
                    videos: {
                        videoId
                    }
                }
            },
            {
                new: true
            }
        );

        if (!playlist) {
            throw new ApiError(
                404,
                "Playlist or video not found"
            );
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                playlist,
                "Video removed successfully"
            )
        );
    }
);

export const getPlaylistProgress = asyncHandler(
    async (req, res) => {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError(
                400,
                "Invalid playlist ID"
            );
        }

        // Find user playlist

        const playlist = await Playlist.findOne({
            _id: id,
            user: req.user._id
        }).lean();

        if (!playlist) {
            throw new ApiError(
                404,
                "Playlist not found"
            );
        }

        // Extract all video IDs

        const videoIds = playlist.videos.map(
            video => video.videoId
        );

        // Fetch watch history

        const histories = await History.find({
            user: req.user._id,
            videoId: {
                $in: videoIds
            }
        }).lean();

        // Create history map for fast lookup

        const historyMap = new Map(
            histories.map(history => [
                history.videoId,
                history
            ])
        );

        // Combine playlist and history

        const videos = playlist.videos.map(video => {

            const history = historyMap.get(
                video.videoId
            );

            const duration =
                history?.duration ||
                video.duration ||
                0;

            const progress = Math.min(
                history?.progress || 0,
                duration
            );

            const percentage = duration > 0
                ? Math.min(
                    100,
                    Math.round(
                        (progress / duration) * 100
                    )
                )
                : 0;

            const isCompleted =
                history?.isCompleted || false;

            let status = "pending";

            if (isCompleted) {
                status = "completed";
            } else if (progress > 0) {
                status = "in-progress";
            }

            return {
                ...video,

                title:
                    history?.title &&
                    !/^(Video\s+\d+|YouTube Video)$/i.test(
                        history.title.trim()
                    )
                        ? history.title
                        : video.title,

                duration,

                progress,

                percentage,

                isCompleted,

                status,

                lastWatchedAt:
                    history?.lastWatchedAt || null
            };
        });

        // Calculate statistics

        const totalVideos = videos.length;

        const completedVideos = videos.filter(
            video => video.isCompleted
        ).length;

        const inProgressVideos = videos.filter(
            video => video.status === "in-progress"
        ).length;

        const pendingVideos = videos.filter(
            video => video.status === "pending"
        ).length;

        const completionPercentage =
            totalVideos > 0
                ? Math.round(
                    (completedVideos / totalVideos) * 100
                )
                : 0;

        // Calculate duration

        const totalDuration = videos.reduce(
            (sum, video) =>
                sum + video.duration,
            0
        );

        const totalProgress = videos.reduce(
            (sum, video) =>
                sum + video.progress,
            0
        );

        // Find most recently watched video

        const lastWatchedVideo = videos
            .filter(video => video.lastWatchedAt)
            .sort(
                (a, b) =>
                    new Date(b.lastWatchedAt) -
                    new Date(a.lastWatchedAt)
            )[0] || null;

        // Find video to resume

        let resumeVideo = null;

        if (
            lastWatchedVideo &&
            !lastWatchedVideo.isCompleted
        ) {

            resumeVideo = lastWatchedVideo;

        } else if (lastWatchedVideo) {

            const lastIndex = videos.findIndex(
                video =>
                    video.videoId ===
                    lastWatchedVideo.videoId
            );

            resumeVideo = videos
                .slice(lastIndex + 1)
                .find(video => !video.isCompleted)
                || null;
        }

        // Otherwise select first incomplete video

        if (!resumeVideo) {

            resumeVideo = videos.find(
                video => !video.isCompleted
            ) || null;
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    playlist: {
                        ...playlist,
                        videos
                    },

                    statistics: {
                        totalVideos,
                        completedVideos,
                        inProgressVideos,
                        pendingVideos,
                        completionPercentage,
                        totalDuration,
                        totalProgress
                    },

                    lastWatchedVideo,

                    resumeVideo
                },
                "Playlist progress fetched successfully"
            )
        );
    }
);

export const markVideoCompletion = asyncHandler(
    async (req, res) => {

        const { id, videoId } = req.params;

        const { isCompleted } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError(
                400,
                "Invalid playlist ID"
            );
        }

        if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            throw new ApiError(
                400,
                "Invalid video ID"
            );
        }

        if (typeof isCompleted !== "boolean") {
            throw new ApiError(
                400,
                "isCompleted must be a boolean"
            );
        }

        const playlist = await Playlist.findOne({
            _id: id,
            user: req.user._id
        });

        if (!playlist) {
            throw new ApiError(
                404,
                "Playlist not found"
            );
        }

        const video = playlist.videos.find(
            item => item.videoId === videoId
        );

        if (!video) {
            throw new ApiError(
                404,
                "Video not found in playlist"
            );
        }

        const history = await History.findOneAndUpdate(
            {
                user: req.user._id,
                videoId
            },
            {
                $set: {
                    isCompleted
                },

                $setOnInsert: {
                    user: req.user._id,
                    videoId,
                    title: video.title,
                    thumbnail: video.thumbnail,
                    videoUrl: video.videoUrl,
                    duration: video.duration || 0,
                    progress: 0,
                    watchCount: 0,
                    lastWatchedAt: null
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                history,
                isCompleted
                    ? "Video marked as completed"
                    : "Video marked as incomplete"
            )
        );
    }
);