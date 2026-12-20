import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
    parseYouTubeUrl
} from "../services/youtube.service.js";

export const processVideo = asyncHandler(
    async (req, res) => {

        const { url } = req.body || {};

        if (!url) {
            throw new ApiError(
                400,
                "YouTube URL is required"
            );
        }

        const result = parseYouTubeUrl(url);

        if (result.type === "playlist") {

            return res.status(200).json(
                new ApiResponse(
                    200,
                    {
                        type: "playlist",

                        playlistId: result.playlistId,

                        playlistUrl:
                            `https://www.youtube.com/playlist?list=${result.playlistId}`,

                        embedUrl:
                            `https://www.youtube.com/embed/videoseries?list=${result.playlistId}`
                    },
                    "Playlist URL processed successfully"
                )
            );
        }

        const { videoId } = result;

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    type: "video",

                    videoId,

                    videoUrl:
                        `https://www.youtube.com/watch?v=${videoId}`,

                    embedUrl:
                        `https://www.youtube.com/embed/${videoId}`,

                    thumbnail:
                        `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
                },
                "Video processed successfully"
            )
        );
    }
);