import tokenService from "../services/tokenService.js";

class TokenController {
    async handleToken(req, res) {
        const {grant_type, ...params} = req.body;

        if (grant_type === "authorization_code") {
            const tokens = await tokenService.issueTokensFromCode(params);
            return res.json(tokens);
        }

        return res.status(400).json({
            error: "unsupported_grant_type",
            error_description: "Supported grant types: authorization_code",
        });
    }
}

export default new TokenController();
