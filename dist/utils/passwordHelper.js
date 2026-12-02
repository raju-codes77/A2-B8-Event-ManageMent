import bcrypt from "bcryptjs";
const hashPassword = async (plainPassword) => {
    return await bcrypt.hash(plainPassword, 10);
};
const compareHash = async (plainPassword, hashPassword) => {
    return await bcrypt.compare(plainPassword, hashPassword);
};
export const passwordHelpers = {
    hashPassword,
    compareHash,
};
//# sourceMappingURL=passwordHelper.js.map