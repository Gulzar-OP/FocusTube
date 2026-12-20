import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        videoId: {
            type: String,
            required: true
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

        watchCount: {
            type: Number,
            default: 1
        },

        lastWatchedAt: {
            type: Date,
            default: Date.now
        },

        progress: {
            type: Number,
            default: 0,
            min: 0
        },

        duration: {
            type: Number,
            default: 0,
            min: 0
        },
        isCompleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

historySchema.index(
    { user: 1, videoId: 1 },
    { unique: true }
);

historySchema.index({
    user: 1,
    lastWatchedAt: -1
});

const History = mongoose.model(
    "History",
    historySchema
);

export default History;