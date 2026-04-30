import mongoose from "mongoose";

const ClientSchema = new mongoose.Schema({
    clientId: {type: String, required: true, unique: true},
    clientSecret: {type: String, required: true},
    redirectUris: [{type: String, required: true}],
    postLogoutRedirectUris: [{type: String}],
    frontchannelLogoutUri: {type: String},
    createdAt: {type: Date, default: Date.now},
});

export default mongoose.model("Client", ClientSchema);
