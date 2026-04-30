import mongoose from "mongoose";

const AuthStateSchema = new mongoose.Schema({
  state: { type: String, required: true, unique: true },
  nonce: { type: String, required: true },
  codeVerifier: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 600 }, // 10 minute TTL
});

export default mongoose.model("AuthState", AuthStateSchema);
