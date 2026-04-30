import mongoose from "mongoose";

const KeyPairSchema = new mongoose.Schema({
    kid: {type: String, required: true, unique: true},
    publicKey: {type: String, required: true},
    privateKey: {type: String, required: true},
    algorithm: {type: String, required: true, default: "RS256"},
    use: {type: String, required: true, default: "sig"},
    createdAt: {type: Date, default: Date.now},
});

// Added fields n, e for JWKS if needed, but we can also extract them in lib
KeyPairSchema.virtual('n').get(function () {
    // Extract modulus from PEM - simplified for now
});

export default mongoose.model("KeyPair", KeyPairSchema);
