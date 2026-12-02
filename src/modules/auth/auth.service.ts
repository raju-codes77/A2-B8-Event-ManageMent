import { pool } from "../../config/db";
import { jwtHelpers } from "../../utils/jwtHelpers";
import { passwordHelpers } from "../../utils/passwordHelper";
import { IUser } from "./auth.interface";

const register = async (payload: IUser) => {
  const { name, email, password } = payload;
  const role = payload.role || "attendee";
  const hashedPassword = await passwordHelpers.hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users(name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role,created_at,updated_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};
const login = async (email: string, password: string) => {
  const isUserExists = await pool.query(
  "SELECT id,name,email,password,role FROM users WHERE email=$1",
  [email],
);

  const user = isUserExists.rows[0];

  if (!user) {
    const error = new Error("Invalid Email or Wrong password") as Error & {
      statusCode: number;
    };

    error.statusCode = 401;
    throw error;
  }

  const isPasswordMatched = await passwordHelpers.compareHash(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    const error = new Error("Invalid Email or Wrong password") as Error & {
      statusCode: number;
    };

    error.statusCode = 401;
    throw error;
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
