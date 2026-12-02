import { pool } from "../../config/db";
import { jwtHelpers } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelper";
const createHttpError = (statusCode, message, errors = []) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.errors = errors;
    return error;
};
const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const register = async (payload) => {
    if (!payload || typeof payload !== "object") {
        throw createHttpError(400, "Request body is required");
    }
    const { name, email, password } = payload;
    const role = payload.role === undefined ? "attendee" : payload.role;
    const errors = [];
    if (!isNonEmptyString(name)) {
        errors.push({ field: "name", message: "Name is required" });
    }
    if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
        errors.push({ field: "email", message: "Valid email is required" });
    }
    if (!isNonEmptyString(password)) {
        errors.push({ field: "password", message: "Password is required" });
    }
    if (role !== "attendee" && role !== "organizer") {
        errors.push({
            field: "role",
            message: "Role must be attendee or organizer",
        });
    }
    if (errors.length > 0) {
        throw createHttpError(400, "Validation Error", errors);
    }
    const hashedPassword = await passwordHelpers.hashPassword(password);
    const result = await pool.query(`INSERT INTO users(name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role,created_at,updated_at`, [name.trim(), email.trim(), hashedPassword, role]);
    return result.rows[0];
};
const login = async (email, password) => {
    const errors = [];
    if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
        errors.push({ field: "email", message: "Valid email is required" });
    }
    if (!isNonEmptyString(password)) {
        errors.push({ field: "password", message: "Password is required" });
    }
    if (errors.length > 0) {
        throw createHttpError(400, "Validation Error", errors);
    }
    const isUserExists = await pool.query("SELECT id,name,email,password,role FROM users WHERE email=$1", [email.trim()]);
    const user = isUserExists.rows[0];
    if (!user) {
        throw createHttpError(401, "Invalid Email or Wrong password");
    }
    const isPasswordMatched = await passwordHelpers.compareHash(password, user.password);
    if (!isPasswordMatched) {
        throw createHttpError(401, "Invalid Email or Wrong password");
    }
    const token = jwtHelpers.generateToken({
        id: user.id,
        role: user.role,
    });
    const { password: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
};
export const authService = {
    register,
    login,
};
//# sourceMappingURL=auth.service.js.map