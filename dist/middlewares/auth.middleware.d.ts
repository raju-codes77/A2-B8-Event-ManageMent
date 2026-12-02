import { RequestHandler } from "express";
declare const authorizedRoles: (...roles: string[]) => RequestHandler;
export declare const authMiddleware: {
    verifyToken: RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
    authorizedRoles: typeof authorizedRoles;
};
export {};
//# sourceMappingURL=auth.middleware.d.ts.map