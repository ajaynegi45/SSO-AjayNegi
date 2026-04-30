import mongoose from "mongoose";

const AuthSessionSchema = new mongoose.Schema({
    sid: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: String,
        required: true
    },
    email: {
        type: String
    },
    name: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 86400 // 24h session
    },
});

export default mongoose.model("AuthSession", AuthSessionSchema);
