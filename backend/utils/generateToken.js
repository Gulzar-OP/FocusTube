import jwt from "jsonwebtoken";

export const generateToken = (userId) => {

    return jwt.sign(
        { userId: userId.toString() },

        process.env.JWT_SECRET,

        {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d",
            algorithm: "HS256"
        }
    );
};

export const cookieOptions = () => ({
    httpOnly: true,

    secure: process.env.NODE_ENV === "production",

    sameSite: "lax",

    path: "/"
});

export const sendToken = (res, userId) => {

    const token = generateToken(userId);

    res.cookie("authToken", token, {
        ...cookieOptions(),
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};