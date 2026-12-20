import mongoose from "mongoose";

import History from "../models/history.model.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";


// ADD WATCH HISTORY

export const addHistory = asyncHandler(
    async (req, res) => {

        const { videoId, title } = req.body || {};

        if (
            typeof videoId !== "string" ||
            !/^[a-zA-Z0-9_-]{11}$/.test(videoId)
        ) {
            throw new ApiError(400, "Invalid video ID");
        }

        const videoTitle =
            typeof title === "string"
                ? title.trim().slice(0, 300)
                : "";

        const history = await History.findOneAndUpdate(
            {
                user: req.user._id,
                videoId
            },
            {
                $set: {
                    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,

                    thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,

                    lastWatchedAt: new Date(),

                    ...(videoTitle
                        ? { title: videoTitle }
                        : {})
                },

                $inc: {
                    watchCount: 1
                },

                $setOnInsert: {
                    user: req.user._id,
                    videoId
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
                "Watch history saved"
            )
        );
    }
);


// GET ALL HISTORY

export const getHistory = asyncHandler(
    async (req, res) => {

        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            50,
            Math.max(
                1,
                parseInt(req.query.limit, 10) || 12
            )
        );

        const search = String(
            req.query.search || ""
        ).trim().slice(0, 100);

        const filter = {
            user: req.user._id
        };

        if (search) {

            const escaped = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.title = {
                $regex: escaped,
                $options: "i"
            };
        }

        const [history, total] = await Promise.all([

            History.find(filter)
                .sort({ lastWatchedAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),

            History.countDocuments(filter)

        ]);

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    history,
                    pagination: {
                        page,
                        limit,
                        total,
                        totalPages: Math.ceil(total / limit)
                    }
                },
                "History fetched successfully"
            )
        );
    }
);


// DELETE SINGLE HISTORY

export const deleteHistory = asyncHandler(
    async (req, res) => {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            throw new ApiError(400, "Invalid history ID");
        }

        const history = await History.findOneAndDelete({
            _id: id,
            user: req.user._id
        });

        if (!history) {
            throw new ApiError(
                404,
                "History not found"
            );
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                null,
                "History deleted successfully"
            )
        );
    }
);


// CLEAR ALL HISTORY

export const clearHistory = asyncHandler(
    async (req, res) => {

        const result = await History.deleteMany({
            user: req.user._id
        });

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    deletedCount: result.deletedCount
                },
                "Watch history cleared"
            )
        );
    }
);

export const updateProgress = asyncHandler(
    async (req, res) => {

        const { videoId } = req.params;

        const { progress, duration, ended } = req.body || {};

        if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            throw new ApiError(400, "Invalid video ID");
        }

        if (
            !Number.isFinite(progress) ||
            !Number.isFinite(duration) ||
            progress < 0 ||
            duration <= 0
        ) {
            throw new ApiError(
                400,
                "Invalid playback progress"
            );
        }

        const safeProgress = Math.min(
            progress,
            duration
        );

        const percentage =
            (safeProgress / duration) * 100;

        const isCompleted =
            ended === true || percentage >= 95;

        const history = await History.findOneAndUpdate(
            {
                user: req.user._id,
                videoId
            },
            {
                $set: {
                    progress: safeProgress,
                    duration,
                    isCompleted,
                    lastWatchedAt: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!history) {
            throw new ApiError(
                404,
                "Watch history not found"
            );
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                history,
                "Playback progress saved"
            )
        );
    }
);

export const getVideoProgress = asyncHandler(
    async (req, res) => {

        const { videoId } = req.params;

        if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
            throw new ApiError(400, "Invalid video ID");
        }

        const history = await History.findOne({
            user: req.user._id,
            videoId
        });

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    progress: history?.progress || 0,
                    duration: history?.duration || 0,
                    isCompleted: history?.isCompleted || false
                },
                "Playback progress fetched"
            )
        );
    }
);

export const getContinueWatching = asyncHandler(
    async (req, res) => {

        const videos = await History.find({
            user: req.user._id,

            progress: {
                $gt: 0
            },

            duration: {
                $gt: 0
            },

            isCompleted: {
                $ne: true
            }
        })
            .sort({ lastWatchedAt: -1 })
            .limit(8);

        return res.status(200).json(
            new ApiResponse(
                200,
                videos,
                "Continue watching videos fetched"
            )
        );
    }
);