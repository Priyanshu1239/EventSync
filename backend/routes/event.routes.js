import express from "express";
import { 
    trackEvent, 
    getSiteEvents, 
    getSiteAnalytics, 
    getRealtimeEvents 
} from "../controllers/event.controller.js";
import { verifyJWT } from "../middleware/auth.js";
import { verifyApiKey } from "../middleware/auth.js";

const router = express.Router();

// Public route for tracking events (requires API key)
router.post("/track", verifyApiKey, trackEvent);

// Protected routes (require JWT authentication)
router.use("/sites/:siteId", verifyJWT);

// Get events for a specific site
router.get("/sites/:siteId/events", getSiteEvents);

// Get analytics for a specific site
router.get("/sites/:siteId/analytics", getSiteAnalytics);

// Get real-time events for a specific site
router.get("/sites/:siteId/realtime", getRealtimeEvents);

export default router;
