import mongoose from "mongoose";

const playlistVideoSchema = new mongoose.Schema(
    {
        videoId: {
            type: String,
            required: true,
            match: /^[a-zA-Z0-9_-]{11}$/
        },

        title: {
            type: String,
            default: "YouTube Video",
            maxlength: 300
        },

        thumbnail: {
            type: String,
            default: ""
        },

        videoUrl: {
            type: String,
            required: true
        },

        duration: {
            type: Number,
            default: 0,
            min: 0
        },

        addedAt: {
            type: Date,
            default: Date.now
        }
    },
    { _id: true }
);

const playlistSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        videos: {
            type: [playlistVideoSchema],
            default: []
        },
        source: {
            type: String,
            enum: ["custom", "youtube"],
            default: "custom"
        },

        youtubePlaylistId: {
            type: String,
            default: null
        },

        importedAt: {
            type: Date,
            default: null
        },
    },
    {
        timestamps: true
    }
);

playlistSchema.index(
    {
        user: 1,
        youtubePlaylistId: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            source: "youtube",
            youtubePlaylistId: {
                $type: "string"
            }
        }
    }
);

const Playlist = mongoose.model(
    "Playlist",
    playlistSchema
);

export default Playlist;