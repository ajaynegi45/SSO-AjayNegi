import mongoose from "mongoose";

const AppSessionSchema = new mongoose.Schema({
    sessionId: {type: String, required: true, unique: true},
    userId: {type: String, required: true},
    sid: {type: String}, // OIDC Session ID for front-channel logout
    idToken: {type: String, required: true},
    refreshToken: {type: String},
    email: {type: String},
    name: {type: String},
    createdAt: {type: Date, default: Date.now},
    expiresAt: {
        type: Date,
        default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    },
});

// TTL index to automatically remove expired sessions
AppSessionSchema.index({expiresAt: 1}, {expireAfterSeconds: 0});

export default mongoose.model("AppSession", AppSessionSchema);
