import { Request, Response, NextFunction } from "express";
type ErrorWithMeta = Error & {
    statusCode?: number;
    status?: number;
    errors?: unknown[];
    code?: string;
};
declare const globalErrorHandler: (err: ErrorWithMeta, req: Request, res: Response, next: NextFunction) => void;
export default globalErrorHandler;
//# sourceMappingURL=globalErrorHandler.d.ts.map