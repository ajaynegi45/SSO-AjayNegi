import oidcService from "../services/oidcService.js";

class OIDCController {
    async getDiscovery(req, res) {
        const discovery = await oidcService.getDiscovery();
        return res.json(discovery);
    }

    async getJWKS(req, res) {
        const jwks = await oidcService.getJWKS();
        return res.json(jwks);
    }
}

export default new OIDCController();
