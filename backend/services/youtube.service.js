import ApiError from "../utils/ApiError.js";

const YOUTUBE_HOSTS = [
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "youtu.be",
    "music.youtube.com",
    "www.youtube-nocookie.com"
];

export const parseYouTubeUrl = (input) => {

    if (typeof input !== "string" || !input.trim()) {
        throw new ApiError(400, "YouTube URL is required");
    }

    let url;

    try {
        url = new URL(input.trim());
    } catch {
        throw new ApiError(400, "Invalid YouTube URL");
    }

    if (
        !["http:", "https:"].includes(url.protocol) ||
        !YOUTUBE_HOSTS.includes(url.hostname)
    ) {
        throw new ApiError(400, "Invalid YouTube URL");
    }

    const playlistId = url.searchParams.get("list");

    let videoId = null;

    const segments = url.pathname
        .split("/")
        .filter(Boolean);

    // Short YouTube URL

    if (url.hostname === "youtu.be") {

        videoId = segments[0];

    }

    // Normal YouTube video

    else if (url.pathname === "/watch") {

        videoId = url.searchParams.get("v");

    }

    // Shorts, Live and Embed

    else if (
        ["shorts", "live", "embed"].includes(segments[0])
    ) {

        videoId = segments[1];

    }

    // Validate video ID

    if (
        videoId &&
        !/^[a-zA-Z0-9_-]{11}$/.test(videoId)
    ) {
        videoId = null;
    }

    // Validate playlist ID

    if (
        playlistId &&
        !/^[a-zA-Z0-9_-]{2,150}$/.test(playlistId)
    ) {
        throw new ApiError(400, "Invalid playlist ID");
    }

    // Playlist URL

    if (playlistId) {

        return {
            type: "playlist",
            playlistId,
            videoId
        };
    }

    // Individual video URL

    if (videoId) {

        return {
            type: "video",
            videoId,
            playlistId: null
        };
    }

    throw new ApiError(
        400,
        "Invalid YouTube video or playlist URL"
    );
};


// Support existing code

export const extractVideoId = (input) => {

    try {

        return parseYouTubeUrl(input).videoId;

    } catch {

        return null;
    }
};
const sleep = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));


export const fetchVideoMetadata = async (videoId) => {

    const videoUrl =
        `https://www.youtube.com/watch?v=${videoId}`;

    const endpoint =
        `https://www.youtube.com/oembed?url=${encodeURIComponent(videoUrl)}&format=json`;

    const MAX_RETRIES = 3;

    for (
        let attempt = 1;
        attempt <= MAX_RETRIES;
        attempt++
    ) {

        try {

            const response = await fetch(endpoint, {
                signal: AbortSignal.timeout(10000)
            });

            if (response.ok) {

                const data = await response.json();



                return {
                    title: data.title,
                    thumbnail: data.thumbnail_url,
                    channelName: data.author_name
                };
            }

            console.warn(
                `Metadata failed: ${videoId}`,
                `Status: ${response.status}`,
                `Attempt: ${attempt}`
            );

            // Permanent errors: do not retry

            if (
                [400, 401, 403, 404].includes(
                    response.status
                )
            ) {
                return null;
            }

            // Avoid repeated requests during rate limiting

            if (response.status === 429) {
                console.warn("YouTube rate limit reached");
                return null;
            }

        } catch (error) {

            console.error(
                `Metadata error: ${videoId}`,
                `Attempt: ${attempt}`,
                error.message
            );
        }

        if (attempt < MAX_RETRIES) {
            await sleep(1000 * attempt);
        }
    }

    return null;
};