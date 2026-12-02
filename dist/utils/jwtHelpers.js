import jwt from "jsonwebtoken";
import config from "../config/env";
const getJwtSecret = () => {
    if (!config.jwt_secret) {
        throw new Error("JWT_SECRET is not configured");
    }
    return config.jwt_secret;
};
const generateToken = (payload) => {
    return jwt.sign(payload, getJwtSecret(), {
        expiresIn: config.jwt_expires_in,
    });
};
const verifyToken = (token) => {
    return jwt.verify(token, getJwtSecret());
};
export const jwtHelpers = { generateToken, verifyToken };
//# sourceMappingURL=jwtHelpers.js.map