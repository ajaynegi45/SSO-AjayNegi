import config from "../config/config.js";

class FanOutService {
    async synchronizeProfile(userId, updates) {
        console.log(`[FanOutService] Synchronizing profile for user ${userId}...`);

        const syncPromises = config.clients.map(async (client) => {
            if (!client.syncEndpoint) return;

            try {
                const response = await fetch(client.syncEndpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-internal-api-key": config.internalApiKey,
                    },
                    body: JSON.stringify({userId, updates}),
                });

                if (!response.ok) {
                    console.error(`[FanOutService] Failed to sync with ${client.clientId}:`, await response.text());
                } else {
                    console.log(`[FanOutService] Successfully synced with ${client.clientId}`);
                }
            } catch (err) {
                console.error(`[FanOutService] Error syncing with ${client.clientId}:`, err.message);
            }
        });

        await Promise.all(syncPromises);
    }
}

export default new FanOutService();
