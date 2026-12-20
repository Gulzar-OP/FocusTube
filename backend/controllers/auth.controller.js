import User from "../models/user.model.js";

import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
    sendToken,
    cookieOptions
} from "../utils/generateToken.js";


// REGISTER USER

export const register = asyncHandler(
    async (req, res) => {

        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim()
        ) {
            throw new ApiError(
                400,
                "All fields are required"
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            throw new ApiError(400, "Invalid email address");
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            throw new ApiError(
                400,
                "Password must be at least 8 characters and at most 72 bytes"
            );
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            throw new ApiError(
                409,
                "Email already registered"
            );
        }

        let user;

        try {
            user = await User.create({
                name: name.trim(),
                email: normalizedEmail,
                password
            });
        } catch (error) {
            if (error.code === 11000) {
                throw new ApiError(
                    409,
                    "Email already registered"
                );
            }

            throw error;
        }

        const safeUser = await User.findById(user._id)
            .select("-password");

        sendToken(res, user._id);

        return res.status(201).json(
            new ApiResponse(
                201,
                safeUser,
                "Registration successful"
            )
        );
    }
);


// LOGIN USER

export const login = asyncHandler(
    async (req, res) => {

        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            throw new ApiError(
                400,
                "Email and password are required"
            );
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (
            !user ||
            !(await user.comparePassword(password))
        ) {
            throw new ApiError(
                401,
                "Invalid email or password"
            );
        }

        if (!user.isActive) {
            throw new ApiError(
                403,
                "Account is inactive"
            );
        }

        sendToken(res, user._id);

        user.password = undefined;

        return res.status(200).json(
            new ApiResponse(
                200,
                user,
                "Login successful"
            )
        );
    }
);


// LOGOUT USER

export const logout = asyncHandler(
    async (req, res) => {

        res.clearCookie(
            "authToken",
            cookieOptions()
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                null,
                "Logout successful"
            )
        );
    }
);


// GET CURRENT USER

export const getCurrentUser = asyncHandler(
    async (req, res) => {

        return res.status(200).json(
            new ApiResponse(
                200,
                req.user,
                "User fetched successfully"
            )
        );
    }
);