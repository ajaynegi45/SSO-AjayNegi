import AppSession from "../models/AppSession.js";
import config from "../config/config.js";

class ProfileService {
    async updateProfile(sessionId, name) {
        const session = await AppSession.findOne({
            sessionId,
            expiresAt: {$gt: new Date()},
        });

        if (!session) {
            throw new Error("unauthorized");
        }

        if (!name) {
            throw new Error("name_required");
        }

        // 1. Local update
        session.name = name;
        await session.save();

        // 2. Proxied Update to Auth App
        await this.syncWithAuthApp(session.idToken, name);

        return {name};
    }

    async syncWithAuthApp(idToken, name) {
        try {
            const authUrl = config.authBackendUrl.includes('localhost')
                ? config.authBackendUrl.replace('auth-backend', 'localhost')
                : config.authBackendUrl;

            const cleanUrl = authUrl.replace(/\/$/, "");

            const response = await fetch(`${cleanUrl}/api/users/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${idToken}`
                },
                body: JSON.stringify({name})
            });

            if (!response.ok) {
                console.error("[health_app] Failed to update auth_app profile", await response.text());
            }
        } catch (err) {
            console.error("[health_app] Fetch error updating auth_app:", err);
        }
    }

    async handleInternalSync(apiKey, userId, updates) {
        if (apiKey !== config.internalApiKey) {
            throw new Error("forbidden");
        }

        if (!userId || !updates) {
            throw new Error("bad_request");
        }

        const result = await AppSession.updateMany(
            {userId},
            {$set: updates}
        );

        return result.modifiedCount;
    }
}

export default new ProfileService();
