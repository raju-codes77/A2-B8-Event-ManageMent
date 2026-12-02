import { JwtPayload } from "jsonwebtoken";
declare const generateToken: (payload: JwtPayload) => string;
declare const verifyToken: (token: string) => string | JwtPayload;
export declare const jwtHelpers: {
    generateToken: typeof generateToken;
    verifyToken: typeof verifyToken;
};
export {};
//# sourceMappingURL=jwtHelpers.d.ts.map