import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import config from "../config/env";

const getJwtSecret = (): string => {
  if (!config.jwt_secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return config.jwt_secret;
};

const generateToken = (payload: JwtPayload) => {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  });
};

const verifyToken = (token: string) => {
  return jwt.verify(token, getJwtSecret());
};

export const jwtHelpers={generateToken,verifyToken};