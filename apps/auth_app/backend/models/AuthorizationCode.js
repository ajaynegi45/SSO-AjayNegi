import mongoose from "mongoose";

const AuthorizationCodeSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        unique: true
    },
    clientId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    redirectUri: {
        type: String,
        required: true
    },
    nonce: {
        type: String,
        required: true
    },
    codeChallenge: {
        type: String,
        required: true
    },
    sessionId: {
        type: String,
        required: true
    },
    used: {
        type: Boolean,
        default: false
    },
    expiresAt: {
        type: Date,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 600
    },
});

export default mongoose.model("AuthorizationCode", AuthorizationCodeSchema);
