import { authService } from "./auth.service";
const register = async (req, res, next) => {
    try {
        const result = await authService.register(req.body);
        res.status(201).send({
            success: true,
            message: "User registered successfully",
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body ?? {};
        const { user, token } = await authService.login(email, password);
        res.status(200).send({
            success: true,
            message: "Login successful",
            data: { token, user },
        });
    }
    catch (error) {
        next(error);
    }
};
export const authController = { register, login };
//# sourceMappingURL=auth.controller.js.map