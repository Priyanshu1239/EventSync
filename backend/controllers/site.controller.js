import { Site } from "../models/site.model.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import crypto from "crypto";

// Generate unique API key
const generateApiKey = () => {
    return crypto.randomBytes(32).toString('hex');
};

// Create a new site
const createSite = asyncHandler(async (req, res) => {
    const { domain } = req.body;
    const userId = req.user._id;

    if (!domain) {
        throw new apiError(400, "Domain is required");
    }

    // Check if site already exists for this user
    const existingSite = await Site.findOne({ userId, domain });
    if (existingSite) {
        throw new apiError(400, "Site with this domain already exists");
    }

    const apiKey = generateApiKey();
    
    const site = await Site.create({
        userId,
        domain,
        apiKey
    });

    res.status(201).json(
        new apiResponse(201, site, "Site created successfully")
    );
});

// Get all sites for a user
const getUserSites = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    
    const sites = await Site.find({ userId });
    
    res.status(200).json(
        new apiResponse(200, sites, "User sites retrieved successfully")
    );
});

// Get site by ID
const getSite = asyncHandler(async (req, res) => {
    const { siteId } = req.params;
    const userId = req.user._id;
    
    const site = await Site.findOne({ _id: siteId, userId });
    
    if (!site) {
        throw new apiError(404, "Site not found");
    }
    
    res.status(200).json(
        new apiResponse(200, site, "Site retrieved successfully")
    );
});

// Update site
const updateSite = asyncHandler(async (req, res) => {
    const { siteId } = req.params;
    const { domain } = req.body;
    const userId = req.user._id;
    
    if (!domain) {
        throw new apiError(400, "Domain is required");
    }
    
    const site = await Site.findOneAndUpdate(
        { _id: siteId, userId },
        { domain },
        { new: true }
    );
    
    if (!site) {
        throw new apiError(404, "Site not found");
    }
    
    res.status(200).json(
        new apiResponse(200, site, "Site updated successfully")
    );
});

// Delete site
const deleteSite = asyncHandler(async (req, res) => {
    const { siteId } = req.params;
    const userId = req.user._id;
    
    const site = await Site.findOneAndDelete({ _id: siteId, userId });
    
    if (!site) {
        throw new apiError(404, "Site not found");
    }
    
    res.status(200).json(
        new apiResponse(200, {}, "Site deleted successfully")
    );
});

// Regenerate API key
const regenerateApiKey = asyncHandler(async (req, res) => {
    const { siteId } = req.params;
    const userId = req.user._id;
    
    const newApiKey = generateApiKey();
    
    const site = await Site.findOneAndUpdate(
        { _id: siteId, userId },
        { apiKey: newApiKey },
        { new: true }
    );
    
    if (!site) {
        throw new apiError(404, "Site not found");
    }
    
    res.status(200).json(
        new apiResponse(200, site, "API key regenerated successfully")
    );
});

export {
    createSite,
    getUserSites,
    getSite,
    updateSite,
    deleteSite,
    regenerateApiKey
};
