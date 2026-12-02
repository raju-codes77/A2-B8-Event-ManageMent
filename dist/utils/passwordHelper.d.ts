declare const hashPassword: (plainPassword: string) => Promise<string>;
declare const compareHash: (plainPassword: string, hashPassword: string) => Promise<boolean>;
export declare const passwordHelpers: {
    hashPassword: typeof hashPassword;
    compareHash: typeof compareHash;
};
export {};
//# sourceMappingURL=passwordHelper.d.ts.map