import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { apiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
        
        if (!token) {
            throw new apiError(401, "Unauthorized request");
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken");
        
        if (!user) {
            throw new apiError(401, "Invalid Access Token");
        }

        req.user = user;
        next();
    } catch (error) {
        throw new apiError(401, error?.message || "Invalid access token");
    }
});

export const verifyApiKey = asyncHandler(async (req, res, next) => {
    try {
        const apiKey = req.headers["x-api-key"] || req.query.apiKey;
        
        if (!apiKey) {
            throw new apiError(401, "API key required");
        }

        // Here you would validate the API key against your database
        // For now, we'll assume it's valid if provided
        req.apiKey = apiKey;
        next();
    } catch (error) {
        throw new apiError(401, error?.message || "Invalid API key");
    }
});
