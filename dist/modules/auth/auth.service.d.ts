import { IUser } from "./auth.interface";
declare const register: (payload: IUser) => Promise<any>;
declare const login: (email: string, password: string) => Promise<{
    user: any;
    token: string;
}>;
export declare const authService: {
    register: typeof register;
    login: typeof login;
};
export {};
//# sourceMappingURL=auth.service.d.ts.map