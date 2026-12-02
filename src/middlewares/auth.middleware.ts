import { RequestHandler } from "express";
import { jwtHelpers } from "../utils/jwtHelpers";
import { JwtPayload } from "jsonwebtoken";

const verifyToken: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({
      success: false,
      message: "Authorization header missing",
      errors: [],
    });
    return;
  }

  try {
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        errors: [],
      });
      return;
    }

    const decoded = jwtHelpers.verifyToken(token);

    if (typeof decoded === "string") {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        errors: [],
      });
      return;
    }

    const user = decoded as JwtPayload;
    if (typeof user.id !== "number" || typeof user.role !== "string") {
      res.status(401).json({
        success: false,
        message: "Invalid token",
        errors: [],
      });
      return;
    }

    req.user = user as JwtPayload & {
      id: number;
      role: string;
    };
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid token",
      errors: [],
    });
  }
};

const authorizedRoles = (...roles: string[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You are not authorized",
        errors: [],
      });
      return;
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  authorizedRoles,
};
