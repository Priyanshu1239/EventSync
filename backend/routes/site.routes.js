import express from "express";
import { 
    createSite, 
    getUserSites, 
    getSite, 
    updateSite, 
    deleteSite, 
    regenerateApiKey 
} from "../controllers/site.controller.js";
import { verifyJWT } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(verifyJWT);

// Create a new site
router.post("/", createSite);

// Get all sites for current user
router.get("/", getUserSites);

// Get specific site
router.get("/:siteId", getSite);

// Update site
router.put("/:siteId", updateSite);

// Delete site
router.delete("/:siteId", deleteSite);

// Regenerate API key
router.post("/:siteId/regenerate-api-key", regenerateApiKey);

export default router;
